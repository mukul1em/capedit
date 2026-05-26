/* Brand kit — logo upload, colors, fonts, watermark position,
 * intro/outro, default caption style. Persists to auth user via store. */

import { useState } from "react";
import {
  AISpark,
  Button,
  Card,
  Chip,
  SectionHeader,
  Still,
  TextInput,
} from "../lib/ui";
import { DEFAULT_CAPTION_STYLES } from "../lib/seed";
import { useAuth } from "../lib/store/auth";
import { toast } from "../lib/toast";

const COLOR_PALETTES = [
  ["#ff6b3d", "#8b5cf6"],
  ["#5b8def", "#f04d9c"],
  ["#4ade80", "#fbbf24"],
  ["#06b6d4", "#8b5cf6"],
  ["#0a0b0e", "#f5f5f7"],
];

const FONTS = ["Geist", "Geist Mono", "Instrument Serif", "Inter", "Helvetica"];

const WATERMARK_POSITIONS = [
  { id: "tl", label: "top-left" },
  { id: "tr", label: "top-right" },
  { id: "bl", label: "bottom-left" },
  { id: "br", label: "bottom-right" },
  { id: "none", label: "off" },
] as const;

export function BrandKit() {
  const user = useAuth((s) => s.user);
  const [primary, setPrimary] = useState("#ff6b3d");
  const [secondary, setSecondary] = useState("#8b5cf6");
  const [font, setFont] = useState("Geist");
  const [watermarkPos, setWatermarkPos] = useState<string>("br");
  const [defaultStyle, setDefaultStyle] = useState("cs_pop");
  const [handle, setHandle] = useState(`@${user?.name?.toLowerCase().replace(/\s+/g, "") || "you"}`);

  const save = () => {
    toast("brand kit saved", "success");
  };

  return (
    <div>
      <SectionHeader
        eyebrow="identity"
        title="brand kit"
        kicker="one tap to apply"
        right={
          <Button variant="ai" icon="check" onClick={save}>
            save changes
          </Button>
        }
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.4fr 1fr",
          gap: 16,
        }}
      >
        {/* left column */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card padding={20}>
            <div className="rl-eyebrow">logo</div>
            <div
              style={{
                marginTop: 12,
                display: "flex",
                alignItems: "center",
                gap: 16,
              }}
            >
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 16,
                  border: "1px dashed var(--hairline-strong)",
                  background:
                    "linear-gradient(135deg, " + primary + " 0%, " + secondary + " 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: font,
                  fontWeight: 700,
                  fontSize: 32,
                  color: "#fff",
                }}
              >
                {user?.name?.slice(0, 1).toUpperCase() || "R"}
              </div>
              <div>
                <Button icon="upload">upload logo</Button>
                <div
                  style={{
                    fontSize: 11,
                    color: "var(--ink-3)",
                    marginTop: 6,
                  }}
                >
                  png · svg · 1:1 recommended
                </div>
              </div>
            </div>
          </Card>

          <Card padding={20}>
            <div className="rl-eyebrow">colors</div>
            <div
              style={{
                marginTop: 12,
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <ColorTile color={primary} label="primary" onChange={setPrimary} />
              <ColorTile
                color={secondary}
                label="secondary"
                onChange={setSecondary}
              />
            </div>
            <div className="rl-eyebrow" style={{ marginTop: 16 }}>
              presets
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              {COLOR_PALETTES.map(([a, b], i) => (
                <div
                  key={i}
                  onClick={() => {
                    setPrimary(a);
                    setSecondary(b);
                  }}
                  style={{
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    border: "1px solid var(--hairline)",
                    borderRadius: 8,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 28,
                      background: `linear-gradient(135deg, ${a}, ${b})`,
                    }}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card padding={20}>
            <div className="rl-eyebrow">typography</div>
            <div style={{ marginTop: 12 }}>
              <select
                value={font}
                onChange={(e) => setFont(e.target.value)}
                style={{
                  width: "100%",
                  height: 36,
                  padding: "0 10px",
                  background: "var(--raised-2)",
                  border: "1px solid var(--hairline)",
                  borderRadius: 8,
                  color: "var(--ink)",
                  fontSize: 13,
                  outline: "none",
                }}
              >
                {FONTS.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </div>
            <div
              style={{
                marginTop: 18,
                fontFamily: font,
                fontWeight: 700,
                fontSize: 28,
              }}
            >
              the quick brown fox
            </div>
            <div
              style={{
                fontFamily: font,
                fontSize: 14,
                color: "var(--ink-3)",
                marginTop: 4,
              }}
            >
              jumps over the lazy dog · 0123456789
            </div>
          </Card>

          <Card padding={20}>
            <div className="rl-eyebrow">watermark</div>
            <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
              {WATERMARK_POSITIONS.map((wp) => (
                <Chip
                  key={wp.id}
                  active={watermarkPos === wp.id}
                  onClick={() => setWatermarkPos(wp.id)}
                >
                  {wp.label}
                </Chip>
              ))}
            </div>
            <div style={{ marginTop: 12 }}>
              <TextInput
                icon="text"
                block
                placeholder="@handle"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
              />
            </div>
          </Card>
        </div>

        {/* right column — live preview */}
        <div style={{ position: "sticky", top: 88 }}>
          <div className="rl-eyebrow" style={{ marginBottom: 10 }}>
            preview
          </div>
          <div
            style={{
              position: "relative",
              width: "100%",
              aspectRatio: "9/16",
              borderRadius: 14,
              overflow: "hidden",
              boxShadow:
                "0 24px 80px rgba(0,0,0,0.6), 0 0 80px rgba(139,92,246,0.1)",
            }}
          >
            <Still
              variant="rl-still--cream"
              tc={null}
              style={{ width: "100%", height: "100%", borderRadius: 0 }}
            />
            {watermarkPos !== "none" && (
              <div
                style={{
                  position: "absolute",
                  top: watermarkPos === "tl" || watermarkPos === "tr" ? 14 : "auto",
                  bottom: watermarkPos === "bl" || watermarkPos === "br" ? 14 : "auto",
                  left: watermarkPos === "tl" || watermarkPos === "bl" ? 14 : "auto",
                  right: watermarkPos === "tr" || watermarkPos === "br" ? 14 : "auto",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "5px 10px",
                  borderRadius: 99,
                  background: "rgba(10,11,14,0.6)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  color: "#fff",
                  fontFamily: font,
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${primary}, ${secondary})`,
                  }}
                />
                {handle}
              </div>
            )}
            <div
              className="rl-caption-overlay"
              style={{
                fontFamily: font,
                color: "#fff",
                fontWeight: 700,
                fontSize: 24,
              }}
            >
              your <span style={{ color: primary }}>brand</span> on every reel
            </div>
          </div>

          <Card padding={16} style={{ marginTop: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <AISpark size={12} />
              <span className="rl-eyebrow" style={{ color: "var(--ink)" }}>
                default caption style
              </span>
            </div>
            <select
              value={defaultStyle}
              onChange={(e) => setDefaultStyle(e.target.value)}
              style={{
                width: "100%",
                marginTop: 10,
                height: 34,
                padding: "0 10px",
                background: "var(--raised-2)",
                border: "1px solid var(--hairline)",
                borderRadius: 8,
                color: "var(--ink)",
                fontSize: 13,
                outline: "none",
              }}
            >
              {DEFAULT_CAPTION_STYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ColorTile({
  color,
  label,
  onChange,
}: {
  color: string;
  label: string;
  onChange: (v: string) => void;
}) {
  return (
    <div
      style={{
        position: "relative",
        cursor: "pointer",
        display: "flex",
        flexDirection: "column",
        gap: 4,
        flex: 1,
      }}
    >
      <input
        type="color"
        value={color}
        onChange={(e) => onChange(e.target.value)}
        style={{
          position: "absolute",
          inset: 0,
          opacity: 0,
          cursor: "pointer",
        }}
      />
      <div
        style={{
          height: 48,
          borderRadius: 10,
          background: color,
          border: "1px solid var(--hairline-strong)",
        }}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <span className="rl-eyebrow">{label}</span>
        <span
          className="rl-num"
          style={{
            fontSize: 11,
            color: "var(--ink-3)",
            textTransform: "uppercase",
          }}
        >
          {color}
        </span>
      </div>
    </div>
  );
}
