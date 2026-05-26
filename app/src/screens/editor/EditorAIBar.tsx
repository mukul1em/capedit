/* AI command bar at the bottom of the editor.
 * Opens the AI agent drawer on submit. */

import { useState } from "react";
import {
  AISpark,
  Chip,
  Icon,
  Kbd,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";

const SUGGESTED = [
  "remove silences",
  "cut to beat",
  "caption pop",
  "add b-roll",
  "make it 30s",
];

export function EditorAIBar() {
  const setAgent = useEditor((s) => s.setAgentOpen);
  const [val, setVal] = useState("");

  const run = (v: string) => {
    if (!v.trim()) return;
    setAgent(true);
    // pre-populate the agent input by stashing on window — agent drawer reads it
    (window as unknown as Record<string, string>).__reelAgentInput = v;
    setVal("");
  };

  return (
    <div
      style={{
        height: 64,
        background: "rgba(10,11,14,0.7)",
        backdropFilter: "blur(24px)",
        borderTop: "1px solid var(--hairline)",
        display: "flex",
        alignItems: "center",
        padding: "0 18px",
        gap: 14,
        position: "relative",
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "var(--ai-grad-soft)",
          opacity: 0.7,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background: "var(--ai-grad)",
          opacity: 0.6,
        }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          position: "relative",
        }}
      >
        <AISpark size={16} />
        <span className="rl-grad-text" style={{ fontWeight: 500, fontSize: 13 }}>
          ask reel
        </span>
      </div>

      <div
        style={{
          flex: 1,
          height: 40,
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          borderRadius: 12,
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(255,107,61,0.30)",
          boxShadow: "0 0 24px rgba(255,107,61,0.15) inset",
          position: "relative",
        }}
      >
        <input
          placeholder="describe an edit. e.g. “remove silences and cut to the beat”"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run(val)}
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "var(--ink)",
            fontSize: 14,
          }}
        />
        <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Kbd>⌘</Kbd>
          <Kbd>K</Kbd>
        </span>
      </div>

      <div style={{ display: "flex", gap: 6, position: "relative" }}>
        {SUGGESTED.map((t) => (
          <Chip
            key={t}
            onClick={() => run(t)}
            style={{
              background: "rgba(20,22,26,0.6)",
              backdropFilter: "blur(8px)",
            }}
          >
            {t}
          </Chip>
        ))}
      </div>
      <button
        onClick={() => run(val)}
        className="rl-btn rl-btn--ai"
        style={{ position: "relative" }}
      >
        <Icon name="send" size={12} stroke="#fff" />
        run
      </button>
    </div>
  );
}
