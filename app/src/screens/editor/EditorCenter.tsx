/* Editor center — preview surface with HTML5 video, caption overlay,
 * and transport bar. Read-only foundation; selection/click affordances
 * come in Phase 4. */

import { useEffect, useMemo, useRef } from "react";
import {
  Chip,
  Icon,
  IconButton,
  Still,
  Track,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import { CaptionRenderer } from "./CaptionRenderer";
import { fmtTimecode } from "../../lib/util";
import type {
  AudioClip,
  MediaAsset,
  OverlayClip,
  ProjectDoc,
} from "../../lib/types";

const FILTER_MAP: Record<string, string> = {
  none: "none",
  warm: "saturate(1.1) contrast(1.05) sepia(0.05) hue-rotate(-5deg)",
  moody: "saturate(0.7) contrast(1.2) brightness(0.85) hue-rotate(8deg)",
  film: "saturate(0.85) contrast(1.1) sepia(0.08)",
  cool: "saturate(0.95) contrast(1.05) hue-rotate(15deg) brightness(0.95)",
  mono: "grayscale(1) contrast(1.15)",
};

const VARIANT_FOR_FILTER: Record<string, string> = {
  none: "rl-still--coal",
  warm: "rl-still--cream",
  moody: "rl-still--rose",
  film: "rl-still--sage",
  cool: "rl-still--cool",
  mono: "rl-still--coal",
};

export function EditorCenter() {
  const doc = useEditor((s) => s.doc);
  const playhead = useEditor((s) => s.playhead);
  const playing = useEditor((s) => s.playing);
  const seek = useEditor((s) => s.seek);
  const toggle = useEditor((s) => s.toggle);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number | null>(null);

  /* The active video clip at playhead. */
  const activeClip = useMemo(() => {
    if (!doc) return null;
    const videoTrack = doc.tracks.find((t) => t.kind === "video");
    if (!videoTrack) return null;
    for (const id of videoTrack.clipIds) {
      const c = doc.clips[id];
      if (!c || c.kind !== "video") continue;
      if (playhead >= c.start && playhead <= c.start + c.duration) {
        return c;
      }
    }
    return null;
  }, [doc, playhead]);

  const activeAsset = useMemo(() => {
    if (!doc || !activeClip) return null;
    return doc.assets.find((a) => a.id === activeClip.assetId) || null;
  }, [doc, activeClip]);

  const hasVideo = !!activeAsset?.src;

  /* Drive the <video> from the editor's playhead. Whenever activeClip
   * changes (i.e. playhead crossed a clip boundary), seek the video element
   * to the new clip's local time so playback continues seamlessly. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !activeClip) return;
    const target =
      activeClip.trimIn + (playhead - activeClip.start) * activeClip.speed;
    if (Math.abs(v.currentTime - target) > 0.2) {
      try {
        v.currentTime = Math.max(0, target);
      } catch {
        /* ignore — happens during src swap */
      }
    }
  }, [playhead, activeClip]);

  /* Play / pause the underlying <video> in sync with the editor state. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing && hasVideo) v.play().catch(() => {});
    else v.pause();
  }, [playing, hasVideo, activeClip?.assetId]);

  /* Single rAF driving the playhead by wall-clock dt. Crossing a clip
   * boundary just re-runs the activeClip memo, which swaps the <video> src
   * (or shows the placeholder still on gaps). */
  useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      const st = useEditor.getState();
      if (!st.doc) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      const next = st.playhead + dt;
      if (next >= st.doc.duration) {
        st.pause();
        st.seek(0);
        return;
      }
      st.seek(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing]);

  if (!doc) return null;

  // visual size: maintain aspect inside the center area
  const aspect = doc.aspect;
  const aspectVal =
    aspect === "9:16"
      ? 9 / 16
      : aspect === "1:1"
        ? 1
        : aspect === "4:5"
          ? 4 / 5
          : 16 / 9;

  return (
    <section
      style={{
        flex: 1,
        background: "var(--sunken)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        position: "relative",
        overflow: "hidden",
        minWidth: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(600px 400px at 50% 40%, rgba(139,92,246,0.08), transparent 60%), radial-gradient(500px 400px at 30% 80%, rgba(255,107,61,0.05), transparent 60%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
          maskImage:
            "radial-gradient(closest-side at 50% 50%, #000 50%, transparent 90%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 16,
          left: 18,
          display: "flex",
          gap: 6,
          alignItems: "center",
          zIndex: 2,
        }}
      >
        <Chip>{doc.aspect}</Chip>
        <Chip>
          {doc.resolution.w}p · {doc.resolution.fps}fps
        </Chip>
        <Chip style={{ color: "var(--ink-3)" }}>fit to window</Chip>
      </div>
      <div
        style={{
          position: "absolute",
          top: 16,
          right: 18,
          display: "flex",
          gap: 4,
          alignItems: "center",
          zIndex: 2,
        }}
      >
        <IconButton icon="crop" />
        <IconButton icon="grid" />
        <IconButton icon="eye" />
      </div>

      <SelectionToolbar />
      <PreviewSurface
        aspectVal={aspectVal}
        videoRef={videoRef}
        hasVideo={hasVideo}
        src={activeAsset?.src}
        filter={activeClip?.filter || "none"}
        playhead={playhead}
      />

      {/* audio mix runs in the background regardless of where the user is
       * looking — keep it outside the framed canvas so we never accidentally
       * pause it during transitions. */}
      <AudioLayer doc={doc} playhead={playhead} playing={playing} />

      <Transport playhead={playhead} duration={doc.duration} playing={playing} onSeek={seek} onToggle={toggle} />
    </section>
  );
}

