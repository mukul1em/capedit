/* Right inspector — context-sensitive based on selection. */

import { useMemo } from "react";
import {
  AISpark,
  AiCard,
  Button,
  Chip,
  DataBadge,
  Icon,
  Still,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import { fmtTimecode } from "../../lib/util";

const FILTER_PRESETS = [
  { t: "none", v: "rl-still--coal" as const },
  { t: "warm", v: "rl-still--cream" as const },
  { t: "moody", v: "rl-still--rose" as const },
  { t: "film", v: "rl-still--sage" as const },
  { t: "cool", v: "rl-still--cool" as const },
  { t: "mono", v: "rl-still--coal" as const },
];

export function EditorRightPanel() {
  const doc = useEditor((s) => s.doc);
  const selId = useEditor((s) => s.selectedClipId);
  const updateClip = useEditor((s) => s.updateClip);
  const setClipFilter = useEditor((s) => s.setClipFilter);
  const removeFillers = useEditor((s) => s.removeFillers);

  const sel = useMemo(() => {
    if (!doc || !selId) return null;
    return doc.clips[selId] || null;
  }, [doc, selId]);

  if (!doc) return null;

  return (
    <aside
      style={{
        width: 320,
        borderLeft: "1px solid var(--hairline)",
        background: "rgba(10,11,14,0.4)",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          padding: 16,
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        {!sel && (
          <>
            <div className="rl-eyebrow">project</div>
            <div className="rl-h2" style={{ fontSize: 20, marginTop: 6 }}>
              {doc.name}
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
              <DataBadge value={fmtTimecode(doc.duration)} label="duration" />
              <DataBadge value={doc.aspect} label="aspect" />
              <DataBadge value={doc.assets.length} label="assets" />
            </div>
          </>
        )}
        {sel && (
          <>
            <div className="rl-eyebrow">
              selected · {sel.kind}{" "}
              {sel.kind === "caption" ? "caption" : "clip"}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 8,
                marginTop: 6,
              }}
            >
              <div className="rl-h2" style={{ fontSize: 22 }}>
                {sel.kind === "caption"
                  ? (sel.text || "").slice(0, 20) || "caption"
                  : sel.kind === "video"
                    ? doc.assets.find((a) => a.id === (sel as { assetId: string }).assetId)?.name || "clip"
                    : sel.kind}
              </div>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
              <DataBadge value={fmtTimecode(sel.duration)} label="dur" />
              <DataBadge value={fmtTimecode(sel.start)} label="in" />
              <DataBadge value={fmtTimecode(sel.start + sel.duration)} label="out" />
            </div>
          </>
        )}
      </div>

      <div
        className="rl-scroll rl-scroll-thin"
        style={{
          padding: 16,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          flex: 1,
          overflow: "auto",
        }}
      >
        {/* Speed */}
        {sel && sel.kind === "video" && (
          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
              }}
            >
              <div className="rl-eyebrow">speed</div>
              <div className="rl-num" style={{ fontSize: 14 }}>
                {sel.speed.toFixed(2)}×
              </div>
            </div>
            <input
              type="range"
              min={0.25}
              max={4}
              step={0.05}
              value={sel.speed}
              onChange={(e) =>
                updateClip(sel.id, { speed: parseFloat(e.target.value) })
              }
              style={{ width: "100%", marginTop: 8, accentColor: "var(--accent)" }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 6,
              }}
            >
              <span className="rl-mono" style={{ textTransform: "none" }}>
                0.25×
              </span>
              <span className="rl-mono" style={{ textTransform: "none" }}>
                4×
              </span>
            </div>
          </div>
        )}

        {/* Volume */}
        {sel && (sel.kind === "video" || sel.kind === "audio") && (
          <div>
            <div className="rl-eyebrow">
              volume{" "}
              <span
                className="rl-num"
                style={{
                  textTransform: "none",
                  color: "var(--ink)",
                  marginLeft: 6,
                }}
              >
                {Math.round(sel.volume * 100)}%
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 10 }}>
              <Icon name="wave" size={14} stroke="var(--ink-2)" />
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={sel.volume}
                onChange={(e) =>
                  updateClip(sel.id, { volume: parseFloat(e.target.value) })
                }
                style={{ flex: 1, accentColor: "var(--accent)" }}
              />
            </div>
          </div>
        )}

        {/* Filter look */}
        {sel && sel.kind === "video" && (
          <div>
            <div className="rl-eyebrow">color · look</div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: 6,
                marginTop: 10,
              }}
            >
              {FILTER_PRESETS.map((c) => (
                <div
                  key={c.t}
                  onClick={() => setClipFilter(c.t)}
                  style={{
                    position: "relative",
                    borderRadius: 8,
                    overflow: "hidden",
                    cursor: "pointer",
                    boxShadow:
                      sel.filter === c.t
                        ? "0 0 0 1.5px var(--accent), var(--ai-glow-sm)"
                        : "0 0 0 1px var(--hairline)",
                  }}
                >
                  <Still
                    variant={c.v}
                    tc={null}
                    grain={false}
                    style={{ aspectRatio: "1.2 / 1", borderRadius: 0 }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 4,
                      left: 4,
                      right: 4,
                      fontSize: 10,
                      color: "#fff",
                      fontFamily: "var(--font-mono)",
                      textShadow: "0 1px 2px rgba(0,0,0,0.5)",
                    }}
                  >
                    {c.t}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Transform (video) */}
        {sel && sel.kind === "video" && (
          <div>
            <div className="rl-eyebrow">transform</div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
                marginTop: 10,
              }}
            >
              <NumberCell
                label="scale"
                value={sel.transform.scale}
                step={0.05}
                suffix="×"
                onChange={(v) =>
                  updateClip(sel.id, {
                    transform: { ...sel.transform, scale: v },
                  })
                }
              />
              <NumberCell
                label="rotate"
                value={sel.transform.rotate}
                step={1}
                suffix="°"
                onChange={(v) =>
                  updateClip(sel.id, {
                    transform: { ...sel.transform, rotate: v },
                  })
                }
              />
              <NumberCell
                label="x"
                value={sel.transform.x}
                step={1}
                onChange={(v) =>
                  updateClip(sel.id, {
                    transform: { ...sel.transform, x: v },
                  })
                }
              />
              <NumberCell
                label="y"
                value={sel.transform.y}
                step={1}
                onChange={(v) =>
                  updateClip(sel.id, {
                    transform: { ...sel.transform, y: v },
                  })
                }
              />
            </div>
          </div>
        )}

        {/* Overlay tweaks */}
        {sel && sel.kind === "overlay" && (
          <>
            <div>
              <div className="rl-eyebrow">opacity</div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sel.opacity}
                onChange={(e) =>
                  updateClip(sel.id, { opacity: parseFloat(e.target.value) })
                }
                style={{ width: "100%", marginTop: 8, accentColor: "var(--accent)" }}
              />
              <div className="rl-num" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                {Math.round(sel.opacity * 100)}%
              </div>
            </div>
            <div>
              <div className="rl-eyebrow">position</div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 1fr",
                  gap: 4,
                  marginTop: 10,
                }}
              >
                {(["tl", "c", "tr", "bl", "c", "br"] as const).map((p, i) => (
                  <button
                    key={`${p}-${i}`}
                    onClick={() => updateClip(sel.id, { position: p })}
                    className={`rl-btn rl-btn--sm ${sel.position === p ? "rl-btn--ink" : "rl-btn--ghost"}`}
                    style={{ height: 26, justifyContent: "center" }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Audio tweaks */}
        {sel && sel.kind === "audio" && (
          <>
            <div>
              <div className="rl-eyebrow">fade in</div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={sel.fadeIn}
                onChange={(e) =>
                  updateClip(sel.id, { fadeIn: parseFloat(e.target.value) })
                }
                style={{ width: "100%", marginTop: 8, accentColor: "var(--accent)" }}
              />
              <div className="rl-num" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                {sel.fadeIn.toFixed(1)}s
              </div>
            </div>
            <div>
              <div className="rl-eyebrow">fade out</div>
              <input
                type="range"
                min={0}
                max={5}
                step={0.1}
                value={sel.fadeOut}
                onChange={(e) =>
                  updateClip(sel.id, { fadeOut: parseFloat(e.target.value) })
                }
                style={{ width: "100%", marginTop: 8, accentColor: "var(--accent)" }}
              />
              <div className="rl-num" style={{ fontSize: 11, color: "var(--ink-3)" }}>
                {sel.fadeOut.toFixed(1)}s
              </div>
            </div>
          </>
        )}

        {/* Caption clip props */}
        {sel && sel.kind === "caption" && (
          <div>
            <div className="rl-eyebrow">text</div>
            <textarea
              value={sel.text}
              onChange={(e) => updateClip(sel.id, { text: e.target.value })}
              rows={3}
              style={{
                width: "100%",
                marginTop: 8,
                padding: 10,
                background: "var(--raised-2)",
                border: "1px solid var(--hairline)",
                borderRadius: 10,
                color: "var(--ink)",
                fontSize: 13,
                outline: "none",
                resize: "none",
                fontFamily: "inherit",
              }}
            />
            <Button
              variant="ghost"
              size="sm"
              icon="wand"
              block
              onClick={() => useEditor.getState().setCaptionStudioOpen(true)}
              style={{ marginTop: 8 }}
            >
              edit style
            </Button>
          </div>
        )}

        {/* default state: project tools */}
        {!sel && (
          <>
            <div>
              <div className="rl-eyebrow">transcript tools</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                <Button
                  variant="ghost"
                  icon="cut"
                  block
                  onClick={() => {
                    const n = removeFillers();
                    if (n > 0)
                      useEditor.getState().pause();
                  }}
                >
                  remove "um" / "uh" / "like"
                </Button>
                <Button
                  variant="ghost"
                  icon="wave"
                  block
                  onClick={() => useEditor.getState().removeSilences(400)}
                >
                  detect silences ≥ 400ms
                </Button>
                <Button
                  variant="ghost"
                  icon="caption"
                  block
                  onClick={() => useEditor.getState().generateCaptions()}
                >
                  regenerate captions
                </Button>
              </div>
            </div>
          </>
        )}

        {/* AI suggestion card — bottom anchored */}
        <AiCard glow padding={14} style={{ marginTop: "auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AISpark size={13} />
            <span className="rl-eyebrow" style={{ color: "var(--ink)" }}>
              reel suggests
            </span>
            <Chip variant="live" style={{ marginLeft: "auto" }}>
              analyzing
            </Chip>
          </div>
          <div
            style={{
              fontSize: 14,
              marginTop: 10,
              color: "var(--ink)",
              lineHeight: 1.45,
            }}
          >
            there are{" "}
            <span className="rl-num" style={{ fontWeight: 500 }}>
              {doc.words.filter((w) => w.isFiller && !w.removed).length}
            </span>{" "}
            filler words. remove them?
          </div>
          <div style={{ display: "flex", gap: 6, marginTop: 12 }}>
            <Button
              size="sm"
              variant="ai"
              onClick={() => removeFillers()}
            >
              apply
            </Button>
            <Button size="sm" variant="ghost">
              show me
            </Button>
          </div>
        </AiCard>
      </div>
    </aside>
  );
}

function NumberCell({
  label,
  value,
  step,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  step: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div
      className="rl-card-2"
      style={{
        padding: "8px 10px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 4,
      }}
    >
      <span style={{ color: "var(--ink-3)", fontSize: 11.5 }}>{label}</span>
      <input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        style={{
          background: "transparent",
          border: "none",
          color: "var(--ink)",
          fontFamily: "var(--font-mono)",
          fontSize: 12,
          textAlign: "right",
          width: 56,
          outline: "none",
        }}
      />
      {suffix && (
        <span
          style={{
            color: "var(--ink-3)",
            fontSize: 11,
            fontFamily: "var(--font-mono)",
          }}
        >
          {suffix}
        </span>
      )}
    </div>
  );
}
