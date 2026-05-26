/* Real client-side render pipeline using ffmpeg.wasm.
 *
 * Pipeline (all stages cancellable via AbortController):
 *   1. Write every referenced asset to the in-memory FFmpeg FS once.
 *   2. For each video clip on the v1 track: trim + apply color filter +
 *      apply transform (scale/rotate/translate) + scale/crop to the
 *      project resolution + apply per-clip volume → seg_i.mp4
 *   3. Concat all segs losslessly → base.mp4
 *   4. Overlay every v2 clip (b-roll) on top with opacity + position +
 *      time gating → with_overlays.mp4
 *   5. Mix every audio clip (music / voice / sfx) into the master audio
 *      with per-clip volume / fadeIn / fadeOut / delay → with_audio.mp4
 *   6. Burn captions (.ass) over the result → final.mp4
 *   7. Read final.mp4 as a Blob; expose via RenderJob.url. */

import { uid } from "../util";
import { getFFmpeg, disposeFFmpeg } from "./ffmpeg";
import { fetchFile } from "@ffmpeg/util";
import { buildAss } from "./ass";
import type {
  AudioClip,
  MediaAsset,
  OverlayClip,
  ProjectDoc,
  VideoClip,
} from "../types";

export interface RenderJob {
  id: string;
  projectId: string;
  preset: string;
  format: string;
  resolution: { w: number; h: number };
  fps: number;
  durationSec: number;
  startedAt: number;
  status: "queued" | "running" | "done" | "error" | "cancelled";
  progress: number;
  url?: string;
  blob?: Blob;
  filename?: string;
  error?: string;
  log?: string;
  shareId?: string;
  stage?: string;
}

const subscribers = new Map<string, ((j: RenderJob) => void)[]>();
const jobs = new Map<string, RenderJob>();
const aborters = new Map<string, AbortController>();

export interface SubmitRenderArgs
  extends Omit<
    RenderJob,
    | "id"
    | "startedAt"
    | "status"
    | "progress"
    | "url"
    | "blob"
    | "filename"
    | "error"
    | "shareId"
    | "stage"
    | "log"
  > {
  doc?: ProjectDoc;
}

export function submitRender(args: SubmitRenderArgs): RenderJob {
  const id = uid("job");
  const job: RenderJob = {
    ...args,
    id,
    startedAt: Date.now(),
    status: "running",
    progress: 0,
    filename: `${args.preset.replace(/\s+/g, "-")}-${id}.${args.format}`,
  };
  jobs.set(id, job);
  subscribers.set(id, []);

  if (args.doc) {
    const ac = new AbortController();
    aborters.set(id, ac);
    void runRender(job, args.doc, ac.signal).catch((e) => {
      if (e?.name === "AbortError" || ac.signal.aborted) return;
      console.error("[render] uncaught", e);
    });
  } else {
    runFakeRender(job);
  }

  return job;
}

/** Best-effort cancel: aborts the ffmpeg.exec in flight and tears down the
 * cached ffmpeg instance so the next render starts fresh. */
export function cancelRender(id: string): void {
  const ac = aborters.get(id);
  if (!ac) return;
  ac.abort();
  aborters.delete(id);
  const job = jobs.get(id);
  if (job && job.status === "running") {
    job.status = "cancelled";
    job.error = "cancelled";
    notify(id);
  }
  // ffmpeg.exec abort is racy in some browsers — drop the instance entirely
  disposeFFmpeg();
}

/* ─── real render ─────────────────────────────────────────────── */

