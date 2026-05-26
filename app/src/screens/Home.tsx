/* Home / dashboard — hero composer + quick actions + recent projects. */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import {
  AISpark,
  AiBorder,
  Button,
  Card,
  Chip,
  DataBadge,
  Icon,
  Still,
} from "../lib/ui";
import { useAuth } from "../lib/store/auth";
import { useProjects } from "../lib/store/projects";
import { fmtDuration, fmtRelative } from "../lib/util";
import { toast } from "../lib/toast";

const SUGGESTIONS = [
  "make a 30-sec teaser from a 10-min video",
  "add captions in iridescent style",
  "remove silences and ums",
  "find b-roll of city skyline",
] as const;

export function Home() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const projects = useProjects(useShallow((s) => s.list()));
  const createBlank = useProjects((s) => s.createBlank);
  const [mode, setMode] = useState<"upload" | "link" | "prompt">("upload");
  const [val, setVal] = useState("");

  const submit = () => {
    if (mode === "prompt" && val.trim().length === 0) {
      toast("describe your reel first", "warn");
      return;
    }
    const p = createBlank(
      mode === "prompt"
        ? val.slice(0, 40).trim() || "untitled"
        : "untitled project"
    );
    navigate(`/edit/${p.id}`);
  };

  const recent = projects.slice(0, 6);
  const totalReels = projects.length;
  const totalMinutes = projects.reduce((s, p) => s + p.duration / 60, 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 40 }}>
      {/* hero */}
      <section>
        <div className="rl-eyebrow">welcome back</div>
        <h1
          className="rl-h1"
          style={{ fontSize: 56, marginTop: 8, lineHeight: 1 }}
        >
          good morning, {user?.name.split(" ")[0]}.
          <br />
          <span className="rl-serif" style={{ color: "var(--ink-3)" }}>
            what are we making?
          </span>
        </h1>

        <div style={{ marginTop: 28, maxWidth: 760 }}>
          <AiBorder>
            <div
              style={{
                background: "var(--raised)",
                borderRadius: 12,
                padding: 18,
              }}
            >
              <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                <Chip
                  active={mode === "upload"}
                  onClick={() => setMode("upload")}
                  icon="upload"
                >
                  upload
                </Chip>
                <Chip
                  active={mode === "link"}
                  onClick={() => setMode("link")}
                  icon="link"
                >
                  link
                </Chip>
                <Chip
                  active={mode === "prompt"}
                  onClick={() => setMode("prompt")}
                  variant={mode === "prompt" ? "ai" : "default"}
                  icon="spark"
                >
                  prompt
                </Chip>
                <div style={{ flex: 1 }} />
                <Chip variant="live">credits {user?.credits}</Chip>
              </div>

              {mode === "upload" && (
                <div
                  onClick={() => navigate("/new")}
                  style={{
                    minHeight: 100,
                    padding: "24px",
                    border: "1.5px dashed var(--hairline-strong)",
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.02)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    color: "var(--ink-2)",
                  }}
                >
                  <Icon name="upload" size={20} stroke="var(--ink-2)" />
                  <div style={{ fontSize: 14 }}>
                    drop a clip — or click to browse
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "var(--ink-4)",
                    }}
                  >
                    mp4 · mov · webm · up to 2GB
                  </div>
                </div>
              )}
              {mode === "link" && (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                  }}
                >
                  <input
                    placeholder="paste a youtube / drive / dropbox URL…"
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    style={{
                      flex: 1,
                      height: 44,
                      padding: "0 14px",
                      background: "transparent",
                      border: "1px solid var(--hairline)",
                      borderRadius: 10,
                      color: "var(--ink)",
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                  <Button variant="ai" size="lg" onClick={submit}>
                    import
                  </Button>
                </div>
              )}
              {mode === "prompt" && (
                <div>
                  <textarea
                    placeholder="describe the reel you want — “a 30s teaser for a bakery, warm tone, fast cuts”"
                    value={val}
                    onChange={(e) => setVal(e.target.value)}
                    rows={3}
                    style={{
                      width: "100%",
                      padding: 14,
                      background: "transparent",
                      border: "1px solid var(--hairline)",
                      borderRadius: 10,
                      color: "var(--ink)",
                      fontSize: 14,
                      resize: "none",
                      outline: "none",
                      fontFamily: "inherit",
                    }}
                  />
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      marginTop: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <span className="rl-eyebrow">try</span>
                    {SUGGESTIONS.map((s) => (
                      <Chip key={s} onClick={() => setVal(s)}>
                        {s}
                      </Chip>
                    ))}
                    <div style={{ flex: 1 }} />
                    <Button variant="ai" icon="spark" onClick={submit}>
                      generate reel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </AiBorder>
        </div>
      </section>

      {/* quick actions */}
      <section>
        <div className="rl-eyebrow">quick actions</div>
        <div
          style={{
            marginTop: 12,
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 14,
          }}
        >
          {QUICK_ACTIONS.map((qa) => (
            <Card
              key={qa.id}
              padding={18}
              onClick={() => navigate(qa.to)}
              style={{ cursor: "pointer" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 9,
                    background: "var(--ai-grad-soft)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid var(--hairline)",
                  }}
                >
                  <Icon name={qa.icon} size={14} stroke="var(--ink)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>{qa.title}</div>
                  <div
                    style={{
                      fontSize: 12,
                      color: "var(--ink-3)",
                      marginTop: 2,
                    }}
                  >
                    {qa.body}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* recent */}
      <section>
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <div>
            <div className="rl-eyebrow">recent projects</div>
            <h2 className="rl-h2" style={{ fontSize: 26, marginTop: 6 }}>
              jump back in
            </h2>
          </div>
          <Button variant="ghost" onClick={() => navigate("/projects")}>
            see all <Icon name="chev-r" size={12} stroke="var(--ink-2)" />
          </Button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 14,
          }}
        >
          {recent.map((p) => (
            <Card
              key={p.id}
              padding={0}
              style={{ overflow: "hidden", cursor: "pointer" }}
              onClick={() => navigate(`/edit/${p.id}`)}
            >
              <Still
                variant={p.thumbVariant}
                style={{ aspectRatio: "16/10", borderRadius: 0 }}
                tc={fmtDuration(p.duration)}
                badge={
                  p.status === "rendering"
                    ? "rendering"
                    : p.status === "published"
                      ? "live"
                      : null
                }
              />
              <div style={{ padding: 14 }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {p.name}
                  </span>
                  {p.status === "rendering" && (
                    <Chip variant="live">rendering</Chip>
                  )}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--ink-3)",
                    marginTop: 4,
                    display: "flex",
                    gap: 8,
                  }}
                >
                  <span>{p.aspect}</span>
                  <span>·</span>
                  <span>{fmtRelative(p.updatedAt)}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* stats strip */}
      <section
        style={{ display: "flex", gap: 12, alignItems: "stretch" }}
      >
        <DataBadge value={totalReels} label="reels" />
        <DataBadge
          value={totalMinutes.toFixed(1) + "m"}
          label="output edited"
        />
        <DataBadge value={user?.credits || 0} label="credits left" accent />
        <Card padding={14} style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <AISpark size={14} />
            <div className="rl-eyebrow" style={{ color: "var(--ink)" }}>
              reel suggests
            </div>
          </div>
          <div style={{ fontSize: 14, marginTop: 8 }}>
            you haven't touched{" "}
            <span className="rl-grad-text" style={{ fontWeight: 500 }}>
              kitchen experiment
            </span>{" "}
            in 4 hours — generate a hook before exporting?
          </div>
          <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
            <Button
              size="sm"
              variant="ai"
              onClick={() => {
                const proj = projects.find((p) =>
                  p.name.includes("kitchen")
                );
                if (proj) navigate(`/edit/${proj.id}`);
              }}
            >
              open & try
            </Button>
            <Button size="sm" variant="ghost">
              dismiss
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}

const QUICK_ACTIONS = [
  {
    id: "captions",
    title: "auto-caption",
    body: "drop a clip → captioned reel",
    icon: "caption" as const,
    to: "/new",
  },
  {
    id: "repurpose",
    title: "long → shorts",
    body: "podcast or talk into clips",
    icon: "cut" as const,
    to: "/new",
  },
  {
    id: "broll",
    title: "ai b-roll",
    body: "match your script with stock",
    icon: "image" as const,
    to: "/new",
  },
  {
    id: "voice",
    title: "ai voiceover",
    body: "text → studio-quality voice",
    icon: "mic" as const,
    to: "/new",
  },
];
