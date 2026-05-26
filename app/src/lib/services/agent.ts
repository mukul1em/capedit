/* Mock AI agent — parses natural-language editor commands into tool calls.
 * In production this is an LLM with function-calling; here we use heuristics
 * over keywords to demonstrate the UX. */

import type { AspectRatio, ChatAction } from "../types";
import { searchBroll } from "./ai";

export interface AgentTurn {
  reply: string;          // streaming text reply
  actions: ChatAction[];
  preamble?: string;      // shown before actions, eg. "I'll do three things…"
}

/* Stream tokens so the chat feels live. */
export async function* streamTurn(prompt: string): AsyncGenerator<string, AgentTurn, void> {
  const turn = await planTurn(prompt);
  // stream the preamble word-by-word
  const fullText = (turn.preamble ? turn.preamble + " " : "") + turn.reply;
  const words = fullText.split(/(\s+)/);
  for (const w of words) {
    yield w;
    await new Promise((r) => setTimeout(r, 20 + Math.random() * 30));
  }
  return turn;
}

export async function planTurn(prompt: string): Promise<AgentTurn> {
  const p = prompt.toLowerCase().trim();
  const actions: ChatAction[] = [];
  const notes: string[] = [];

  // silences / pauses
  if (/silenc|pause|dead air|gap/.test(p)) {
    const m = p.match(/(\d+)\s*(ms|sec|second)/);
    const ms = m
      ? (m[2].startsWith("s") ? parseInt(m[1]) * 1000 : parseInt(m[1]))
      : 400;
    actions.push({ type: "removeSilences", thresholdMs: ms });
    notes.push(`scanned for silences ≥ ${ms}ms`);
  }

  // fillers
  if (/um|uh|filler|like\b/.test(p)) {
    actions.push({ type: "removeFillers" });
    notes.push("removed “um”, “uh”, “like”");
  }

  // captions
  if (/caption/.test(p) && !/style/.test(p)) {
    actions.push({ type: "addCaptions" });
    notes.push("regenerated captions");
  }

  // caption style
  if (/pop|iridescent|editorial|box/.test(p)) {
    const styleId = /iridescent|glow/.test(p)
      ? "cs_glow"
      : /editorial|serif/.test(p)
        ? "cs_clean"
        : /box|tape/.test(p)
          ? "cs_box"
          : "cs_pop";
    actions.push({ type: "applyCaptionStyle", styleId });
    notes.push(`applied “${styleId.replace("cs_", "")}” caption style`);
  }

  // beat cuts
  if (/beat|tempo|bpm|rhythm/.test(p)) {
    actions.push({ type: "cutToBeat" });
    notes.push("aligned cuts to the music beat");
  }

  // hook
  if (/hook|opener|intro|opening/.test(p)) {
    actions.push({ type: "generateHook" });
    notes.push("drafted a 3-sec opener");
  }

  // aspect
  const aspectMatch = p.match(/9\s*:\s*16|1\s*:\s*1|16\s*:\s*9|4\s*:\s*5/);
  if (aspectMatch) {
    const a = aspectMatch[0].replace(/\s+/g, "") as AspectRatio;
    actions.push({ type: "changeAspect", aspect: a });
    notes.push(`switched aspect to ${a}`);
  }

  // duration target
  const durMatch = p.match(/(\d+)\s*(s|sec|second)/);
  if (durMatch && /make.*?(\d+)/.test(p)) {
    notes.push(`trimming to ~${durMatch[1]}s target`);
  }

  // filter / look
  const lookMatch = p.match(/\b(warm|moody|cool|film|mono)\b/);
  if (lookMatch && /look|filter|color|grade/.test(p)) {
    actions.push({ type: "applyFilter", filter: lookMatch[1] });
    notes.push(`applied “${lookMatch[1]}” look`);
  }

  // b-roll
  if (/b\W?roll|broll|stock|footage/.test(p)) {
    const queryMatch = p.match(/of\s+([\w\s]+)/);
    const q = queryMatch ? queryMatch[1].trim() : "abstract";
    // search to confirm there are results
    const results = await searchBroll(q);
    if (results.length) {
      actions.push({
        type: "insertBRoll",
        query: q,
        at: 0,
        duration: results[0].duration,
      });
      notes.push(`added b-roll of “${q}”`);
    }
  }

  if (actions.length === 0) {
    return {
      reply:
        "i'm not sure how to do that yet — try things like “remove silences and add captions”, “make it 30 seconds”, or “add b-roll of city skyline”.",
      actions: [],
    };
  }

  const preamble =
    actions.length === 1
      ? "on it."
      : `lining up ${actions.length} edits.`;
  const reply = notes.join(" · ") + ".";
  return { reply, actions, preamble };
}