async function runRender(job: RenderJob, doc: ProjectDoc, signal: AbortSignal) {
  const checkpoint = () => {
    if (signal.aborted) throw new AbortError();
  };

  try {
    const ffmpeg = await getFFmpeg((line) => {
      job.log = line.slice(0, 240);
    });
    checkpoint();

    setStage(job, "preparing");
    setProgress(job, 0.02);

    const videoTrack = doc.tracks.find((t) => t.kind === "video");
    const overlayTracks = doc.tracks.filter((t) => t.kind === "overlay");
    const audioTracks = doc.tracks.filter(
      (t) => t.kind === "music" || t.kind === "voice" || t.kind === "sfx"
    );

    const videoClips: VideoClip[] = (videoTrack?.clipIds || [])
      .map((id) => doc.clips[id])
      .filter((c): c is VideoClip => !!c && c.kind === "video");

    const overlayClips: OverlayClip[] = overlayTracks
      .flatMap((t) => t.clipIds)
      .map((id) => doc.clips[id])
      .filter((c): c is OverlayClip => !!c && c.kind === "overlay");

    const audioClips: AudioClip[] = audioTracks
      .flatMap((t) => t.clipIds)
      .map((id) => doc.clips[id])
      .filter((c): c is AudioClip => !!c && c.kind === "audio");

    /* ── 1. write every unique referenced asset to FFmpeg's FS ─────── */
    const usedAssetIds = new Set<string>([
      ...videoClips.map((c) => c.assetId),
      ...overlayClips.map((c) => c.assetId),
      ...audioClips.map((c) => c.assetId),
    ]);
    const assetFiles = new Map<string, string>(); // assetId → fsname

    for (const assetId of usedAssetIds) {
      checkpoint();
      const asset = doc.assets.find((a) => a.id === assetId);
      if (!asset || !asset.src) continue;
      const ext = guessExt(asset);
      const fsname = `asset_${assetId}.${ext}`;
      const data = await fetchFile(asset.src);
      await ffmpeg.writeFile(fsname, data);
      assetFiles.set(assetId, fsname);
    }
    setProgress(job, 0.05);

    /* ── 2. trim + filter + transform each video clip ─────────────── */
    setStage(job, "rendering clips");
    const segments: string[] = [];
    const renderable = videoClips.filter((c) => assetFiles.has(c.assetId));
    if (renderable.length === 0) {
      throw new Error(
        "no playable video clips. upload a real file before exporting."
      );
    }

    const w = job.resolution.w;
    const h = job.resolution.h;
    const fps = job.fps;

    for (let i = 0; i < renderable.length; i++) {
      checkpoint();
      const clip = renderable[i];
      const input = assetFiles.get(clip.assetId)!;
      const segFile = `seg_${i}.mp4`;

      const vfChain = buildVideoFilterChain(clip, w, h, fps);
      const args = [
        "-ss",
        String(clip.trimIn),
        "-t",
        String(clip.duration),
        "-i",
        input,
        "-vf",
        vfChain,
        "-r",
        String(fps),
        "-c:v",
        "libx264",
        "-preset",
        "ultrafast",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-af",
        `volume=${clip.volume.toFixed(2)},aresample=44100`,
        "-movflags",
        "+faststart",
        "-y",
        segFile,
      ];

      const offProgress = onFfmpegProgress(ffmpeg, (p) => {
        const local = clamp01(p);
        const overall = 0.05 + (0.6 * (i + local)) / renderable.length;
        setProgress(job, overall);
      });

      try {
        const code = await ffmpeg.exec(args, undefined, { signal });
        if (code !== 0) {
          throw new Error(`trim failed for clip ${clip.id} (code ${code})`);
        }
      } finally {
        offProgress();
      }
      segments.push(segFile);
    }
    setProgress(job, 0.65);

    /* ── 3. concat all segments ───────────────────────────────────── */
    setStage(job, "joining");
    const concatList = segments.map((s) => `file '${s}'`).join("\n") + "\n";
    await ffmpeg.writeFile("concat.txt", new TextEncoder().encode(concatList));

    let currentFile = `base_${job.id}.mp4`;
    {
      const offProgress = onFfmpegProgress(ffmpeg, (p) => {
        setProgress(job, 0.65 + 0.08 * clamp01(p));
      });
      try {
        const code = await ffmpeg.exec(
          ["-f", "concat", "-safe", "0", "-i", "concat.txt", "-c", "copy", "-movflags", "+faststart", "-y", currentFile],
          undefined,
          { signal }
        );
        if (code !== 0) throw new Error(`concat failed (code ${code})`);
      } finally {
        offProgress();
      }
    }
    setProgress(job, 0.73);

    /* ── 4. composite overlay (b-roll) clips on top ─────────────────── */
    const renderableOverlays = overlayClips.filter((c) =>
      assetFiles.has(c.assetId)
    );
    if (renderableOverlays.length > 0) {
      checkpoint();
      setStage(job, "compositing overlays");

      // pre-extract each overlay to a clean intermediate so timestamps reset
      const overlayFiles: string[] = [];
      for (let i = 0; i < renderableOverlays.length; i++) {
        checkpoint();
        const ov = renderableOverlays[i];
        const ovFile = `ov_${i}.mp4`;
        const code = await ffmpeg.exec(
          [
            "-ss",
            String(ov.trimIn),
            "-t",
            String(ov.duration),
            "-i",
            assetFiles.get(ov.assetId)!,
            "-an",
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-pix_fmt",
            "yuv420p",
            "-y",
            ovFile,
          ],
          undefined,
          { signal }
        );
        if (code !== 0) throw new Error(`overlay prep failed (code ${code})`);
        overlayFiles.push(ovFile);
      }

      // build filter_complex layering each overlay
      const inputs: string[] = ["-i", currentFile];
      for (const f of overlayFiles) inputs.push("-i", f);

      const ovW = Math.round(w * 0.32);
      const ovH = Math.round(h * 0.32);

      const filterParts: string[] = [];
      for (let i = 0; i < renderableOverlays.length; i++) {
        const ov = renderableOverlays[i];
        const pos = overlayPosition(ov.position, w, h, ovW, ovH);
        filterParts.push(
          `[${i + 1}:v]scale=${ovW}:-2,format=yuva420p,colorchannelmixer=aa=${ov.opacity.toFixed(2)},setpts=PTS+${ov.start}/TB[ov${i}]`
        );
        const inLabel = i === 0 ? "[0:v]" : `[vch${i - 1}]`;
        const outLabel =
          i === renderableOverlays.length - 1 ? "[vout]" : `[vch${i}]`;
        filterParts.push(
          `${inLabel}[ov${i}]overlay=${pos.x}:${pos.y}:enable='between(t,${ov.start.toFixed(3)},${(ov.start + ov.duration).toFixed(3)})'${outLabel}`
        );
      }

      const composited = `comp_${job.id}.mp4`;
      const offProgress = onFfmpegProgress(ffmpeg, (p) => {
        setProgress(job, 0.73 + 0.1 * clamp01(p));
      });
      try {
        const code = await ffmpeg.exec(
          [
            ...inputs,
            "-filter_complex",
            filterParts.join(";"),
            "-map",
            "[vout]",
            "-map",
            "0:a?",
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "copy",
            "-movflags",
            "+faststart",
            "-y",
            composited,
          ],
          undefined,
          { signal }
        );
        if (code !== 0) throw new Error(`overlay composite failed (code ${code})`);
      } finally {
        offProgress();
      }

      await safeDelete(ffmpeg, currentFile);
      for (const f of overlayFiles) await safeDelete(ffmpeg, f);
      currentFile = composited;
    }
    setProgress(job, 0.83);

    /* ── 5. mix every audio clip ────────────────────────────────────── */
    const renderableAudio = audioClips.filter((c) => assetFiles.has(c.assetId));
    if (renderableAudio.length > 0) {
      checkpoint();
      setStage(job, "mixing audio");

      const inputs: string[] = ["-i", currentFile];
      const filterParts: string[] = [];

      for (let i = 0; i < renderableAudio.length; i++) {
        const a = renderableAudio[i];
        inputs.push("-i", assetFiles.get(a.assetId)!);
        const trimEnd = a.trimIn + a.duration;
        const delayMs = Math.max(0, Math.round(a.start * 1000));
        const fadeOutStart = Math.max(0, a.duration - (a.fadeOut || 0));
        filterParts.push(
          `[${i + 1}:a]atrim=${a.trimIn.toFixed(3)}:${trimEnd.toFixed(3)},asetpts=PTS-STARTPTS,volume=${a.volume.toFixed(2)},afade=t=in:st=0:d=${(a.fadeIn || 0).toFixed(2)},afade=t=out:st=${fadeOutStart.toFixed(2)}:d=${(a.fadeOut || 0).toFixed(2)},adelay=${delayMs}|${delayMs}[ext${i}]`
        );
      }
      const mixInputs = ["[0:a]", ...renderableAudio.map((_, i) => `[ext${i}]`)].join("");
      filterParts.push(
        `${mixInputs}amix=inputs=${renderableAudio.length + 1}:duration=first:dropout_transition=0:normalize=0[aout]`
      );

      const mixed = `mix_${job.id}.mp4`;
      const offProgress = onFfmpegProgress(ffmpeg, (p) => {
        setProgress(job, 0.83 + 0.07 * clamp01(p));
      });
      try {
        const code = await ffmpeg.exec(
          [
            ...inputs,
            "-filter_complex",
            filterParts.join(";"),
            "-map",
            "0:v",
            "-map",
            "[aout]",
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-shortest",
            "-movflags",
            "+faststart",
            "-y",
            mixed,
          ],
          undefined,
          { signal }
        );
        if (code !== 0) throw new Error(`audio mix failed (code ${code})`);
      } finally {
        offProgress();
      }
      await safeDelete(ffmpeg, currentFile);
      currentFile = mixed;
    }
    setProgress(job, 0.9);

    /* ── 6. burn captions ───────────────────────────────────────────── */
    const ass = buildAss({ doc, width: w, height: h });
    if (ass) {
      checkpoint();
      setStage(job, "burning captions");
      const captionsFile = `captions_${job.id}.ass`;
      await ffmpeg.writeFile(captionsFile, new TextEncoder().encode(ass));

      const withCaps = `final_${job.id}.mp4`;
      const offProgress = onFfmpegProgress(ffmpeg, (p) => {
        setProgress(job, 0.9 + 0.08 * clamp01(p));
      });
      try {
        const code = await ffmpeg.exec(
          [
            "-i",
            currentFile,
            "-vf",
            `subtitles=${captionsFile}`,
            "-c:v",
            "libx264",
            "-preset",
            "ultrafast",
            "-pix_fmt",
            "yuv420p",
            "-c:a",
            "copy",
            "-movflags",
            "+faststart",
            "-y",
            withCaps,
          ],
          undefined,
          { signal }
        );
        if (code !== 0) throw new Error(`caption burn failed (code ${code})`);
      } finally {
        offProgress();
      }
      await safeDelete(ffmpeg, currentFile);
      await safeDelete(ffmpeg, captionsFile);
      currentFile = withCaps;
    }
    setProgress(job, 0.98);

    /* ── 7. read output ─────────────────────────────────────────────── */
    setStage(job, "finalising");
    const data = await ffmpeg.readFile(currentFile);
    const blob = new Blob(
      [data instanceof Uint8Array ? new Uint8Array(data) : data],
      { type: "video/mp4" }
    );
    const url = URL.createObjectURL(blob);

    job.blob = blob;
    job.url = url;
    job.progress = 1;
    job.status = "done";
    job.shareId = uid("s");
    job.stage = "done";

    /* cleanup FS — best effort */
    for (const fsname of assetFiles.values()) await safeDelete(ffmpeg, fsname);
    for (const seg of segments) await safeDelete(ffmpeg, seg);
    await safeDelete(ffmpeg, "concat.txt");
    await safeDelete(ffmpeg, currentFile);

    aborters.delete(job.id);
    notify(job.id);
  } catch (err) {
    if (err instanceof AbortError || signal.aborted) {
      job.status = "cancelled";
      job.error = "cancelled";
      job.stage = "cancelled";
      notify(job.id);
      return;
    }
    console.error("[render] failed", err);
    job.status = "error";
    job.error = err instanceof Error ? err.message : String(err);
    notify(job.id);
    if (job.error?.toLowerCase().includes("ffmpeg")) disposeFFmpeg();
  }
}

