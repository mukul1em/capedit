/* AI Agent drawer — slide-in chat with tool-call previews.
 * Each assistant response can include "actions" — list of named edits
 * the user can apply (and undo via global ⌘Z). */

import { useEffect, useRef, useState } from "react";
import {
  AISpark,
  Button,
  Chip,
  Icon,
  IconButton,
  Kbd,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import { useAgent } from "../../lib/store/agent";
import type { ChatAction, ChatMessage } from "../../lib/types";
import { toast } from "../../lib/toast";

const SAMPLES = [
  "remove silences and add captions",
  "make it 30 seconds",
  "add b-roll of kitchen",
  "apply iridescent caption style",
  "generate a hook",
  "cut to the beat",
];

export function AIAgentDrawer() {
  const open = useEditor((s) => s.agentOpen);
  const setOpen = useEditor((s) => s.setAgentOpen);
  const messages = useAgent((s) => s.messages);
  const send = useAgent((s) => s.send);
  const apply = useAgent((s) => s.apply);
  const thinking = useAgent((s) => s.thinking);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [input, setInput] = useState("");

  /* Pull the AIBar's pending input on open. */
  useEffect(() => {
    if (open) {
      const w = window as unknown as Record<string, string | undefined>;
      const pending = w.__reelAgentInput;
      if (pending) {
        setInput("");
        w.__reelAgentInput = undefined;
        send(pending);
      }
    }
  }, [open, send]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  if (!open) return null;

  const submit = async (text?: string) => {
    const val = text ?? input;
    if (!val.trim()) return;
    setInput("");
    await send(val);
  };

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.3)",
          zIndex: 30,
        }}
      />
      <aside
        className="rl-fadein"
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: 400,
          background: "rgba(10,11,14,0.96)",
          backdropFilter: "blur(28px) saturate(140%)",
          borderLeft: "1px solid var(--hairline-strong)",
          boxShadow: "0 0 80px rgba(255,107,61,0.18), -24px 0 60px rgba(0,0,0,0.6)",
          zIndex: 31,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <header
          style={{
            padding: "16px 18px",
            borderBottom: "1px solid var(--hairline)",
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "var(--ai-grad)",
              boxShadow: "var(--ai-glow-sm)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AISpark size={14} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>ai agent</div>
            <div className="rl-mono" style={{ textTransform: "none", fontSize: 10 }}>
              {thinking ? "thinking…" : "ready"}
            </div>
          </div>
          <Chip variant="live">⌘ J</Chip>
          <IconButton icon="x" onClick={() => setOpen(false)} />
        </header>

        <div
          ref={scrollRef}
          className="rl-scroll rl-scroll-thin"
          style={{
            flex: 1,
            overflow: "auto",
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {messages.map((m) => (
            <Bubble
              key={m.id}
              msg={m}
              onApply={() => {
                apply(m.id);
                toast(`applied ${m.actions?.length || 0} edit${(m.actions?.length || 0) === 1 ? "" : "s"}`, "ai");
              }}
            />
          ))}
          {messages.length === 1 && (
            <div
              style={{
                marginTop: 12,
                display: "flex",
                flexWrap: "wrap",
                gap: 6,
              }}
            >
              {SAMPLES.map((s) => (
                <Chip key={s} onClick={() => submit(s)} variant="ai">
                  {s}
                </Chip>
              ))}
            </div>
          )}
        </div>

        <footer
          style={{
            padding: 14,
            borderTop: "1px solid var(--hairline)",
            display: "flex",
            gap: 8,
            alignItems: "flex-end",
          }}
        >
          <textarea
            value={input}
            placeholder="describe the edit you want…"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            onChange={(e) => setInput(e.target.value)}
            style={{
              flex: 1,
              padding: "10px 12px",
              background: "var(--raised)",
              border: "1px solid var(--hairline)",
              borderRadius: 10,
              color: "var(--ink)",
              fontSize: 13,
              outline: "none",
              resize: "none",
              fontFamily: "inherit",
              lineHeight: 1.4,
              maxHeight: 120,
            }}
          />
          <Button
            variant="ai"
            icon="send"
            onClick={() => submit()}
            disabled={!input.trim() || thinking}
          >
            send
          </Button>
        </footer>
      </aside>
    </>
  );
}

function Bubble({
  msg,
  onApply,
}: {
  msg: ChatMessage;
  onApply: () => void;
}) {
  const isUser = msg.role === "user";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: isUser ? "flex-end" : "flex-start",
        gap: 6,
      }}
    >
      {!isUser && (
        <div
          className="rl-eyebrow"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <AISpark size={10} /> reel
        </div>
      )}
      <div
        style={{
          padding: "10px 14px",
          borderRadius: 12,
          maxWidth: "85%",
          fontSize: 13.5,
          lineHeight: 1.5,
          background: isUser
            ? "var(--ai-grad)"
            : "var(--raised-2)",
          color: isUser ? "#fff" : "var(--ink)",
          border: isUser ? "none" : "1px solid var(--hairline)",
          whiteSpace: "pre-wrap",
        }}
      >
        {msg.content || <span className="rl-shimmer" style={{ display: "inline-block", width: 80, height: 12, borderRadius: 4 }} />}
      </div>
      {!isUser && msg.actions && msg.actions.length > 0 && (
        <div
          className="rl-ai-card"
          style={{
            padding: 10,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            width: "85%",
          }}
        >
          <div
            className="rl-eyebrow"
            style={{ color: "var(--ink)", padding: "0 2px" }}
          >
            {msg.actions.length} action{msg.actions.length === 1 ? "" : "s"}
          </div>
          {msg.actions.map((a, i) => (
            <ActionRow key={i} action={a} />
          ))}
          <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
            <Button
              size="sm"
              variant="ai"
              icon={msg.applied ? "check" : "bolt"}
              onClick={onApply}
              disabled={msg.applied}
            >
              {msg.applied ? "applied" : "apply all"}
            </Button>
            <span style={{ flex: 1 }} />
            <Kbd>⌘ Z</Kbd>
            <span
              style={{
                fontSize: 11,
                color: "var(--ink-3)",
                alignSelf: "center",
              }}
            >
              to undo
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionRow({ action }: { action: ChatAction }) {
  const label = describe(action);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 8px",
        background: "var(--raised-2)",
        borderRadius: 7,
        border: "1px solid var(--hairline)",
      }}
    >
      <Icon name={iconFor(action)} size={12} stroke="var(--ink-2)" />
      <span style={{ fontSize: 12, color: "var(--ink-2)" }}>{label}</span>
    </div>
  );
}

