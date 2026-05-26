/* ASS subtitle generation for burnt-in captions.
 *
 * Each caption clip on the timeline becomes one Dialogue line. The line text
 * is split into words; per-word display timings come from `doc.words[]` when
 * available, otherwise the clip duration is divided evenly. We use \K
 * (KaraokeBoxedFill) so the active word lights up in `highlightColor`. */

import type { CaptionClip, CaptionStylePreset, ProjectDoc, Word } from "../types";

interface BuildArgs {
  doc: ProjectDoc;
  width: number;
  height: number;
}

/** Return the ASS file contents, or null if there are no caption clips. */
export function buildAss({ doc, width, height }: BuildArgs): string | null {
  const captionClips: CaptionClip[] = [];
  for (const t of doc.tracks) {
    if (t.kind !== "caption") continue;
    for (const cid of t.clipIds) {
      const c = doc.clips[cid];
      if (c?.kind === "caption") captionClips.push(c);
    }
  }
  if (captionClips.length === 0) return null;

  const stylesUsed = new Map<string, CaptionStylePreset>();
  for (const c of captionClips) {
    const sid = c.styleId || doc.activeCaptionStyleId;
    const found = doc.captionStyles.find((s) => s.id === sid);
    if (found) stylesUsed.set(sid, found);
  }
  // fallback style so the file is always valid
  if (stylesUsed.size === 0) {
    const fallback = doc.captionStyles[0];
    if (fallback) stylesUsed.set(fallback.id, fallback);
  }

  /* size everything to PlayRes 1080×1920 to keep font sizes predictable;
   * the subtitles filter scales to the actual target resolution. */
  const playW = 1080;
  const playH = Math.round((1080 * height) / Math.max(1, width));

  const header = [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${playW}`,
    `PlayResY: ${playH}`,
    "ScaledBorderAndShadow: yes",
    "WrapStyle: 2",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
  ];

  for (const style of stylesUsed.values()) {
    header.push(styleLine(style, playH));
  }

  const events = ["", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"];

  for (const clip of captionClips) {
    const sid = clip.styleId || doc.activeCaptionStyleId;
    const style = stylesUsed.get(sid);
    if (!style) continue;
    const line = dialogueLine(clip, style, doc.words);
    if (line) events.push(line);
  }

  return header.concat(events).join("\n") + "\n";
}

/* ─── helpers ─────────────────────────────────────────────────── */

function styleLine(s: CaptionStylePreset, playH: number): string {
  const fontSize = Math.round((s.fontSize * playH) / 1920);
  const primary = cssToAss(s.color);
  const secondary = cssToAss(s.highlightColor);
  const outline = cssToAss(s.strokeColor);
  const back = cssToAss("#000000", s.background === "solid" ? 0 : s.background === "soft" ? 0x80 : 0xff);
  const bold = s.weight >= 600 ? 1 : 0;
  const borderStyle = s.background === "solid" ? 3 : 1;
  const outlineW = s.stroke;
  const shadow = s.shadow ? 2 : 0;
  const alignment = s.position === "top" ? 8 : s.position === "middle" ? 5 : 2;
  const marginV = s.position === "middle" ? 0 : Math.round(playH * 0.08);

  return [
    `Style: ${styleName(s)}`,
    asaName(s.font) || "Arial",
    String(fontSize),
    primary,
    secondary,
    outline,
    back,
    String(bold),
    "0", // italic
    "0", // underline
    "0", // strikeOut
    "100", // scaleX
    "100", // scaleY
    "0", // spacing
    "0", // angle
    String(borderStyle),
    String(outlineW),
    String(shadow),
    String(alignment),
    "60", // marginL
    "60", // marginR
    String(marginV),
    "1", // encoding
  ].join(",");
}

function dialogueLine(
  clip: CaptionClip,
  style: CaptionStylePreset,
  allWords: Word[]
): string | null {
  const startSec = clip.start;
  const endSec = clip.start + clip.duration;

  // collect underlying word timings (skip removed) inside the clip window
  const inside = allWords.filter(
    (w) => !w.removed && w.start < endSec && w.end > startSec
  );

  let parts: { text: string; durCs: number }[] = [];
  if (inside.length) {
    for (const w of inside) {
      const dur = Math.max(0.05, Math.min(endSec, w.end) - Math.max(startSec, w.start));
      parts.push({ text: cleanWord(w.text, style), durCs: Math.round(dur * 100) });
    }
  } else {
    // fall back to clip.text split evenly
    const toks = clip.text.split(/\s+/).filter(Boolean);
    if (!toks.length) return null;
    const each = Math.max(1, Math.round((clip.duration * 100) / toks.length));
    parts = toks.map((t) => ({ text: cleanWord(t, style), durCs: each }));
  }

  const text = parts.map((p) => `{\\K${p.durCs}}${p.text}`).join(" ");
  const animPrefix = animationOverride(style);
  const inline = animPrefix ? `{${animPrefix}}${text}` : text;

  return `Dialogue: 0,${assTime(startSec)},${assTime(endSec)},${styleName(style)},,0,0,0,,${inline}`;
}

function cleanWord(s: string, style: CaptionStylePreset) {
  let out = s;
  if (style.uppercase) out = out.toUpperCase();
  // escape ASS-special characters
  return out
    .replace(/\\/g, "\\\\")
    .replace(/\{/g, "\\{")
    .replace(/\}/g, "\\}");
}

function animationOverride(s: CaptionStylePreset): string {
  if (s.animation === "fade") return "\\fad(180,180)";
  if (s.animation === "pop")
    return "\\fscx80\\fscy80\\t(0,140,\\fscx105\\fscy105)\\t(140,260,\\fscx100\\fscy100)";
  if (s.animation === "slide") return "\\fad(140,140)\\an2";
  return "";
}

function assTime(sec: number): string {
  const t = Math.max(0, sec);
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  const cs = Math.floor((t * 100) % 100);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

function styleName(s: CaptionStylePreset): string {
  return s.id.replace(/[^a-zA-Z0-9_]/g, "_") || "Default";
}

/** Convert a #rrggbb (with optional alpha 0..255) to ASS &HAABBGGRR. */
function cssToAss(hex: string, alpha = 0): string {
  const clean = (hex || "#ffffff").replace("#", "");
  const r = parseInt(clean.slice(0, 2) || "ff", 16) || 0;
  const g = parseInt(clean.slice(2, 4) || "ff", 16) || 0;
  const b = parseInt(clean.slice(4, 6) || "ff", 16) || 0;
  const aa = Math.max(0, Math.min(255, alpha));
  const toHex = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();
  return `&H${toHex(aa)}${toHex(b)}${toHex(g)}${toHex(r)}&`;
}

/** ASS doesn't ship Geist; remap to widely-installed equivalents.
 * libass falls back to a default if missing, but better to be deliberate. */
function asaName(font: string): string {
  const f = font.toLowerCase();
  if (f.includes("instrument")) return "Times New Roman";
  if (f.includes("mono")) return "Courier New";
  if (f.includes("geist")) return "Arial";
  return font;
}