/* ─── filter / transform helpers ───────────────────────────────── */

const FILTER_MAP: Record<string, string> = {
  none: "",
  warm: "eq=saturation=1.10:contrast=1.05:brightness=0.02,hue=h=-5",
  moody: "eq=saturation=0.70:contrast=1.20:brightness=-0.07,hue=h=8",
  film: "eq=saturation=0.85:contrast=1.10,colorbalance=rs=0.06:bs=-0.04",
  cool: "eq=saturation=0.95:contrast=1.05:brightness=-0.03,hue=h=15",
  mono: "hue=s=0,eq=contrast=1.15",
};

function buildVideoFilterChain(
  clip: VideoClip,
  w: number,
  h: number,
  fps: number
): string {
  const parts: string[] = [
    `scale=${w}:${h}:force_original_aspect_ratio=increase`,
    `crop=${w}:${h}`,
    `fps=${fps}`,
    "format=yuv420p",
  ];
  const colorFilter = FILTER_MAP[clip.filter] ?? "";
  if (colorFilter) parts.push(colorFilter);

  const t = clip.transform;
  if (t) {
    const hasTranslate = (t.x ?? 0) !== 0 || (t.y ?? 0) !== 0;
    const hasScale = (t.scale ?? 1) !== 1;
    if (hasScale || hasTranslate) {
      const s = Math.max(0.1, t.scale || 1);
      // scale frame, then crop back to W:H with x/y offset
      parts.push(`scale=${Math.round(w * s)}:${Math.round(h * s)}`);
      const offsetX = `(iw-${w})/2-(${t.x || 0})`;
      const offsetY = `(ih-${h})/2-(${t.y || 0})`;
      parts.push(`crop=${w}:${h}:${offsetX}:${offsetY}`);
    }
    if ((t.rotate ?? 0) !== 0) {
      const rad = ((t.rotate || 0) * Math.PI) / 180;
      parts.push(
        `rotate=${rad.toFixed(4)}:c=black@1:ow=${w}:oh=${h}`
      );
    }
  }
  return parts.join(",");
}

