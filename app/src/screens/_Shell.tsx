/* Persistent app shell — left sidebar + top bar around routed content. */

import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useShallow } from "zustand/react/shallow";
import {
  Card,
  Chip,
  Icon,
  IconButton,
  Kbd,
  Logo,
  NavItem,
  TextInput,
  Track,
} from "../lib/ui";
import { useAuth } from "../lib/store/auth";
import { useProjects } from "../lib/store/projects";
import { useCommandPalette } from "./CommandPalette";

export function Shell() {
  const navigate = useNavigate();
  const loc = useLocation();
  const user = useAuth((s) => s.user);
  const projects = useProjects(useShallow((s) => s.list()));
  const { open: openPalette, Palette } = useCommandPalette();

  // global keyboard: ⌘K palette + "g <key>" nav prefix
  useEffect(() => {
    let prefix: number | null = null;
    const onKey = (e: KeyboardEvent) => {
      const t = (e.target as HTMLElement | null)?.tagName;
      if (t === "INPUT" || t === "TEXTAREA") return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openPalette();
        return;
      }
      if (prefix && Date.now() - prefix < 1200) {
        if (e.key === "h") navigate("/home");
        if (e.key === "p") navigate("/projects");
        if (e.key === "t") navigate("/templates");
        if (e.key === "s") navigate("/settings");
        if (e.key === "b") navigate("/brand");
        prefix = null;
        return;
      }
      if (e.key.toLowerCase() === "g") prefix = Date.now();
      if (e.key.toLowerCase() === "n" && !e.metaKey && !e.ctrlKey) {
        navigate("/new");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPalette, navigate]);

  const folders = Array.from(
    new Set(projects.map((p) => p.folder).filter(Boolean))
  ) as string[];

  const matchesPath = (p: string) => loc.pathname === p || loc.pathname.startsWith(p + "/");

  return (
    <div className="rl-canvas" style={{ flex: 1, display: "flex", minHeight: "100vh" }}>
      {/* sidebar */}
      <aside
        style={{
          width: 240,
          padding: "20px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          borderRight: "1px solid var(--hairline)",
          background: "rgba(10,11,14,0.4)",
          flexShrink: 0,
          position: "sticky",
          top: 0,
          height: "100vh",
        }}
      >
        <div
          style={{
            padding: "0 6px 4px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Logo size={20} />
          <IconButton icon="kebab" />
        </div>

        <button
          className="rl-btn rl-btn--ai rl-btn--lg"
          style={{ justifyContent: "center", fontWeight: 500 }}
          onClick={() => navigate("/new")}
        >
          <Icon name="plus" size={14} stroke="#fff" />
          new project
        </button>

        <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 8 }}>
          <NavItem icon="home" active={matchesPath("/home")} label="home" onClick={() => navigate("/home")} />
          <NavItem icon="film" active={matchesPath("/projects")} label="projects" onClick={() => navigate("/projects")} />
          <NavItem icon="grid" active={matchesPath("/templates")} label="templates" onClick={() => navigate("/templates")} />
          <NavItem icon="star" active={matchesPath("/brand")} label="brand kit" onClick={() => navigate("/brand")} />
          <NavItem icon="settings" active={matchesPath("/settings")} label="settings" onClick={() => navigate("/settings")} />
        </div>

        {folders.length > 0 && (
          <>
            <div className="rl-divider" style={{ margin: "4px 6px" }} />
            <div style={{ padding: "0 6px" }}>
              <div className="rl-eyebrow">folders</div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  marginTop: 8,
                }}
              >
                {folders.map((f) => (
                  <NavItem
                    key={f}
                    icon="folder"
                    label={f}
                    active={loc.pathname === `/projects/${encodeURIComponent(f)}`}
                    onClick={() => navigate(`/projects/${encodeURIComponent(f)}`)}
                  />
                ))}
              </div>
            </div>
          </>
        )}

        <div style={{ flex: 1 }} />

        {user && (
          <Card padding={14} style={{ position: "relative", overflow: "hidden" }}>
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: "var(--ai-grad-soft)",
                opacity: 0.6,
              }}
            />
            <div style={{ position: "relative" }}>
              <div className="rl-eyebrow" style={{ color: "var(--ink-2)" }}>
                plan · {user.plan}
              </div>
              <div className="rl-display" style={{ fontSize: 18, marginTop: 4 }}>
                {user.credits.toLocaleString()}{" "}
                <span
                  className="rl-serif"
                  style={{ color: "var(--ink-3)", fontSize: 14 }}
                >
                  credits
                </span>
              </div>
              <Track
                value={user.credits / user.creditsMax}
                ai
                style={{ marginTop: 10 }}
              />
              <div
                className="rl-mono"
                style={{ marginTop: 6, textTransform: "none" }}
              >
                resets in 12 days
              </div>
            </div>
          </Card>
        )}
      </aside>

      {/* main column */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        <header
          style={{
            height: 56,
            background: "rgba(10,11,14,0.85)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid var(--hairline)",
            display: "flex",
            alignItems: "center",
            padding: "0 20px",
            gap: 14,
            position: "sticky",
            top: 0,
            zIndex: 10,
          }}
        >
          <Breadcrumb />
          <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
            <TextInput
              icon="mag"
              placeholder="search projects, transcripts, assets…"
              wrapperStyle={{ width: 420 }}
              onClick={openPalette}
              readOnly
              trailing={
                <span style={{ display: "flex", gap: 4 }}>
                  <Kbd>⌘</Kbd>
                  <Kbd>K</Kbd>
                </span>
              }
            />
          </div>
          {user && (
            <Chip variant="ai" icon="spark">
              {user.credits.toLocaleString()} credits
            </Chip>
          )}
          <IconButton icon="alert" />
          <UserMenu />
        </header>

        <main style={{ flex: 1, padding: "32px 40px", minWidth: 0 }}>
          <Outlet />
        </main>
      </div>

      <Palette />
    </div>
  );
}

function Breadcrumb() {
  const loc = useLocation();
  const map: Record<string, string> = {
    "/home": "home",
    "/projects": "projects",
    "/templates": "templates",
    "/brand": "brand kit",
    "/settings": "settings",
    "/settings/billing": "settings · billing",
  };
  const label = map[loc.pathname] || loc.pathname.replace("/", "");
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <Logo size={18} mark={false} />
      <Icon name="chev-r" size={11} stroke="var(--ink-3)" />
      <span style={{ fontSize: 13, color: "var(--ink)" }}>{label}</span>
    </div>
  );
}

function UserMenu() {
  const user = useAuth((s) => s.user);
  const signOut = useAuth((s) => s.signOut);
  const navigate = useNavigate();
  if (!user) return null;
  return (
    <button
      title={`${user.name} · sign out`}
      onClick={() => {
        if (confirm("sign out?")) {
          signOut();
          navigate("/auth");
        }
      }}
      style={{
        width: 32,
        height: 32,
        borderRadius: 99,
        border: "1px solid var(--hairline-strong)",
        background:
          "linear-gradient(135deg, #d6b384, #8b6135)",
        cursor: "pointer",
        color: "#fff",
        fontWeight: 600,
        fontSize: 13,
      }}
    >
      {user.name.slice(0, 1).toUpperCase()}
    </button>
  );
}