function SelectionToolbar() {
  const sel = useEditor((s) => s.selectedClipId);
  const doc = useEditor((s) => s.doc);
  const split = useEditor((s) => s.splitClipAtPlayhead);
  const removeClip = useEditor((s) => s.removeClip);
  const selectClip = useEditor((s) => s.select);
  if (!sel || !doc) return null;
  const c = doc.clips[sel];
  if (!c) return null;
  return (
    <div
      className="rl-glass"
      style={{
        position: "absolute",
        bottom: 110,
        left: "50%",
        transform: "translateX(-50%)",
        padding: "4px 8px",
        borderRadius: 99,
        display: "flex",
        alignItems: "center",
        gap: 4,
        zIndex: 4,
      }}
    >
      <span
        className="rl-eyebrow"
        style={{
          padding: "0 8px",
          color: "var(--ink-2)",
        }}
      >
        {c.kind}
      </span>
      <div style={{ width: 1, height: 16, background: "var(--hairline)" }} />
      <IconButton icon="cut" onClick={() => split()} />
      <IconButton icon="copy" />
      <IconButton icon="lock" />
      <IconButton icon="trash" onClick={() => removeClip(sel)} />
      <div style={{ width: 1, height: 16, background: "var(--hairline)" }} />
      <IconButton icon="x" onClick={() => selectClip(null)} />
    </div>
  );
}

function PreviewSurface({
  aspectVal,
  videoRef,
  hasVideo,
  src,
  filter,
  playhead,
}: {
  aspectVal: number;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  hasVideo: boolean;
  src?: string;
  filter: string;
  playhead: number;
}) {
  const doc = useEditor((s) => s.doc)!;
  // size for 9:16 vertical
  const baseHeight = 540;
  const width = baseHeight * aspectVal;

  return (
    <div
      style={{
        position: "relative",
        width,
        height: baseHeight,
        borderRadius: 14,
        overflow: "hidden",
        boxShadow:
          "0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06), 0 0 80px rgba(139,92,246,0.08)",
        background: "#000",
        zIndex: 1,
      }}
    >
      {hasVideo ? (
        <video
          ref={videoRef}
          src={src}
          playsInline
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: FILTER_MAP[filter] || "none",
          }}
        />
      ) : (
        <Still
          variant={VARIANT_FOR_FILTER[filter] || "rl-still--cream"}
          tc={null}
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 0,
          }}
        />
      )}
      <OverlayLayer
        doc={doc}
        playhead={playhead}
        canvasW={width}
        canvasH={baseHeight}
      />
      <CaptionRenderer doc={doc} time={playhead} scale={width / 1080} />
      <div
        style={{
          position: "absolute",
          top: 12,
          left: 14,
          color: "rgba(255,255,255,0.9)",
          fontFamily: "var(--font-mono)",
          fontSize: 11,
          letterSpacing: ".04em",
          textShadow: "0 1px 2px rgba(0,0,0,0.5)",
        }}
      >
        {fmtTimecode(playhead)}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────
 *  Overlay layer — renders b-roll clips on top of the main video at
 *  their position / opacity. Mirrors render.ts:overlayPosition().
 * ──────────────────────────────────────────────────────────────── */

