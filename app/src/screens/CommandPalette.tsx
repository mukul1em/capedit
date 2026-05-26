/* Command palette — global ⌘K search/launcher with keyboard navigation. */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import { Icon, Kbd, Modal } from "../lib/ui";
import { useProjects } from "../lib/store/projects";

interface Command {
  id: string;
  label: string;
  icon: Parameters<typeof Icon>[0]["name"];
  hint?: string;
  group: "navigate" | "action" | "project";
  run: () => void;
}

export function useCommandPalette() {
  const [open, setOpen] = useState(false);

  const Palette = useCallback(
    function PaletteComponent() {
      const navigate = useNavigate();
      const projects = useProjects(useShallow((s) => s.list()));
      const [q, setQ] = useState("");
      const [cursor, setCursor] = useState(0);
      const itemsRef = useRef<HTMLDivElement>(null);

      const commands: Command[] = useMemo(
        () => [
          {
            id: "nav-home",
            label: "go to home",
            icon: "home",
            hint: "G H",
            group: "navigate",
            run: () => navigate("/home"),
          },
          {
            id: "nav-projects",
            label: "go to projects",
            icon: "film",
            hint: "G P",
            group: "navigate",
            run: () => navigate("/projects"),
          },
          {
            id: "nav-templates",
            label: "go to templates",
            icon: "grid",
            group: "navigate",
            run: () => navigate("/templates"),
          },
          {
            id: "nav-brand",
            label: "go to brand kit",
            icon: "star",
            group: "navigate",
            run: () => navigate("/brand"),
          },
          {
            id: "nav-settings",
            label: "go to settings",
            icon: "settings",
            group: "navigate",
            run: () => navigate("/settings"),
          },
          {
            id: "action-new",
            label: "new project",
            icon: "plus",
            hint: "N",
            group: "action",
            run: () => navigate("/new"),
          },
          ...projects.slice(0, 8).map((p) => ({
            id: `p-${p.id}`,
            label: `open “${p.name}”`,
            icon: "film" as const,
            group: "project" as const,
            run: () => navigate(`/edit/${p.id}`),
          })),
        ],
        [navigate, projects]
      );

      const filtered = useMemo(() => {
        const s = q.trim().toLowerCase();
        if (!s) return commands;
        return commands.filter((c) =>
          c.label.toLowerCase().includes(s)
        );
      }, [commands, q]);

      useEffect(() => {
        setCursor(0);
      }, [q]);

      useEffect(() => {
        const el = itemsRef.current?.querySelector(
          `[data-row="${cursor}"]`
        ) as HTMLElement | null;
        el?.scrollIntoView({ block: "nearest" });
      }, [cursor]);

      const runCmd = (c: Command) => {
        setOpen(false);
        setQ("");
        setCursor(0);
        c.run();
      };

      return (
        <Modal open={open} onClose={() => setOpen(false)} width={560}>
          <div
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid var(--hairline)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <Icon name="mag" size={14} stroke="var(--ink-3)" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="type a command, project, or asset…"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "var(--ink)",
                fontSize: 15,
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && filtered[cursor]) runCmd(filtered[cursor]);
                if (e.key === "Escape") setOpen(false);
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCursor((c) =>
                    Math.min(filtered.length - 1, c + 1)
                  );
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor((c) => Math.max(0, c - 1));
                }
              }}
            />
            <Kbd>esc</Kbd>
          </div>
          <div
            ref={itemsRef}
            className="rl-scroll rl-scroll-thin"
            style={{ maxHeight: 380, padding: 6 }}
          >
            {filtered.length === 0 && (
              <div
                style={{
                  padding: "40px 0",
                  textAlign: "center",
                  color: "var(--ink-3)",
                  fontSize: 13,
                }}
              >
                no matches
              </div>
            )}
            {filtered.map((c, i) => (
              <div
                key={c.id}
                data-row={i}
                className={`rl-nav ${i === cursor ? "rl-nav--active" : ""}`}
                style={{ padding: "10px 12px", borderRadius: 8 }}
                onMouseEnter={() => setCursor(i)}
                onClick={() => runCmd(c)}
              >
                <Icon name={c.icon} size={14} stroke="var(--ink-2)" />
                <span style={{ flex: 1, fontSize: 13 }}>{c.label}</span>
                {c.hint && (
                  <span className="rl-mono" style={{ textTransform: "none" }}>
                    {c.hint}
                  </span>
                )}
              </div>
            ))}
          </div>
          <div
            style={{
              padding: "10px 16px",
              borderTop: "1px solid var(--hairline)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontSize: 11,
              color: "var(--ink-3)",
            }}
          >
            <span>
              <Kbd>↵</Kbd> open
            </span>
            <span>
              <Kbd>↑</Kbd> <Kbd>↓</Kbd> navigate
            </span>
            <span style={{ marginLeft: "auto" }}>reel · studio</span>
          </div>
        </Modal>
      );
    },
    [open]
  );

  return { open: () => setOpen(true), close: () => setOpen(false), Palette };
}
