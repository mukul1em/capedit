/* Reel Studio · core data model
 * A "Project" is the single source-of-truth document for the editor.
 * All mutations go through the editor store; persistence is via localStorage
 * (would be a backend doc in production). */

import type { StillVariant } from "./ui";

export type AspectRatio = "9:16" | "1:1" | "16:9" | "4:5";

export interface MediaAsset {
  id: string;
  name: string;
  kind: "video" | "audio" | "image";
  src: string;            // object URL, http URL, or stock identifier
  duration: number;       // seconds
  width?: number;
  height?: number;
  size?: number;
  thumbVariant: StillVariant;
  tag?: string;           // AI auto-tag ("kitchen", "b-roll"…)
  createdAt: number;
  isStock?: boolean;
}

export interface Word {
  text: string;
  start: number;          // seconds, absolute to source
  end: number;
  removed?: boolean;      // marked for cut in transcript editor
  isFiller?: boolean;     // "um", "uh", "like"
}

export interface CaptionStylePreset {
  id: string;
  name: string;
  font: string;
  weight: number;
  fontSize: number;       // px @ 1080 vertical
  color: string;
  highlightColor: string; // active word color
  stroke: number;         // px
  strokeColor: string;
  shadow: boolean;
  background: "none" | "soft" | "solid";
  position: "bottom" | "middle" | "top";
  animation: "none" | "pop" | "fade" | "slide";
  emojiFrequency: number; // 0..1
  uppercase: boolean;
}

export interface ClipBase {
  id: string;
  start: number;          // timeline position (seconds)
  duration: number;       // timeline duration after trim
}

export interface VideoClip extends ClipBase {
  kind: "video";
  assetId: string;
  trimIn: number;         // seconds into source
  trimOut: number;        // seconds into source
  speed: number;          // 1 = normal
  volume: number;         // 0..1
  filter: string;         // preset name (none, warm, moody, …)
  transform: { scale: number; x: number; y: number; rotate: number };
}

export interface OverlayClip extends ClipBase {
  kind: "overlay";
  assetId: string;
  trimIn: number;
  trimOut: number;
  opacity: number;
  position: "tl" | "tr" | "bl" | "br" | "c";
}

export interface CaptionClip extends ClipBase {
  kind: "caption";
  text: string;
  styleId: string;        // ref to CaptionStylePreset
}

export interface AudioClip extends ClipBase {
  kind: "audio";
  assetId: string;
  trimIn: number;
  trimOut: number;
  volume: number;
  fadeIn: number;
  fadeOut: number;
  loop?: boolean;
}

export interface SfxClip extends ClipBase {
  kind: "sfx";
  name: string;
}

export type AnyClip = VideoClip | OverlayClip | CaptionClip | AudioClip | SfxClip;

export type TrackKind = "video" | "overlay" | "caption" | "music" | "voice" | "sfx";

export interface Track {
  id: string;
  kind: TrackKind;
  name: string;
  clipIds: string[];
  locked?: boolean;
  muted?: boolean;
}

export interface BrandKit {
  primary: string;
  secondary: string;
  font: string;
  watermark?: string;
  defaultCaptionStyleId?: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  thumbVariant: StillVariant;
  duration: number;
  aspect: AspectRatio;
  status: "draft" | "rendering" | "ready" | "published";
  createdAt: number;
  updatedAt: number;
  folder?: string;
}

export interface ProjectDoc extends ProjectSummary {
  aspect: AspectRatio;
  resolution: { w: number; h: number; fps: number };
  assets: MediaAsset[];
  clips: Record<string, AnyClip>;
  tracks: Track[];
  captionStyles: CaptionStylePreset[];
  activeCaptionStyleId: string;
  words: Word[];          // master transcript, drives captions
  brand?: BrandKit;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  actions?: ChatAction[];
  createdAt: number;
  applied?: boolean;
}

export type ChatAction =
  | { type: "removeSilences"; thresholdMs: number }
  | { type: "removeFillers" }
  | { type: "addCaptions"; styleId?: string }
  | { type: "applyFilter"; filter: string }
  | { type: "changeAspect"; aspect: AspectRatio }
  | { type: "trimRange"; start: number; end: number }
  | { type: "insertBRoll"; query: string; at: number; duration?: number }
  | { type: "generateHook" }
  | { type: "applyCaptionStyle"; styleId: string }
  | { type: "cutToBeat" };
