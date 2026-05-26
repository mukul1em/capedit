/* Standalone export route — opens the editor with the export modal already
 * visible. Useful for deep linking. */

import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useEditor } from "../lib/store/editor";
import { useProjects } from "../lib/store/projects";
import { Editor } from "./Editor";

export function ExportPage() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const getProject = useProjects((s) => s.get);

  useEffect(() => {
    if (!projectId) return;
    const p = getProject(projectId);
    if (!p) {
      navigate("/projects");
      return;
    }
    // open then trigger export modal
    setTimeout(() => useEditor.getState().setExportOpen(true), 50);
  }, [projectId, navigate, getProject]);

  return <Editor />;
}