const OVERLAY_FRACTION = 0.32;
const OVERLAY_MARGIN = 0.04;

function overlayCss(
  pos: OverlayClip["position"],
  canvasW: number,
  canvasH: number
): React.CSSProperties {
  const w = canvasW * OVERLAY_FRACTION;
  const m = Math.min(canvasW, canvasH) * OVERLAY_MARGIN;
  const base: React.CSSProperties = {
    position: "absolute",
    width: w,
    height: "auto",
    objectFit: "cover",
    borderRadius: 6,
    boxShadow: "0 4px 18px rgba(0,0,0,0.5)",
    pointerEvents: "none",
  };
  switch (pos) {
    case "tl":
      return { ...base, top: m, left: m };
    case "tr":
      return { ...base, top: m, right: m };
    case "bl":
      return { ...base, bottom: m, left: m };
    case "br":
      return { ...base, bottom: m, right: m };
    case "c":
    default:
      return {
        ...base,
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
      };
  }
}

function OverlayLayer({
  doc,
  playhead,
  canvasW,
  canvasH,
}: {
  doc: ProjectDoc;
  playhead: number;
  canvasW: number;
  canvasH: number;
}) {
  const activeOverlays = useMemo(() => {
    const out: { clip: OverlayClip; asset: MediaAsset }[] = [];
    for (const t of doc.tracks) {
      if (t.kind !== "overlay") continue;
      for (const id of t.clipIds) {
        const c = doc.clips[id];
        if (!c || c.kind !== "overlay") continue;
        if (playhead < c.start || playhead > c.start + c.duration) continue;
        const asset = doc.assets.find((a) => a.id === c.assetId);
        if (!asset || !asset.src) continue;
        out.push({ clip: c, asset });
      }
    }
    return out;
  }, [doc, playhead]);

  return (
    <>
      {activeOverlays.map(({ clip, asset }) => (
        <OverlayElement
          key={clip.id}
          clip={clip}
          asset={asset}
          playhead={playhead}
          style={{
            ...overlayCss(clip.position, canvasW, canvasH),
            opacity: clip.opacity,
          }}
        />
      ))}
    </>
  );
}

function OverlayElement({
  clip,
  asset,
  playhead,
  style,
}: {
  clip: OverlayClip;
  asset: MediaAsset;
  playhead: number;
  style: React.CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const playing = useEditor((s) => s.playing);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const target = clip.trimIn + (playhead - clip.start);
    if (Math.abs(v.currentTime - target) > 0.2) {
      try {
        v.currentTime = Math.max(0, target);
      } catch {
        /* ignore — happens during src swap */
      }
    }
  }, [playhead, clip.trimIn, clip.start]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (playing) v.play().catch(() => {});
    else v.pause();
  }, [playing]);

  return <video ref={ref} src={asset.src} playsInline muted style={style} />;
}

/* ────────────────────────────────────────────────────────────────
 *  Audio layer — plays every audio clip (music/voice/sfx) that is
 *  active under the playhead, with per-clip volume + fades. Lives
 *  outside the framed canvas because audio has no visual.
 * ──────────────────────────────────────────────────────────────── */

function effectiveVolume(clip: AudioClip, playhead: number): number {
  const t = playhead - clip.start;
  let v = clip.volume;
  if (clip.fadeIn > 0 && t < clip.fadeIn) v *= Math.max(0, t / clip.fadeIn);
  const tail = clip.duration - t;
  if (clip.fadeOut > 0 && tail < clip.fadeOut)
    v *= Math.max(0, tail / clip.fadeOut);
  return Math.max(0, Math.min(1, v));
}

