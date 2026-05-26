/* Templates — gallery of caption/style starts; click to spawn a new
 * project with that style preapplied. */

import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AISpark,
  Button,
  Card,
  Chip,
  SectionHeader,
  Still,
  stillFor,
  TextInput,
} from "../lib/ui";
import { useProjects } from "../lib/store/projects";
import { DEFAULT_CAPTION_STYLES } from "../lib/seed";
import { toast } from "../lib/toast";
import { fmtDuration } from "../lib/util";

const TEMPLATES = [
  {
    id: "tpl-talking",
    name: "talking head + captions",
    eyebrow: "creator",
    body: "perfect for educational shorts",
    duration: 28,
    styleId: "cs_pop",
    accent: "rl-still--cream",
  },
  {
    id: "tpl-podcast",
    name: "podcast clip",
    eyebrow: "podcaster",
    body: "long-form → 60s teaser",
    duration: 60,
    styleId: "cs_clean",
    accent: "rl-still--cool",
  },
  {
    id: "tpl-product",
    name: "product demo",
    eyebrow: "marketer",
    body: "fast cuts to b-roll",
    duration: 30,
    styleId: "cs_box",
    accent: "rl-still--sage",
  },
  {
    id: "tpl-trailer",
    name: "weekend trailer",
    eyebrow: "vlogger",
    body: "cinematic look · iridescent",
    duration: 22,
    styleId: "cs_glow",
    accent: "rl-still--violet",
  },
  {
    id: "tpl-tutorial",
    name: "step-by-step tutorial",
    eyebrow: "creator",
    body: "numbered steps · zoom emphasis",
    duration: 45,
    styleId: "cs_box",
    accent: "rl-still--rose",
  },
  {
    id: "tpl-recap",
    name: "weekly recap",
    eyebrow: "agency",
    body: "3-bullet structure",
    duration: 35,
    styleId: "cs_pop",
    accent: "rl-still--neon",
  },
] as const;

const FILTERS = ["all", "creator", "podcaster", "marketer", "vlogger", "agency"] as const;

export function Templates() {
  const navigate = useNavigate();
  const createBlank = useProjects((s) => s.createBlank);
  const upsert = useProjects((s) => s.upsert);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("all");

  const filtered = useMemo(
    () =>
      TEMPLATES.filter((t) => {
        if (filter !== "all" && t.eyebrow !== filter) return false;
        if (q.trim() && !`${t.name} ${t.body}`.toLowerCase().includes(q.toLowerCase()))
          return false;
        return true;
      }),
    [filter, q]
  );

  const useTemplate = (tpl: typeof TEMPLATES[number]) => {
    const p = createBlank(tpl.name);
    upsert({
      ...p,
      activeCaptionStyleId: tpl.styleId,
      duration: tpl.duration,
      thumbVariant: tpl.accent,
    });
    toast(<>created project from <span className="rl-grad-text">{tpl.name}</span></>, "ai");
    navigate(`/edit/${p.id}`);
  };

  return (
    <div>
      <SectionHeader
        eyebrow="library"
        title="templates"
        kicker="start with a vibe"
        right={
          <TextInput
            icon="mag"
            placeholder="search templates…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            wrapperStyle={{ width: 240 }}
          />
        }
      />

      <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
        {FILTERS.map((f) => (
          <Chip
            key={f}
            active={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </Chip>
        ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: 14,
        }}
      >
        {filtered.map((t, i) => {
          const style = DEFAULT_CAPTION_STYLES.find((s) => s.id === t.styleId)!;
          return (
            <Card
              key={t.id}
              padding={0}
              style={{ overflow: "hidden", cursor: "pointer" }}
              onClick={() => useTemplate(t)}
            >
              <Still
                variant={t.accent || stillFor(i)}
                tc={null}
                style={{ aspectRatio: "9/16", borderRadius: 0 }}
                caption={
                  <span
                    style={{
                      fontFamily: style.font,
                      fontWeight: style.weight,
                      fontSize: style.fontSize * 0.34,
                      color: style.background === "solid" ? "#0a0b0e" : style.color,
                      textTransform: style.uppercase ? "uppercase" : "none",
                      background:
                        style.background === "solid"
                          ? "#fff"
                          : style.background === "soft"
                            ? "rgba(0,0,0,0.5)"
                            : "transparent",
                      padding: style.background !== "none" ? "4px 10px" : 0,
                      borderRadius: 6,
                      display: "inline-block",
                    }}
                  >
                    {t.name.split(" ").slice(0, 2).join(" ")}
                  </span>
                }
              />
              <div style={{ padding: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <AISpark size={10} />
                  <span className="rl-eyebrow" style={{ color: "var(--ink-2)" }}>
                    {t.eyebrow}
                  </span>
                </div>
                <div style={{ fontSize: 14, fontWeight: 500, marginTop: 6 }}>
                  {t.name}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: "var(--ink-3)",
                    marginTop: 4,
                  }}
                >
                  {t.body} · {fmtDuration(t.duration)}
                </div>
                <Button
                  variant="ai"
                  size="sm"
                  block
                  icon="bolt"
                  style={{ marginTop: 12 }}
                >
                  use template
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
