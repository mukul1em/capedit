/* Agent chat store — per-session chat history + sending/streaming state. */

import { create } from "zustand";
import type { ChatAction, ChatMessage } from "../types";
import { uid } from "../util";
import { streamTurn, type AgentTurn } from "../services/agent";
import { useEditor } from "./editor";
import { useAuth } from "./auth";

interface State {
  messages: ChatMessage[];
  thinking: boolean;
  streamingId: string | null;
  send: (text: string) => Promise<void>;
  apply: (msgId: string) => void;
  reset: () => void;
}

export const useAgent = create<State>((set, get) => ({
  messages: [
    {
      id: uid("m"),
      role: "assistant",
      content:
        "hi — i'm reel. tell me what you want and i'll handle the edits. try “remove silences and add captions” or “add b-roll of a kitchen”.",
      createdAt: Date.now(),
    },
  ],
  thinking: false,
  streamingId: null,

  send: async (text) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = {
      id: uid("m"),
      role: "user",
      content: text.trim(),
      createdAt: Date.now(),
    };
    const replyId = uid("m");
    const placeholder: ChatMessage = {
      id: replyId,
      role: "assistant",
      content: "",
      createdAt: Date.now(),
    };
    set((s) => ({
      messages: [...s.messages, userMsg, placeholder],
      thinking: true,
      streamingId: replyId,
    }));

    const stream = streamTurn(text);
    let acc = "";
    let turn: AgentTurn = { reply: "", actions: [] };
    while (true) {
      const step = await stream.next();
      if (step.done) {
        turn = step.value;
        break;
      }
      acc += step.value;
      set((s) => ({
        messages: s.messages.map((m) =>
          m.id === replyId ? { ...m, content: acc } : m
        ),
      }));
    }
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === replyId
          ? { ...m, content: turn.reply, actions: turn.actions }
          : m
      ),
      thinking: false,
      streamingId: null,
    }));
  },

  apply: (msgId) => {
    const msg = get().messages.find((m) => m.id === msgId);
    if (!msg || !msg.actions) return;
    let credits = 0;
    for (const a of msg.actions) {
      runAction(a);
      credits += creditCost(a);
    }
    if (credits) useAuth.getState().consumeCredits(credits);
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === msgId ? { ...m, applied: true } : m
      ),
    }));
  },

  reset: () =>
    set({
      messages: [],
      thinking: false,
      streamingId: null,
    }),
}));

function creditCost(a: ChatAction): number {
  switch (a.type) {
    case "removeSilences":
    case "removeFillers":
    case "addCaptions":
    case "applyFilter":
    case "applyCaptionStyle":
    case "changeAspect":
    case "trimRange":
    case "cutToBeat":
      return 8;
    case "insertBRoll":
      return 20;
    case "generateHook":
      return 40;
    default:
      return 5;
  }
}

function runAction(a: ChatAction) {
  const ed = useEditor.getState();
  switch (a.type) {
    case "removeSilences":
      ed.removeSilences(a.thresholdMs);
      break;
    case "removeFillers":
      ed.removeFillers();
      break;
    case "addCaptions":
      ed.generateCaptions();
      break;
    case "applyCaptionStyle":
      ed.setActiveCaptionStyle(a.styleId);
      break;
    case "applyFilter":
      // apply to all video clips
      if (ed.doc) {
        for (const c of Object.values(ed.doc.clips)) {
          if (c.kind === "video") {
            ed.updateClip(c.id, { filter: a.filter });
          }
        }
      }
      break;
    case "changeAspect":
      ed.setAspect(a.aspect);
      break;
    case "insertBRoll": {
      const doc = ed.doc;
      if (!doc) break;
      const overlayTrack = doc.tracks.find((t) => t.kind === "overlay");
      if (!overlayTrack) break;
      // synth a B-roll asset
      const assetId = uid("asset");
      ed.addAsset({
        id: assetId,
        name: a.query,
        kind: "video",
        src: "",
        duration: a.duration || 5,
        thumbVariant: "rl-still--cool",
        tag: "b-roll · ai",
        createdAt: Date.now(),
        isStock: true,
      });
      const id = uid("clip");
      ed.addClip(
        {
          id,
          kind: "overlay",
          start: a.at || ed.playhead,
          duration: a.duration || 5,
          assetId,
          trimIn: 0,
          trimOut: a.duration || 5,
          opacity: 1,
          position: "c",
        },
        overlayTrack.id
      );
      break;
    }
    case "cutToBeat":
      // demo: scatter zoom overlays as visual beat-cuts
      if (ed.doc) {
        const overlayTrack = ed.doc.tracks.find((t) => t.kind === "overlay");
        if (overlayTrack) {
          const beats = 4;
          const seg = ed.doc.duration / (beats + 1);
          for (let i = 1; i <= beats; i++) {
            const id = uid("clip");
            ed.addClip(
              {
                id,
                kind: "overlay",
                start: seg * i,
                duration: 0.4,
                assetId:
                  ed.doc.assets.find((a) => a.isStock || a.kind === "video")
                    ?.id || ed.doc.assets[0]?.id || "",
                trimIn: 0,
                trimOut: 0.4,
                opacity: 0.6,
                position: "c",
              },
              overlayTrack.id
            );
          }
        }
      }
      break;
    case "generateHook":
      if (ed.doc) {
        const captionTrack = ed.doc.tracks.find((t) => t.kind === "caption");
        if (captionTrack) {
          const id = uid("clip");
          ed.addClip(
            {
              id,
              kind: "caption",
              start: 0,
              duration: 2.4,
              text: "wait — you have to see this",
              styleId: ed.doc.activeCaptionStyleId,
            },
            captionTrack.id
          );
        }
      }
      break;
    case "trimRange":
      // not implemented in prototype, would split + remove
      break;
  }
}
