/* Mock AI services — ASR, scene detection, b-roll search, agent.
 * In production these would call Whisper/Deepgram, scene-detect workers,
 * Pexels/Replicate, and an LLM with function-calling. */

import { STOCK_BROLL } from "../seed";
import type { Word } from "../types";

const DEMO_SCRIPTS = [
  "good morning, today we're trying something different in the kitchen. so um, you grab the eggs, you crack them just so. and that is how you make the perfect weekday breakfast.",
  "alright, three things i learned this week. one — sleep matters. two — caffeine is not a substitute. and like, three, walks are underrated. that's it.",
  "the secret to a great hook? promise something and then deliver in seven seconds. anything longer and people scroll.",
  "i tried this new shortcut for the gym and honestly it saved me twenty minutes. let me show you exactly how.",
];

export interface AsrResult {
  words: Word[];
  durationSec: number;
  language: string;
}

/* Simulate streaming ASR. Resolves a promise but also calls onProgress
 * so the upload UI can show a percent. */
export async function transcribe(
  file: File | null,
  onProgress?: (p: number) => void
): Promise<AsrResult> {
  const text = DEMO_SCRIPTS[Math.floor(Math.random() * DEMO_SCRIPTS.length)];
  const tokens = text.split(/\s+/).filter(Boolean);
  const dur = file
    ? // assume ~0.4s/word, clamp 8..60s for the demo
      Math.max(8, Math.min(60, tokens.length * 0.42))
    : tokens.length * 0.42;

  const steps = 12;
  for (let i = 0; i < steps; i++) {
    await new Promise((r) => setTimeout(r, 80 + Math.random() * 80));
    onProgress?.(((i + 1) / steps) * 100);
  }

  const per = dur / tokens.length;
  let t = 0;
  const words: Word[] = tokens.map((tok) => {
    const start = t;
    const d = per * (0.7 + Math.random() * 0.6);
    t += d;
    const clean = tok.replace(/[.,!?]/g, "").toLowerCase();
    return {
      text: tok,
      start,
      end: start + d,
      isFiller: clean === "um" || clean === "uh" || clean === "like",
    };
  });
  return { words, durationSec: dur, language: "en" };
}

/* Mock scene detection — divides the duration into ~5 segments. */
export async function detectScenes(
  durationSec: number
): Promise<{ start: number; end: number; label: string }[]> {
  await new Promise((r) => setTimeout(r, 300));
  const n = 4 + Math.floor(Math.random() * 3);
  const labels = ["intro", "wide", "kitchen", "close-up", "reaction", "outro"];
  const segs: { start: number; end: number; label: string }[] = [];
  let t = 0;
  for (let i = 0; i < n; i++) {
    const d = durationSec / n;
    segs.push({ start: t, end: t + d, label: labels[i % labels.length] });
    t += d;
  }
  return segs;
}

/* Mock b-roll search. Filters STOCK_BROLL by a fuzzy match on the query. */
export async function searchBroll(query: string) {
  await new Promise((r) => setTimeout(r, 280 + Math.random() * 320));
  const q = query.trim().toLowerCase();
  if (!q) return [...STOCK_BROLL];
  return STOCK_BROLL.filter(
    (b) =>
      b.q.toLowerCase().includes(q) ||
      q.split(/\s+/).some((tok) => b.q.toLowerCase().includes(tok))
  );
}

/* Mock import-from-URL. Returns metadata for a fake youtube-style ingest. */
export async function importFromUrl(
  url: string,
  onProgress?: (p: number) => void
): Promise<{ title: string; durationSec: number; sourceUrl: string }> {
  const steps = 16;
  for (let i = 0; i < steps; i++) {
    await new Promise((r) => setTimeout(r, 100));
    onProgress?.(((i + 1) / steps) * 100);
  }
  const slug = url.split("/").pop()?.slice(0, 24) || "imported clip";
  return {
    title: `import — ${slug}`,
    durationSec: 22 + Math.random() * 36,
    sourceUrl: url,
  };
}
