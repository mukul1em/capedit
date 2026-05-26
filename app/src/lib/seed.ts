/* Seed data for projects, transcripts, caption presets — used when there's
 * no persisted data yet so the app is alive from first run. */

import { uid } from "./util";
import type {
  CaptionStylePreset,
  MediaAsset,
  ProjectDoc,
  Word,
} from "./types";

export const DEFAULT_CAPTION_STYLES: CaptionStylePreset[] = [
  {
    id: "cs_pop",
    name: "Reel Pop",
    font: "Geist",
    weight: 800,
    fontSize: 56,
    color: "#ffffff",
    highlightColor: "#ff6b3d",
    stroke: 3,
    strokeColor: "#000000",
    shadow: true,
    background: "none",
    position: "bottom",
    animation: "pop",
    emojiFrequency: 0.35,
    uppercase: true,
  },
  {
    id: "cs_clean",
    name: "Editorial",
    font: "Instrument Serif",
    weight: 400,
    fontSize: 44,
    color: "#ffffff",
    highlightColor: "#ff8a62",
    stroke: 0,
    strokeColor: "#000000",
    shadow: true,
    background: "none",
    position: "bottom",
    animation: "fade",
    emojiFrequency: 0,
    uppercase: false,
  },
  {
    id: "cs_box",
    name: "Box Tape",
    font: "Geist Mono",
    weight: 500,
    fontSize: 36,
    color: "#0a0b0e",
    highlightColor: "#ff6b3d",
    stroke: 0,
    strokeColor: "#000000",
    shadow: false,
    background: "solid",
    position: "bottom",
    animation: "slide",
    emojiFrequency: 0,
    uppercase: true,
  },
  {
    id: "cs_glow",
    name: "Iridescent",
    font: "Geist",
    weight: 700,
    fontSize: 50,
    color: "#ffffff",
    highlightColor: "#8b5cf6",
    stroke: 2,
    strokeColor: "#1a0a30",
    shadow: true,
    background: "none",
    position: "middle",
    animation: "pop",
    emojiFrequency: 0.2,
    uppercase: false,
  },
];

/* A demo transcript. Each word has timing so captions can light up word-by-word. */
const TRANSCRIPT_TEXT =
  "good morning, today we're trying something different in the kitchen. so um, you grab the eggs, you crack them just so. and that is how you make the perfect weekday breakfast.";

function buildWords(text: string, totalSeconds: number): Word[] {
  const tokens = text.split(/\s+/).filter(Boolean);
  const per = totalSeconds / tokens.length;
  let t = 0;
  return tokens.map((tok) => {
    const start = t;
    const dur = per * (0.7 + Math.random() * 0.6);
    t += dur;
    const clean = tok.replace(/[.,!?]/g, "").toLowerCase();
    return {
      text: tok,
      start,
      end: start + dur,
      isFiller: clean === "um" || clean === "uh" || clean === "like",
    };
  });
}

/* A clean, empty project — used when the user starts a new reel from
 * upload / link / prompt. Has the standard tracks ready but no clips,
 * assets, or transcript. */
export function makeBlankProject(name: string): ProjectDoc {
  const trackV = { id: uid("trk"), kind: "video" as const, name: "v1", clipIds: [] };
  const trackO = { id: uid("trk"), kind: "overlay" as const, name: "v2", clipIds: [] };
  const trackC = { id: uid("trk"), kind: "caption" as const, name: "captions", clipIds: [] };
  const trackM = { id: uid("trk"), kind: "music" as const, name: "music", clipIds: [] };
  const trackS = { id: uid("trk"), kind: "sfx" as const, name: "sfx", clipIds: [] };
  return {
    id: uid("p"),
    name,
    thumbVariant: "rl-still--cream",
    duration: 1,
    aspect: "9:16",
    resolution: { w: 1080, h: 1920, fps: 30 },
    status: "draft",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    assets: [],
    clips: {},
    tracks: [trackC, trackV, trackO, trackM, trackS],
    captionStyles: DEFAULT_CAPTION_STYLES,
    activeCaptionStyleId: "cs_pop",
    words: [],
  };
}

