/* Editor store — holds the *open* project doc plus volatile editor state
 * (playhead, selection, transport). Mutations are pushed through commands
 * so undo/redo is centralised. */

import { create } from "zustand";
import type {
  AnyClip,
  AspectRatio,
  CaptionStylePreset,
  MediaAsset,
  ProjectDoc,
  Word,
} from "../types";
import { uid } from "../util";
import { useProjects } from "./projects";

type LeftTab = "media" | "scenes" | "broll" | "audio" | "captions";

interface EditorState {
  doc: ProjectDoc | null;
  history: ProjectDoc[];
  future: ProjectDoc[];

  // transport
  playing: boolean;
  playhead: number;        // seconds
  zoom: number;            // 0.5..3, timeline scale
  leftTab: LeftTab;

  // selection
  selectedClipId: string | null;
  selectedAssetId: string | null;

  // panels
  agentOpen: boolean;
  captionStudioOpen: boolean;
  exportOpen: boolean;

  // saving
  dirty: boolean;

  /* lifecycle */
  open: (project: ProjectDoc) => void;
  close: () => void;
  save: () => void;

  /* transport */
  play: () => void;
  pause: () => void;
  toggle: () => void;
  seek: (s: number) => void;
  setZoom: (n: number) => void;
  setLeftTab: (t: LeftTab) => void;

  /* selection */
  select: (id: string | null) => void;
  selectAsset: (id: string | null) => void;

  /* panels */
  setAgentOpen: (v: boolean) => void;
  setCaptionStudioOpen: (v: boolean) => void;
  setExportOpen: (v: boolean) => void;

  /* commands */
  rename: (name: string) => void;
  setAspect: (a: AspectRatio) => void;
  addAsset: (a: MediaAsset) => void;
  removeAsset: (id: string) => void;
  addClip: (clip: AnyClip, trackId: string) => string;
  /** Drop a media asset onto the appropriate track at the end of existing
   * clips (or at the playhead if opts.atPlayhead). Returns the new clip id. */
  addAssetToTimeline: (
    assetId: string,
    opts?: { atPlayhead?: boolean }
  ) => string | null;
  updateClip: (id: string, patch: Partial<AnyClip>) => void;
  splitClipAtPlayhead: () => void;
  removeClip: (id: string) => void;
  toggleWordRemoved: (i: number) => void;
  removeFillers: () => number;
  removeSilences: (thresholdMs: number) => number;
  generateCaptions: () => number;
  setActiveCaptionStyle: (id: string) => void;
  upsertCaptionStyle: (s: CaptionStylePreset) => void;
  setClipFilter: (filter: string) => void;