function AudioLayer({
  doc,
  playhead,
  playing,
}: {
  doc: ProjectDoc;
  playhead: number;
  playing: boolean;
}) {
  const activeAudio = useMemo(() => {
    const out: { clip: AudioClip; asset: MediaAsset; muted: boolean }[] = [];
    for (const t of doc.tracks) {
      if (t.kind !== "music" && t.kind !== "voice" && t.kind !== "sfx")
        continue;
      for (const id of t.clipIds) {
        const c = doc.clips[id];
        if (!c || c.kind !== "audio") continue;
        if (playhead < c.start || playhead > c.start + c.duration) continue;
        const asset = doc.assets.find((a) => a.id === c.assetId);
        if (!asset || !asset.src) continue;
        out.push({ clip: c, asset, muted: !!t.muted });
      }
    }
    return out;
  }, [doc, playhead]);

  return (
    <div
      aria-hidden
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}
    >
      {activeAudio.map(({ clip, asset, muted }) => (
        <AudioElement
          key={clip.id}
          clip={clip}
          asset={asset}
          playhead={playhead}
          playing={playing}
          trackMuted={muted}
        />
      ))}
    </div>
  );
}

function AudioElement({
  clip,
  asset,
  playhead,
  playing,
  trackMuted,
}: {
  clip: AudioClip;
  asset: MediaAsset;
  playhead: number;
  playing: boolean;
  trackMuted: boolean;
}) {
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    const target = clip.trimIn + (playhead - clip.start);
    if (Math.abs(a.currentTime - target) > 0.2) {
      try {
        a.currentTime = Math.max(0, target);
      } catch {
        /* ignore — fires while src is loading */
      }
    }
  }, [playhead, clip.trimIn, clip.start]);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    a.volume = trackMuted ? 0 : effectiveVolume(clip, playhead);
  }, [playhead, clip, trackMuted]);

  useEffect(() => {
    const a = ref.current;
    if (!a) return;
    if (playing) a.play().catch(() => {});
    else a.pause();
  }, [playing]);

  return <audio ref={ref} src={asset.src} preload="auto" />;
}

function Transport({
  playhead,
  duration,
  playing,
  onSeek,
  onToggle,
}: {
  playhead: number;
  duration: number;
  playing: boolean;
  onSeek: (s: number) => void;
  onToggle: () => void;
}) {
  return (
    <div
      style={{
        marginTop: 18,
        width: "min(100%, 600px)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        zIndex: 2,
      }}
    >
      <div
        className="rl-glass"
        style={{
          borderRadius: 99,
          padding: "6px 14px",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <IconButton
          icon="skip-back"
          onClick={() => onSeek(Math.max(0, playhead - 5))}
        />
        <button
          onClick={onToggle}
          className="rl-btn rl-btn--ink"
          style={{
            width: 36,
            height: 36,
            borderRadius: 99,
            padding: 0,
            justifyContent: "center",
          }}
        >
          <Icon
            name={playing ? "pause" : "play"}
            size={14}
            stroke="#0a0b0e"
          />
        </button>
        <IconButton
          icon="skip-fwd"
          onClick={() => onSeek(Math.min(duration, playhead + 5))}
        />
        <span
          className="rl-num"
          style={{
            marginLeft: 6,
            fontSize: 12,
            color: "var(--ink-2)",
          }}
        >
          {fmtTimecode(playhead)}{" "}
          <span style={{ color: "var(--ink-4)" }}>
            / {fmtTimecode(duration)}
          </span>
        </span>
        <div style={{ flex: 1 }}>
          <div
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              onSeek(((e.clientX - r.left) / r.width) * duration);
            }}
            style={{ padding: "8px 0", cursor: "pointer" }}
          >
            <Track value={playhead / duration} handle />
          </div>
        </div>
        <span
          className="rl-mono"
          style={{ textTransform: "none" }}
        >
          1.0×
        </span>
        <div
          style={{
            width: 1,
            height: 16,
            background: "var(--hairline)",
          }}
        />
        <Icon name="volume" size={14} stroke="var(--ink-2)" />
      </div>
    </div>
  );
}