function overlayPosition(
  pos: OverlayClip["position"],
  W: number,
  H: number,
  ovW: number,
  ovH: number
): { x: number; y: number } {
  const m = Math.round(Math.min(W, H) * 0.04); // 4% margin
  switch (pos) {
    case "tl":
      return { x: m, y: m };
    case "tr":
      return { x: W - ovW - m, y: m };
    case "bl":
      return { x: m, y: H - ovH - m };
    case "br":
      return { x: W - ovW - m, y: H - ovH - m };
    case "c":
    default:
      return { x: Math.round((W - ovW) / 2), y: Math.round((H - ovH) / 2) };
  }
}

/* ─── small utilities ─────────────────────────────────────────── */

class AbortError extends Error {
  name = "AbortError";
  constructor() {
    super("aborted");
  }
}

function setProgress(job: RenderJob, p: number) {
  job.progress = clamp01(p);
  notify(job.id);
}
function setStage(job: RenderJob, s: string) {
  job.stage = s;
  notify(job.id);
}
function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(1, n));
}

function onFfmpegProgress(
  ffmpeg: Awaited<ReturnType<typeof getFFmpeg>>,
  cb: (p: number) => void
): () => void {
  const handler = ({ progress }: { progress: number; time: number }) => {
    cb(progress);
  };
  ffmpeg.on("progress", handler);
  return () => ffmpeg.off("progress", handler);
}