  /* history */
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

const SNAP_LIMIT = 50;

function snapshot(state: EditorState): ProjectDoc | null {
  return state.doc ? structuredClone(state.doc) : null;
}

function mutate(
  state: EditorState,
  fn: (doc: ProjectDoc) => void
): Partial<EditorState> {
  if (!state.doc) return {};
  const prev = snapshot(state)!;
  const next = structuredClone(state.doc);
  fn(next);
  next.updatedAt = Date.now();
  // total duration may have changed
  next.duration = computeDuration(next);
  return {
    doc: next,
    history: [...state.history.slice(-SNAP_LIMIT), prev],
    future: [],
    dirty: true,
  };
}

function computeDuration(doc: ProjectDoc): number {
  let max = 0;
  for (const id of Object.keys(doc.clips)) {
    const c = doc.clips[id];
    if (c.kind === "audio" || c.kind === "sfx") continue;
    max = Math.max(max, c.start + c.duration);
  }
  return Math.max(max, 1);
}

export const useEditor = create<EditorState>((set, get) => ({
  doc: null,
  history: [],
  future: [],
  playing: false,
  playhead: 0,
  zoom: 1,
  leftTab: "media",
  selectedClipId: null,
  selectedAssetId: null,
  agentOpen: false,
  captionStudioOpen: false,
  exportOpen: false,
  dirty: false,

  open: (project) =>
    set({
      doc: structuredClone(project),
      history: [],
      future: [],
      playing: false,
      playhead: 0,
      selectedClipId: null,
      selectedAssetId: null,
      agentOpen: false,
      captionStudioOpen: false,
      exportOpen: false,
      dirty: false,
    }),
  close: () => set({ doc: null }),
  save: () => {
    const { doc } = get();
    if (!doc) return;
    useProjects.getState().upsert(doc);
    set({ dirty: false });
  },

  play: () => set({ playing: true }),
  pause: () => set({ playing: false }),
  toggle: () => set((s) => ({ playing: !s.playing })),
  seek: (s) => {
    const doc = get().doc;
    const max = doc ? doc.duration : 0;
    set({ playhead: Math.max(0, Math.min(max, s)) });
  },
  setZoom: (n) => set({ zoom: Math.max(0.4, Math.min(4, n)) }),
  setLeftTab: (t) => set({ leftTab: t }),

  select: (id) => set({ selectedClipId: id }),
  selectAsset: (id) => set({ selectedAssetId: id }),

  setAgentOpen: (v) => set({ agentOpen: v }),
  setCaptionStudioOpen: (v) => set({ captionStudioOpen: v }),
  setExportOpen: (v) => set({ exportOpen: v }),

  rename: (name) =>
    set((s) =>
      mutate(s, (d) => {
        d.name = name;
      })
    ),

  setAspect: (a) =>
    set((s) =>
      mutate(s, (d) => {
        d.aspect = a;
        if (a === "9:16") d.resolution = { w: 1080, h: 1920, fps: 30 };
        if (a === "1:1") d.resolution = { w: 1080, h: 1080, fps: 30 };
        if (a === "16:9") d.resolution = { w: 1920, h: 1080, fps: 30 };
        if (a === "4:5") d.resolution = { w: 1080, h: 1350, fps: 30 };
      })
    ),

  addAsset: (a) =>
    set((s) =>
      mutate(s, (d) => {
        d.assets.unshift(a);
      })
    ),
  removeAsset: (id) =>
    set((s) =>
      mutate(s, (d) => {
        d.assets = d.assets.filter((a) => a.id !== id);
      })
    ),

  addClip: (clip, trackId) => {
    set((s) =>
      mutate(s, (d) => {
        d.clips[clip.id] = clip;
        const t = d.tracks.find((t) => t.id === trackId);
        if (t) t.clipIds.push(clip.id);
      })
    );
    return clip.id;
  },
  addAssetToTimeline: (assetId, opts) => {
    let newId: string | null = null;
    set((s) =>
      mutate(s, (d) => {
        const asset = d.assets.find((a) => a.id === assetId);
        if (!asset) return;
        const trackKind = asset.kind === "audio" ? "music" : "video";
        const track = d.tracks.find((t) => t.kind === trackKind);
        if (!track) return;

        // compute placement: end-of-track (sequential) or at playhead
        let start = 0;
        if (opts?.atPlayhead) {
          start = s.playhead;
        } else {
          for (const cid of track.clipIds) {
            const c = d.clips[cid];
            if (c) start = Math.max(start, c.start + c.duration);
          }
        }

        const duration = Math.max(0.5, asset.duration || 4);
        const clipId = uid("clip");
        newId = clipId;

        if (asset.kind === "audio") {
          d.clips[clipId] = {
            id: clipId,
            kind: "audio",
            start,
            duration,
            assetId: asset.id,
            trimIn: 0,
            trimOut: duration,
            volume: 0.8,
            fadeIn: 0.4,
            fadeOut: 0.6,
          };
        } else {
          d.clips[clipId] = {
            id: clipId,
            kind: "video",
            start,
            duration,
            assetId: asset.id,
            trimIn: 0,
            trimOut: duration,
            speed: 1,
            volume: 1,
            filter: "none",
            transform: { scale: 1, x: 0, y: 0, rotate: 0 },
          };
        }
        track.clipIds.push(clipId);
      })
    );
    return newId;
  },
  updateClip: (id, patch) =>
    set((s) =>
      mutate(s, (d) => {
        const c = d.clips[id];
        if (!c) return;
        d.clips[id] = { ...c, ...patch } as AnyClip;
      })
    ),

  splitClipAtPlayhead: () =>
    set((s) => {
      const ph = s.playhead;
      const sel = s.selectedClipId;
      if (!sel) return {};
      return mutate(s, (d) => {
        const c = d.clips[sel];
        if (!c) return;
        const relative = ph - c.start;
        if (relative <= 0.05 || relative >= c.duration - 0.05) return;
        const newId = uid("clip");
        const right = structuredClone(c) as AnyClip;
        right.id = newId;
        right.start = c.start + relative;
        right.duration = c.duration - relative;
        if ("trimIn" in right && "trimOut" in right && "trimIn" in c) {
          // shift source trim for the right half
          const speed = "speed" in c ? c.speed : 1;
          (right as { trimIn: number }).trimIn = c.trimIn + relative * speed;
        }
        c.duration = relative;
        d.clips[newId] = right;
        for (const t of d.tracks) {
          if (t.clipIds.includes(c.id)) {
            const idx = t.clipIds.indexOf(c.id);
            t.clipIds.splice(idx + 1, 0, newId);
          }
        }
      });
    }),

  removeClip: (id) =>
    set((s) =>
      mutate(s, (d) => {
        delete d.clips[id];
        for (const t of d.tracks) {
          t.clipIds = t.clipIds.filter((x) => x !== id);
        }
      })
    ),

  toggleWordRemoved: (i) =>
    set((s) =>
      mutate(s, (d) => {
        const w = d.words[i];
        if (!w) return;
        w.removed = !w.removed;
      })
    ),

  removeFillers: () => {
    let n = 0;
    set((s) =>
      mutate(s, (d) => {
        for (const w of d.words) {
          if (w.isFiller && !w.removed) {
            w.removed = true;
            n++;
          }
        }
      })
    );
    return n;
  },

  removeSilences: (thresholdMs) => {
    let n = 0;
    set((s) =>
      mutate(s, (d) => {
        for (let i = 1; i < d.words.length; i++) {
          const gap = (d.words[i].start - d.words[i - 1].end) * 1000;
          if (gap >= thresholdMs) n++;
        }
      })
    );
    // we don't actually edit clips here in this prototype, but we track
    // it on the project as a credit-spent action.
    return n;
  },

  generateCaptions: () => {
    let made = 0;
    set((s) =>
      mutate(s, (d) => {
        const captionTrack = d.tracks.find((t) => t.kind === "caption");
        if (!captionTrack) return;
        // group words into ~3-word chunks
        const styleId = d.activeCaptionStyleId;
        const chunks: { text: string; start: number; end: number }[] = [];
        let buf: Word[] = [];
        for (const w of d.words) {
          if (w.removed) continue;
          buf.push(w);
          if (buf.length >= 3) {
            chunks.push({
              text: buf.map((b) => b.text).join(" "),
              start: buf[0].start,
              end: buf[buf.length - 1].end,
            });
            buf = [];
          }
        }
        if (buf.length) {
          chunks.push({
            text: buf.map((b) => b.text).join(" "),
            start: buf[0].start,
            end: buf[buf.length - 1].end,
          });
        }
        // clear existing captions on the caption track
        captionTrack.clipIds = captionTrack.clipIds.filter((id) => {
          const c = d.clips[id];
          if (c && c.kind === "caption") {
            delete d.clips[id];
            return false;
          }
          return true;
        });
        for (const ch of chunks) {
          const id = uid("clip");
          d.clips[id] = {
            id,
            kind: "caption",
            start: ch.start,
            duration: Math.max(0.4, ch.end - ch.start),
            text: ch.text,
            styleId,
          };
          captionTrack.clipIds.push(id);
          made++;
        }
      })
    );
    return made;
  },

  setActiveCaptionStyle: (id) =>
    set((s) =>
      mutate(s, (d) => {
        d.activeCaptionStyleId = id;
        // also update existing caption clips
        for (const cid of Object.keys(d.clips)) {
          const c = d.clips[cid];
          if (c.kind === "caption") c.styleId = id;
        }
      })
    ),

  upsertCaptionStyle: (style) =>
    set((s) =>
      mutate(s, (d) => {
        const idx = d.captionStyles.findIndex((x) => x.id === style.id);
        if (idx >= 0) d.captionStyles[idx] = style;
        else d.captionStyles.unshift(style);
      })
    ),

  setClipFilter: (filter) =>
    set((s) => {
      const sel = s.selectedClipId;
      if (!sel) return {};
      return mutate(s, (d) => {
        const c = d.clips[sel];
        if (c && c.kind === "video") {
          c.filter = filter;
        }
      });
    }),

  undo: () =>
    set((s) => {
      if (s.history.length === 0 || !s.doc) return {};
      const prev = s.history[s.history.length - 1];
      return {
        doc: prev,
        history: s.history.slice(0, -1),
        future: [s.doc, ...s.future].slice(0, SNAP_LIMIT),
        dirty: true,
      };
    }),
  redo: () =>
    set((s) => {
      if (s.future.length === 0 || !s.doc) return {};
      const next = s.future[0];
      return {
        doc: next,
        history: [...s.history, s.doc].slice(-SNAP_LIMIT),
        future: s.future.slice(1),
        dirty: true,
      };
    }),
  canUndo: () => get().history.length > 0,
  canRedo: () => get().future.length > 0,
}));