function iconFor(a: ChatAction): Parameters<typeof Icon>[0]["name"] {
  switch (a.type) {
    case "removeSilences":
      return "wave";
    case "removeFillers":
      return "cut";
    case "addCaptions":
    case "applyCaptionStyle":
      return "caption";
    case "applyFilter":
      return "wand";
    case "changeAspect":
      return "crop";
    case "insertBRoll":
      return "image";
    case "generateHook":
      return "bolt";
    case "cutToBeat":
      return "music";
    case "trimRange":
      return "cut";
  }
}

function describe(a: ChatAction): string {
  switch (a.type) {
    case "removeSilences":
      return `remove silences ≥ ${a.thresholdMs}ms`;
    case "removeFillers":
      return "remove fillers (um · uh · like)";
    case "addCaptions":
      return "regenerate word-level captions";
    case "applyCaptionStyle":
      return `apply caption style · ${a.styleId.replace("cs_", "")}`;
    case "applyFilter":
      return `apply ${a.filter} look to all video`;
    case "changeAspect":
      return `change aspect to ${a.aspect}`;
    case "insertBRoll":
      return `insert b-roll · ${a.query}`;
    case "generateHook":
      return "generate a 3-sec hook caption";
    case "cutToBeat":
      return "add 4 visual beat-cuts";
    case "trimRange":
      return `trim ${a.start.toFixed(1)}s → ${a.end.toFixed(1)}s`;
  }
}
