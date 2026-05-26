/* Editor screen — loads the project, opens it in the editor store,
 * autosaves periodically, and renders the full 3-pane editor. */

import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useProjects } from "../lib/store/projects";
import { useEditor } from "../lib/store/editor";
import { EditorTopBar } from "./editor/EditorTopBar";
import { EditorLeftRail } from "./editor/EditorLeftRail";
import { EditorCenter } from "./editor/EditorCenter";
import { EditorRightPanel } from "./editor/EditorRightPanel";
import { EditorDock } from "./editor/EditorTimeline";
import { EditorAIBar } from "./editor/EditorAIBar";
import { AIAgentDrawer } from "./editor/AIAgentDrawer";
import { CaptionStudio } from "./editor/CaptionStudio";
import { ExportModal } from "./editor/ExportModal";
import { ErrorBoundary } from "../lib/ErrorBoundary";

export function Editor() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const getProject = useProjects((s) => s.get);
  const open = useEditor((s) => s.open);
  const close = useEditor((s) => s.close);
  const save = useEditor((s) => s.save);
  const undo = useEditor((s) => s.undo);
  const redo = useEditor((s) => s.redo);
  const toggle = useEditor((s) => s.toggle);
  const setAgent = useEditor((s) => s.setAgentOpen);
  const splitClipAtPlayhead = useEditor((s) => s.splitClipAtPlayhead);
  const removeClip = useEditor((s) => s.removeClip);
  const updateClip = useEditor((s) => s.updateClip);
  const selectedClipId = useEditor((s) => s.selectedClipId);

  useEffect(() => {
    if (!projectId) return;
    const p = getProject(projectId);
    if (!p) {
      navigate("/projects");
      return;
    }
    open(p);
    return () => close();
  }, [projectId, getProject, open, close, navigate]);

  /* autosave loop */
  const dirty = useEditor((s) => s.dirty);
  useEffect(() => {
    if (!dirty) return;
    const t = setTimeout(save, 800);
    return () => clearTimeout(t);
  }, [dirty, save]);

  /* keyboard shortcuts */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === " ") {
        e.preventDefault();
        toggle();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if (
        ((e.metaKey || e.ctrlKey) && e.key === "z" && e.shiftKey) ||
        ((e.metaKey || e.ctrlKey) && e.key === "y")
      ) {
        e.preventDefault();
        redo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setAgent(!useEditor.getState().agentOpen);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      } else if (e.key.toLowerCase() === "s") {
        splitClipAtPlayhead();
      } else if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedClipId
      ) {
        e.preventDefault();
        removeClip(selectedClipId);
      } else if (
        (e.key === "ArrowLeft" || e.key === "ArrowRight") &&
        selectedClipId
      ) {
        // nudge: 1 frame, Shift = 10 frames
        const st = useEditor.getState();
        const doc = st.doc;
        if (!doc) return;
        const clip = doc.clips[selectedClipId];
        if (!clip) return;
        e.preventDefault();
        const frame = 1 / (doc.resolution.fps || 30);
        const mult = e.shiftKey ? 10 : 1;
        const dir = e.key === "ArrowLeft" ? -1 : 1;
        const next = Math.max(0, clip.start + dir * frame * mult);
        updateClip(selectedClipId, { start: next });
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [
    toggle,
    undo,
    redo,
    setAgent,
    save,
    splitClipAtPlayhead,
    removeClip,
    updateClip,
    selectedClipId,
  ]);

  const doc = useEditor((s) => s.doc);
  if (!doc) {
    return (
      <div
        style={{
          flex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "var(--ink-3)",
        }}
      >
        <span className="rl-spinner" /> loading project…
      </div>
    );
  }

  return (
    <div
      style={{
        flex: 1,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        background: "var(--paper)",
      }}
    >
      <ErrorBoundary scope="top bar">
        <EditorTopBar />
      </ErrorBoundary>
      <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
        <ErrorBoundary scope="media rail">
          <EditorLeftRail />
        </ErrorBoundary>
        <ErrorBoundary scope="preview">
          <EditorCenter />
        </ErrorBoundary>
        <ErrorBoundary scope="inspector">
          <EditorRightPanel />
        </ErrorBoundary>
      </div>
      <ErrorBoundary scope="timeline">
        <EditorDock />
      </ErrorBoundary>
      <ErrorBoundary scope="ai bar">
        <EditorAIBar />
      </ErrorBoundary>
      <ErrorBoundary scope="ai agent">
        <AIAgentDrawer />
      </ErrorBoundary>
      <ErrorBoundary scope="caption studio">
        <CaptionStudio />
      </ErrorBoundary>
      <ErrorBoundary scope="export">
        <ExportModal />
      </ErrorBoundary>
    </div>
  );
}
