/* Lazy FFmpeg loader. ffmpeg-core is ~25 MB so we never load it until
 * the user actually clicks "render". The core JS/WASM are fetched from
 * the official CDN, converted to blob URLs (avoids CORS issues with the
 * Worker), and cached for the lifetime of the page. */

import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

/* unpkg pin keeps us reproducible. Update when bumping ffmpeg deps. */
const CORE_VERSION = "0.12.10";
const MT_BASE = `https://unpkg.com/@ffmpeg/core-mt@${CORE_VERSION}/dist/esm`;
const ST_BASE = `https://unpkg.com/@ffmpeg/core@${CORE_VERSION}/dist/esm`;

let instance: FFmpeg | null = null;
let loading: Promise<FFmpeg> | null = null;

export function isCrossOriginIsolated(): boolean {
  return typeof window !== "undefined" && window.crossOriginIsolated === true;
}

/** Load ffmpeg-core once. Reuses the same instance on subsequent calls. */
export async function getFFmpeg(
  onLog?: (line: string) => void
): Promise<FFmpeg> {
  if (instance) return instance;
  if (loading) return loading;

  loading = (async () => {
    const ff = new FFmpeg();
    if (onLog) {
      ff.on("log", ({ message }) => onLog(message));
    }
    const base = isCrossOriginIsolated() ? MT_BASE : ST_BASE;
    await ff.load({
      coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(
        `${base}/ffmpeg-core.wasm`,
        "application/wasm"
      ),
      // multi-thread build also needs the worker; single-thread ignores it
      workerURL: isCrossOriginIsolated()
        ? await toBlobURL(
            `${MT_BASE}/ffmpeg-core.worker.js`,
            "text/javascript"
          )
        : undefined,
    });
    instance = ff;
    return ff;
  })();

  return loading;
}

/** Discard the cached instance (e.g. after an error). */
export function disposeFFmpeg() {
  if (instance) {
    try {
      instance.terminate();
    } catch {
      /* ignore */
    }
  }
  instance = null;
  loading = null;
}
