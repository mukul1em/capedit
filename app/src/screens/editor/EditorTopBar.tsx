/* Editor top bar — project name, aspect toggle, undo/redo, AI agent, export. */

import { useNavigate } from "react-router-dom";
import {
  Chip,
  Icon,
  IconButton,
  Kbd,
  Logo,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import type { AspectRatio } from "../../lib/types";
import { useState } from "react";

const ASPECTS: AspectRatio[] = ["9:16", "1:1", "4:5", "16:9"];

export function EditorTopBar() {
  const navigate = useNavigate();
  const doc = useEditor((s) => s.doc);
  const dirty = useEditor((s) => s.dirty);
  const rename = useEditor((s) => s.rename);
  const setAspect = useEditor((s) => s.setAspect);
  const undo = useEditor((s) => s.undo);
  const redo = useEditor((s) => s.redo);
  const canUndo = useEditor((s) => s.history.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const save = useEditor((s) => s.save);
  const setAgent = useEditor((s) => s.setAgentOpen);
  const agentOpen = useEditor((s) => s.agentOpen);
  const setExport = useEditor((s) => s.setExportOpen);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  if (!doc) return null;

  return (
    <header
      style={{
        height: 56,
        background: "rgba(10,11,14,0.85)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--hairline)",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 14,
        position: "relative",
        zIndex: 5,
        flexShrink: 0,
      }}
    >
      <Logo size={18} />
      <div style={{ width: 1, height: 22, background: "var(--hairline)" }} />
      <IconButton
        icon="chev-l"
        onClick={() => {
          save();
          navigate("/projects");
        }}
      />
      <IconButton icon="undo" disabled={!canUndo} onClick={undo} />
      <IconButton icon="redo" disabled={!canRedo} onClick={redo} />

      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 14px",
            borderRadius: 99,
            background: "var(--raised)",
            border: "1px solid var(--hairline)",
          }}
        >
          {editing ? (
            <input
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => {
                if (draft.trim()) rename(draft.trim());
                setEditing(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (draft.trim()) rename(draft.trim());
                  setEditing(false);
                }
                if (e.key === "Escape") setEditing(false);
              }}
              style={{
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--ink)",
                fontSize: 13,
                fontWeight: 500,
                minWidth: 180,
              }}
            />
          ) : (
            <span
              onDoubleClick={() => {
                setDraft(doc.name);
                setEditing(true);
              }}
              style={{ fontSize: 13, fontWeight: 500, cursor: "text" }}
            >
              {doc.name}
            </span>
          )}
          <Chip variant={dirty ? "warn" : "live"} style={{ height: 18, padding: "0 8px", fontSize: 10 }}>
            {dirty ? "unsaved" : "autosaved"}
          </Chip>
        </div>

        <div
          style={{
            display: "flex",
            gap: 2,
            padding: 2,
            borderRadius: 99,
            border: "1px solid var(--hairline)",
            background: "var(--raised)",
          }}
        >
          {ASPECTS.map((a) => (
            <Chip
              key={a}
              active={doc.aspect === a}
              onClick={() => setAspect(a)}
              style={{ height: 22 }}
            >
              {a}
            </Chip>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={() => setAgent(!agentOpen)}
          className={`rl-btn ${agentOpen ? "rl-btn--ai" : ""}`}
          style={
            !agentOpen
              ? {
                  background: "var(--ai-grad-soft)",
                  border: "1px solid rgba(255,107,61,0.3)",
                }
              : undefined
          }
        >
          <Icon
            name="spark"
            size={14}
            stroke={agentOpen ? "#fff" : "var(--ink)"}
          />
          ai agent
          <Kbd>⌘ J</Kbd>
        </button>
        <button className="rl-btn">
          <Icon name="eye" size={14} stroke="var(--ink-2)" /> preview
        </button>
        <button
          className="rl-btn rl-btn--ink"
          onClick={() => setExport(true)}
        >
          <Icon name="download" size={14} stroke="#0a0b0e" />
          export
        </button>
      </div>
    </header>
  );
}