async function safeDelete(
  ffmpeg: Awaited<ReturnType<typeof getFFmpeg>>,
  path: string
) {
  try {
    await ffmpeg.deleteFile(path);
  } catch {
    /* ignore */
  }
}

function guessExt(asset: MediaAsset): string {
  const name = asset.name.toLowerCase();
  const m = name.match(/\.([a-z0-9]{2,4})$/);
  if (m) return m[1];
  if (asset.kind === "audio") return "mp3";
  if (asset.kind === "image") return "png";
  return "mp4";
}

/* ─── fallback fake render (no doc supplied) ─────────────────── */

function runFakeRender(job: RenderJob) {
  const tickMs = 250;
  const totalTicks = Math.max(
    10,
    Math.round((job.durationSec * job.resolution.h) / 600)
  );
  let t = 0;
  const interval = setInterval(() => {
    t++;
    job.progress = Math.min(1, t / totalTicks);
    if (job.progress >= 1) {
      job.status = "done";
      job.shareId = uid("s");
      clearInterval(interval);
    }
    notify(job.id);
  }, tickMs);
}

/* ─── pub/sub (unchanged API) ─────────────────────────────────── */

export function subscribe(id: string, fn: (j: RenderJob) => void): () => void {
  const arr = subscribers.get(id) || [];
  arr.push(fn);
  subscribers.set(id, arr);
  const j = jobs.get(id);
  if (j) fn(j);
  return () => {
    const list = subscribers.get(id) || [];
    subscribers.set(
      id,
      list.filter((f) => f !== fn)
    );
  };
}

function notify(id: string) {
  const j = jobs.get(id);
  if (!j) return;
  const arr = subscribers.get(id) || [];
  for (const fn of arr) fn({ ...j });
}

export function getJob(id: string): RenderJob | undefined {
  return jobs.get(id);
}

export const EXPORT_PRESETS = [
  {
    id: "tiktok",
    label: "tiktok",
    icon: "phone",
    aspect: "9:16",
    res: { w: 1080, h: 1920 },
    fps: 30,
    format: "mp4",
    note: "h.264 · 8mbps",
  },
  {
    id: "reels",
    label: "instagram reels",
    icon: "image",
    aspect: "9:16",
    res: { w: 1080, h: 1920 },
    fps: 30,
    format: "mp4",
    note: "h.264 · 6mbps",
  },
  {
    id: "shorts",
    label: "youtube shorts",
    icon: "film",
    aspect: "9:16",
    res: { w: 1080, h: 1920 },
    fps: 60,
    format: "mp4",
    note: "h.264 · 12mbps",
  },
  {
    id: "x",
    label: "x / twitter",
    icon: "share",
    aspect: "1:1",
    res: { w: 1080, h: 1080 },
    fps: 30,
    format: "mp4",
    note: "h.264 · 6mbps",
  },
  {
    id: "youtube",
    label: "youtube",
    icon: "film",
    aspect: "16:9",
    res: { w: 1920, h: 1080 },
    fps: 30,
    format: "mp4",
    note: "h.264 · 10mbps",
  },
  {
    id: "preview",
    label: "fast preview",
    icon: "bolt",
    aspect: "9:16",
    res: { w: 540, h: 960 },
    fps: 30,
    format: "mp4",
    note: "low-res · quickest",
  },
] as const;
