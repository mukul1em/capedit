/* Caption Style Studio — live preview + property grid.
 * Loads the active style, applies edits live, saves as preset on demand. */

import { useEffect, useMemo, useState } from "react";
import {
  AISpark,
  Button,
  Card,
  Chip,
  Icon,
  IconButton,
  Modal,
  Still,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import type { CaptionStylePreset } from "../../lib/types";
import { CaptionRenderer } from "./CaptionRenderer";
import { uid } from "../../lib/util";
import { toast } from "../../lib/toast";

const FONTS = [
  "Geist",
  "Geist Mono",
  "Instrument Serif",
  "Inter",
  "Helvetica",
  "Impact",
];

const POSITIONS = ["bottom", "middle", "top"] as const;
const ANIMS = ["none", "pop", "fade", "slide"] as const;
const BGS = ["none", "soft", "solid"] as const;

const COLOR_SWATCHES = [
  "#ffffff",
  "#0a0b0e",
  "#ff6b3d",
  "#ff8a62",
  "#f04d9c",
  "#8b5cf6",
  "#5b8def",
  "#4ade80",
  "#fbbf24",
];

export function CaptionStudio() {
  const open = useEditor((s) => s.captionStudioOpen);
  const setOpen = useEditor((s) => s.setCaptionStudioOpen);
  const doc = useEditor((s) => s.doc);
  const upsertStyle = useEditor((s) => s.upsertCaptionStyle);
  const setActive = useEditor((s) => s.setActiveCaptionStyle);

  const baseStyle: CaptionStylePreset | undefined = useMemo(() => {
    if (!doc) return undefined;
    return (
      doc.captionStyles.find((s) => s.id === doc.activeCaptionStyleId) ||
      doc.captionStyles[0]
    );
  }, [doc]);

  const [draft, setDraft] = useState<CaptionStylePreset | null>(null);

  useEffect(() => {
    if (open && baseStyle) {
      setDraft(structuredClone(baseStyle));
    }
  }, [open, baseStyle]);

  const apply = () => {
    if (!draft) return;
    upsertStyle(draft);
    setActive(draft.id);
    toast(<>caption style updated · <span className="rl-grad-text">{draft.name}</span></>, "ai");
    setOpen(false);
  };

  const saveAsNew = () => {
    if (!draft) return;
    const next: CaptionStylePreset = {
      ...draft,
      id: uid("cs"),
      name: prompt("preset name", `${draft.name} (copy)`) || `${draft.name} (copy)`,
    };
    upsertStyle(next);
    setActive(next.id);
    toast("new preset saved", "success");
    setOpen(false);
  };

  if (!doc || !draft) {
    return open ? (
      <Modal open={open} onClose={() => setOpen(false)}>
        <div style={{ padding: 24 }}>loading…</div>
      </Modal>
    ) : null;
  }

  // Preview doc with the current draft applied, so the renderer reflects edits live
  const previewDoc = {
    ...doc,
    captionStyles: [
      draft,
      ...doc.captionStyles.filter((s) => s.id !== draft.id),
    ],
    activeCaptionStyleId: draft.id,
  };

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      width={1080}
      height={700}
    >
      <header
        style={{
          padding: "14px 18px",
          borderBottom: "1px solid var(--hairline)",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <AISpark size={14} />
        <div className="rl-h2" style={{ fontSize: 18 }}>
          caption style studio
        </div>
        <Chip variant="ai" style={{ marginLeft: 8 }}>
          {draft.name}
        </Chip>
        <div style={{ flex: 1 }} />
        <Button variant="ghost" onClick={() => setOpen(false)}>
          cancel
        </Button>
        <Button onClick={saveAsNew}>save as new preset</Button>
        <Button variant="ai" onClick={apply} icon="check">
          apply
        </Button>
        <IconButton icon="x" onClick={() => setOpen(false)} />
      </header>

      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* preview */}
        <div
          style={{
            flex: 1,
            background: "var(--sunken)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            overflow: "hidden",
            padding: 32,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(500px 400px at 50% 50%, rgba(139,92,246,0.08), transparent 60%)",
            }}
          />
          <PreviewFrame doc={previewDoc} />
          <CaptionTimeBar />
        </div>

        {/* property grid */}
        <div
          className="rl-scroll rl-scroll-thin"
          style={{
            width: 380,
            background: "var(--raised)",
            borderLeft: "1px solid var(--hairline)",
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 20,
            overflow: "auto",
          }}
        >
          <Section title="font">
            <Row
              left={
                <select
                  value={draft.font}
                  onChange={(e) =>
                    setDraft({ ...draft, font: e.target.value })
                  }
                  style={selectStyle}
                >
                  {FONTS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              }
              right={
                <select
                  value={draft.weight}
                  onChange={(e) =>
                    setDraft({ ...draft, weight: parseInt(e.target.value) })
                  }
                  style={selectStyle}
                >
                  {[300, 400, 500, 600, 700, 800].map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              }
            />
            <Slider
              label="size"
              value={draft.fontSize}
              min={16}
              max={120}
              step={1}
              unit="px"
              onChange={(v) => setDraft({ ...draft, fontSize: v })}
            />
            <ToggleRow
              label="uppercase"
              value={draft.uppercase}
              onChange={(v) => setDraft({ ...draft, uppercase: v })}
            />
          </Section>

          <Section title="colors">
            <ColorPicker
              label="fill"
              value={draft.color}
              onChange={(v) => setDraft({ ...draft, color: v })}
            />
            <ColorPicker
              label="word highlight"
              value={draft.highlightColor}
              onChange={(v) => setDraft({ ...draft, highlightColor: v })}
            />
            <ColorPicker
              label="stroke"
              value={draft.strokeColor}
              onChange={(v) => setDraft({ ...draft, strokeColor: v })}
            />
            <Slider
              label="stroke width"
              value={draft.stroke}
              min={0}
              max={8}
              step={0.5}
              unit="px"
              onChange={(v) => setDraft({ ...draft, stroke: v })}
            />
            <ToggleRow
              label="shadow"
              value={draft.shadow}
              onChange={(v) => setDraft({ ...draft, shadow: v })}
            />
          </Section>

          <Section title="background">
            <SegRow
              value={draft.background}
              options={BGS}
              onChange={(v) =>
                setDraft({ ...draft, background: v as typeof draft.background })
              }
            />
          </Section>

          <Section title="placement">
            <SegRow
              value={draft.position}
              options={POSITIONS}
              onChange={(v) =>
                setDraft({ ...draft, position: v as typeof draft.position })
              }
            />
          </Section>

          <Section title="animation">
            <SegRow
              value={draft.animation}
              options={ANIMS}
              onChange={(v) =>
                setDraft({ ...draft, animation: v as typeof draft.animation })
              }
            />
            <Slider
              label="emoji frequency"
              value={draft.emojiFrequency}
              min={0}
              max={1}
              step={0.05}
              unit="×"
              onChange={(v) => setDraft({ ...draft, emojiFrequency: v })}
            />
          </Section>

          <Card padding={14}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <AISpark size={12} />
              <span className="rl-eyebrow" style={{ color: "var(--ink)" }}>
                ai · suggest a name
              </span>
            </div>
            <input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              style={{
                marginTop: 10,
                width: "100%",
                height: 34,
                padding: "0 10px",
                background: "var(--raised-2)",
                border: "1px solid var(--hairline)",
                borderRadius: 8,
                color: "var(--ink)",
                fontSize: 13,
                outline: "none",
              }}
            />
          </Card>
        </div>
      </div>
    </Modal>
  );
}

function PreviewFrame({ doc }: { doc: Parameters<typeof CaptionRenderer>[0]["doc"] }) {
  const [t, setT] = useState(0.6);
  // animate t cycling 0→1 over 3s to see word highlight
  useEffect(() => {
    let raf: number;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setT((prev) => {
        const n = prev + dt / 3;
        return n > 1 ? 0 : n;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  const time = t * (doc.words.length > 0 ? doc.words[doc.words.length - 1].end : 4);
  return (
    <div
      style={{
        position: "relative",
        width: 320,
        height: 568,
        borderRadius: 14,
        overflow: "hidden",
        boxShadow:
          "0 24px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.06), 0 0 80px rgba(139,92,246,0.08)",
      }}
    >
      <Still
        variant="rl-still--cream"
        tc={null}
        style={{ width: "100%", height: "100%", borderRadius: 0 }}
      />
      <CaptionRenderer doc={doc} time={time} scale={320 / 1080} />
    </div>
  );
}

function CaptionTimeBar() {
  return (
    <div
      className="rl-glass"
      style={{
        position: "absolute",
        bottom: 18,
        left: "50%",
        transform: "translateX(-50%)",
        padding: "8px 14px",
        borderRadius: 99,
        fontSize: 11,
        color: "var(--ink-3)",
        fontFamily: "var(--font-mono)",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <Icon name="play" size={10} stroke="var(--ink-2)" />
      live preview · auto-cycling
    </div>
  );
}

const selectStyle: React.CSSProperties = {
  height: 32,
  flex: 1,
  padding: "0 8px",
  background: "var(--raised-2)",
  border: "1px solid var(--hairline)",
  borderRadius: 8,
  color: "var(--ink)",
  fontSize: 13,
  outline: "none",
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="rl-eyebrow">{title}</div>
      <div
        style={{
          marginTop: 10,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {children}
      </div>
    </div>
  );
}

function Row({
  left,
  right,
}: {
  left: React.ReactNode;
  right: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", gap: 6 }}>
      {left}
      {right}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "baseline",
        }}
      >
        <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{label}</span>
        <span className="rl-num" style={{ fontSize: 12, color: "var(--ink)" }}>
          {step < 1 ? value.toFixed(2) : value.toFixed(0)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        style={{ width: "100%", marginTop: 6, accentColor: "var(--accent)" }}
      />
    </div>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div
      onClick={() => onChange(!value)}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        cursor: "pointer",
        padding: "6px 0",
      }}
    >
      <span style={{ fontSize: 13, color: "var(--ink-2)" }}>{label}</span>
      <div
        style={{
          width: 36,
          height: 20,
          borderRadius: 99,
          background: value ? "var(--accent)" : "var(--raised-2)",
          border: "1px solid var(--hairline-strong)",
          position: "relative",
          transition: "background 0.15s",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 2,
            left: value ? 18 : 2,
            width: 14,
            height: 14,
            borderRadius: 99,
            background: "#fff",
            transition: "left 0.15s",
          }}
        />
      </div>
    </div>
  );
}

function SegRow<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
}) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${options.length}, 1fr)`,
        gap: 4,
        padding: 2,
        background: "var(--raised-2)",
        border: "1px solid var(--hairline)",
        borderRadius: 8,
      }}
    >
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`rl-btn rl-btn--sm ${value === o ? "rl-btn--ink" : "rl-btn--ghost"}`}
          style={{ height: 26, justifyContent: "center" }}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function ColorPicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 6,
        }}
      >
        <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{label}</span>
        <span
          className="rl-num"
          style={{
            fontSize: 11,
            color: "var(--ink-3)",
            textTransform: "uppercase",
          }}
        >
          {value}
        </span>
      </div>
      <div style={{ display: "flex", gap: 4, alignItems: "center" }}>
        {COLOR_SWATCHES.map((c) => (
          <div
            key={c}
            onClick={() => onChange(c)}
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              background: c,
              cursor: "pointer",
              border:
                c.toLowerCase() === value.toLowerCase()
                  ? "2px solid var(--ink)"
                  : "1px solid var(--hairline-strong)",
            }}
          />
        ))}
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: 22,
            height: 22,
            border: "1px solid var(--hairline-strong)",
            borderRadius: 6,
            background: "transparent",
            padding: 0,
            cursor: "pointer",
          }}
        />
      </div>
    </div>
  );
}