export function makeSeedProjects(): ProjectDoc[] {
  const words = buildWords(TRANSCRIPT_TEXT, 28);
  const asset1: MediaAsset = {
    id: uid("asset"),
    name: "morning_routine.mp4",
    kind: "video",
    src: "",
    duration: 28,
    width: 1080,
    height: 1920,
    thumbVariant: "rl-still--cream",
    tag: "kitchen · talking",
    createdAt: Date.now() - 1000 * 60 * 60,
  };
  const asset2: MediaAsset = {
    id: uid("asset"),
    name: "kitchen_broll.mp4",
    kind: "video",
    src: "",
    duration: 12,
    width: 1080,
    height: 1920,
    thumbVariant: "rl-still--sage",
    tag: "b-roll",
    createdAt: Date.now() - 1000 * 60 * 30,
  };
  const music: MediaAsset = {
    id: uid("asset"),
    name: "sunny_porch.mp3",
    kind: "audio",
    src: "",
    duration: 60,
    thumbVariant: "rl-still--violet",
    tag: "music · 88bpm",
    createdAt: Date.now() - 1000 * 60 * 20,
  };

  const v1Id = uid("clip");
  const v2Id = uid("clip");
  const musicId = uid("clip");
  const trackV = { id: uid("trk"), kind: "video" as const, name: "v1", clipIds: [v1Id] };
  const trackO = {
    id: uid("trk"),
    kind: "overlay" as const,
    name: "v2",
    clipIds: [v2Id],
  };
  const trackC = { id: uid("trk"), kind: "caption" as const, name: "captions", clipIds: [] };
  const trackM = { id: uid("trk"), kind: "music" as const, name: "music", clipIds: [musicId] };
  const trackS = { id: uid("trk"), kind: "sfx" as const, name: "sfx", clipIds: [] };

  const project: ProjectDoc = {
    id: uid("p"),
    name: "morning routine — v3",
    thumbVariant: "rl-still--cream",
    duration: 28,
    aspect: "9:16",
    resolution: { w: 1080, h: 1920, fps: 30 },
    status: "draft",
    createdAt: Date.now() - 1000 * 60 * 60 * 26,
    updatedAt: Date.now() - 1000 * 60 * 8,
    folder: "cooking series",
    assets: [asset1, asset2, music],
    clips: {
      [v1Id]: {
        id: v1Id,
        kind: "video",
        start: 0,
        duration: 28,
        assetId: asset1.id,
        trimIn: 0,
        trimOut: 28,
        speed: 1,
        volume: 1,
        filter: "warm",
        transform: { scale: 1, x: 0, y: 0, rotate: 0 },
      },
      [v2Id]: {
        id: v2Id,
        kind: "overlay",
        start: 12,
        duration: 4,
        assetId: asset2.id,
        trimIn: 0,
        trimOut: 4,
        opacity: 1,
        position: "c",
      },
      [musicId]: {
        id: musicId,
        kind: "audio",
        start: 0,
        duration: 28,
        assetId: music.id,
        trimIn: 0,
        trimOut: 28,
        volume: 0.35,
        fadeIn: 0.8,
        fadeOut: 1.4,
      },
    },
    tracks: [trackC, trackV, trackO, trackM, trackS],
    captionStyles: DEFAULT_CAPTION_STYLES,
    activeCaptionStyleId: "cs_pop",
    words,
    brand: {
      primary: "#ff6b3d",
      secondary: "#8b5cf6",
      font: "Geist",
      defaultCaptionStyleId: "cs_pop",
    },
  };

  // a second & third project as drafts
  const p2: ProjectDoc = {
    ...project,
    id: uid("p"),
    name: "kitchen experiment",
    thumbVariant: "rl-still--sage",
    duration: 42,
    status: "ready",
    updatedAt: Date.now() - 1000 * 60 * 60 * 4,
    folder: "cooking series",
  };
  const p3: ProjectDoc = {
    ...project,
    id: uid("p"),
    name: "apartment tour pt. 1",
    thumbVariant: "rl-still--cool",
    duration: 65,
    aspect: "9:16",
    status: "rendering",
    updatedAt: Date.now() - 1000 * 60 * 12,
    folder: "apartment tour",
  };
  const p4: ProjectDoc = {
    ...project,
    id: uid("p"),
    name: "leg day · finisher",
    thumbVariant: "rl-still--rose",
    duration: 22,
    status: "published",
    updatedAt: Date.now() - 1000 * 60 * 60 * 48,
    folder: "gym log",
  };
  const p5: ProjectDoc = {
    ...project,
    id: uid("p"),
    name: "weekend trailer",
    thumbVariant: "rl-still--violet",
    duration: 18,
    status: "draft",
    updatedAt: Date.now() - 1000 * 60 * 60 * 5,
  };

  return [project, p2, p3, p4, p5];
}

/* Demo stock B-roll suggestions (returned by mock AI). The `src` paths
 * are bundled in app/public/samples/broll/ — see scripts/gen-samples.sh.
 * Duration matches the actual encoded file length. */
export const STOCK_BROLL = [
  { id: "br1", q: "kitchen close-up", variant: "rl-still--cream", duration: 6, src: "/samples/broll/br1.mp4" },
  { id: "br2", q: "morning sunlight", variant: "rl-still--sage", duration: 6, src: "/samples/broll/br2.mp4" },
  { id: "br3", q: "coffee pour", variant: "rl-still--rose", duration: 6, src: "/samples/broll/br3.mp4" },
  { id: "br4", q: "chopping board", variant: "rl-still--coal", duration: 6, src: "/samples/broll/br4.mp4" },
  { id: "br5", q: "city skyline", variant: "rl-still--cool", duration: 6, src: "/samples/broll/br5.mp4" },
  { id: "br6", q: "abstract texture", variant: "rl-still--violet", duration: 6, src: "/samples/broll/br6.mp4" },
] as const;

/* Demo music tracks. Files in app/public/samples/music/. */
export const STOCK_MUSIC = [
  { id: "m1", name: "sunny porch",    artist: "breakwood", bpm: 88,  mood: "warm",    duration: 24, src: "/samples/music/m1.mp3" },
  { id: "m2", name: "neon corridor",  artist: "huxley",    bpm: 124, mood: "upbeat",  duration: 24, src: "/samples/music/m2.mp3" },
  { id: "m3", name: "still water",    artist: "moon ash",  bpm: 72,  mood: "ambient", duration: 24, src: "/samples/music/m3.mp3" },
  { id: "m4", name: "the chase",      artist: "kit & kim", bpm: 140, mood: "hype",    duration: 24, src: "/samples/music/m4.mp3" },
] as const;
