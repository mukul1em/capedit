/* Public share page — embedded preview + social handoff + copy link. */

import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import {
  Button,
  Card,
  Chip,
  DataBadge,
  Icon,
  IconButton,
  Logo,
  Still,
  TextInput,
} from "../lib/ui";
import { useProjects } from "../lib/store/projects";
import { fmtDuration, fmtTimecode } from "../lib/util";
import { CaptionRenderer } from "./editor/CaptionRenderer";
import { toast } from "../lib/toast";

export function Share() {
  const { shareId } = useParams<{ shareId: string }>();
  const projects = useProjects(useShallow((s) => s.list()));
  // pick the most recently-edited project that's at least "ready"
  const proj = projects.find((p) => p.status === "ready" || p.status === "published") || projects[0];
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(true);
  const rafRef = useRef<number | null>(null);

  /* loop playback for the preview */
  useEffect(() => {
    if (!proj || !playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => {
        const next = prev + dt;
        return next > proj.duration ? 0 : next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing, proj]);

  if (!proj) {
    return (
      <div
        className="rl-canvas"
        style={{
          flex: 1,
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: 40,
        }}
      >
        <div className="rl-eyebrow">not found</div>
        <div className="rl-h1" style={{ fontSize: 36, marginTop: 8 }}>
          this reel doesn't exist
        </div>
        <Link to="/" style={{ marginTop: 20 }}>
          <Button variant="ai">go home</Button>
        </Link>
      </div>
    );
  }

  const aspect =
    proj.aspect === "9:16"
      ? 9 / 16
      : proj.aspect === "1:1"
        ? 1
        : proj.aspect === "4:5"
          ? 4 / 5
          : 16 / 9;

  return (
    <div
      className="rl-canvas"
      style={{
        flex: 1,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        <Logo size={20} />
        <div style={{ flex: 1 }} />
        <Link to="/">
          <Button variant="ghost">make your own reel</Button>
        </Link>
        <Link to="/auth">
          <Button variant="ai">start free</Button>
        </Link>
      </header>

      <main
        style={{
          flex: 1,
          maxWidth: 1100,
          width: "100%",
          margin: "0 auto",
          padding: "48px 32px",
          display: "grid",
          gridTemplateColumns: "1fr 320px",
          gap: 32,
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            background: "var(--sunken)",
            borderRadius: 18,
            padding: 32,
            position: "relative",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            border: "1px solid var(--hairline)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(500px 400px at 50% 50%, rgba(139,92,246,0.1), transparent 60%)",
            }}
          />
          <div
            style={{
              position: "relative",
              width: 560 * aspect,
              height: 560,
              borderRadius: 14,
              overflow: "hidden",
              boxShadow: "0 30px 80px rgba(0,0,0,0.6), var(--ai-glow-md)",
              cursor: "pointer",
            }}
            onClick={() => setPlaying((p) => !p)}
          >
            <Still
              variant={proj.thumbVariant}
              tc={null}
              style={{ width: "100%", height: "100%", borderRadius: 0 }}
            />
            <CaptionRenderer doc={proj} time={t} scale={(560 * aspect) / 1080} />
            {!playing && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "rgba(0,0,0,0.35)",
                }}
              >
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 99,
                    background: "rgba(255,255,255,0.95)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 0 24px rgba(0,0,0,0.4)",
                  }}
                >
                  <Icon name="play" size={26} stroke="#0a0b0e" />
                </div>
              </div>
            )}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                padding: 12,
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.6), transparent)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                color: "#fff",
                fontFamily: "var(--font-mono)",
                fontSize: 11,
              }}
            >
              <Icon
                name={playing ? "pause" : "play"}
                size={12}
                stroke="#fff"
              />
              {fmtTimecode(t)} / {fmtTimecode(proj.duration)}
            </div>
          </div>
        </div>

        <aside style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <div className="rl-eyebrow">shared reel</div>
            <div className="rl-h2" style={{ fontSize: 24, marginTop: 6 }}>
              {proj.name}
            </div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <DataBadge value={fmtDuration(proj.duration)} label="duration" />
            <DataBadge value={proj.aspect} label="aspect" />
          </div>

          <Card padding={14}>
            <div className="rl-eyebrow">link</div>
            <TextInput
              icon="link"
              block
              readOnly
              value={`${location.origin}/share/${shareId}`}
              wrapperStyle={{ marginTop: 8 }}
              trailing={
                <IconButton
                  icon="copy"
                  onClick={() => {
                    navigator.clipboard?.writeText(
                      `${location.origin}/share/${shareId}`
                    );
                    toast("link copied", "success");
                  }}
                />
              }
            />
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
              <Chip variant="live">public</Chip>
              <Chip>no password</Chip>
            </div>
          </Card>

          <Card padding={14}>
            <div className="rl-eyebrow">post to</div>
            <div
              style={{
                marginTop: 10,
                display: "flex",
                flexDirection: "column",
                gap: 6,
              }}
            >
              <Button icon="phone" block>
                tiktok
              </Button>
              <Button icon="image" block>
                instagram reels
              </Button>
              <Button icon="film" block>
                youtube shorts
              </Button>
              <Button icon="share" block>
                x / twitter
              </Button>
            </div>
          </Card>

          <Card padding={14}>
            <div className="rl-eyebrow">embed</div>
            <pre
              style={{
                marginTop: 8,
                padding: 10,
                background: "var(--sunken)",
                borderRadius: 8,
                border: "1px solid var(--hairline)",
                fontSize: 10.5,
                color: "var(--ink-3)",
                fontFamily: "var(--font-mono)",
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
              }}
            >
              {`<iframe src="${location.origin}/share/${shareId}" width="320" height="568" frameborder="0" allow="autoplay" />`}
            </pre>
          </Card>
        </aside>
      </main>

      <footer
        style={{
          padding: "24px 32px",
          maxWidth: 1100,
          width: "100%",
          margin: "0 auto",
          borderTop: "1px solid var(--hairline)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 12,
          color: "var(--ink-3)",
        }}
      >
        made with{" "}
        <span style={{ color: "var(--ink)" }} className="rl-grad-link">
          reel · studio
        </span>
        <div style={{ flex: 1 }} />
        <Link to="/" className="rl-link">
          start free
        </Link>
      </footer>
    </div>
  );
}
