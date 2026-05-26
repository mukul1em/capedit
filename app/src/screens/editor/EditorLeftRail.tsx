/* Editor left rail — tabbed: media, scenes, b-roll, audio, captions.
 * Builds on the read-only preview; B-roll AI search lives here in Phase 5. */

import { useEffect, useMemo, useState } from "react";
import {
  AISpark,
  AiCard,
  Button,
  Chip,
  Icon,
  Kbd,
  Still,
  TextInput,
  stillFor,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import { searchBroll } from "../../lib/services/ai";
import { STOCK_MUSIC, DEFAULT_CAPTION_STYLES } from "../../lib/seed";
import { uid, fmtDuration } from "../../lib/util";
import type { AnyClip, MediaAsset } from "../../lib/types";
import { toast } from "../../lib/toast";

type LeftTab = "media" | "scenes" | "broll" | "audio" | "captions";

const TABS: { id: LeftTab; label: string; icon: Parameters<typeof Icon>[0]["name"] }[] = [
  { id: "media", label: "media", icon: "film" },
  { id: "scenes", label: "scenes", icon: "layer" },
  { id: "broll", label: "b-roll", icon: "globe" },
  { id: "audio", label: "audio", icon: "music" },
  { id: "captions", label: "captions", icon: "caption" },
];

export function EditorLeftRail() {
  const tab = useEditor((s) => s.leftTab);
  const setTab = useEditor((s) => s.setLeftTab);

  return (
    <aside
      style={{
        width: 280,
        borderRight: "1px solid var(--hairline)",
        display: "flex",
        flexDirection: "column",
        background: "rgba(10,11,14,0.4)",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 2,
          padding: 8,
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rl-nav ${tab === t.id ? "rl-nav--active" : ""}`}
            style={{
              padding: "6px 8px",
              fontSize: 11,
              border: "none",
              cursor: "pointer",
              background: tab === t.id ? "var(--raised-2)" : "transparent",
            }}
          >
            <Icon name={t.icon} size={12} />
            {t.label}
          </button>
        ))}
      </div>

      <div
        className="rl-scroll rl-scroll-thin"
        style={{
          flex: 1,
          padding: 14,
          display: "flex",
          flexDirection: "column",
          gap: 12,
        }}
      >
        {tab === "media" && <MediaPanel />}
        {tab === "scenes" && <ScenesPanel />}
        {tab === "broll" && <BrollPanel />}
        {tab === "audio" && <AudioPanel />}
        {tab === "captions" && <CaptionsPanel />}
      </div>
    </aside>
  );
}

/* ── Media ──────────────────────────────────────────────────── */

function MediaPanel() {
  const doc = useEditor((s) => s.doc);
  const addAsset = useEditor((s) => s.addAsset);
  const addAssetToTimeline = useEditor((s) => s.addAssetToTimeline);
  const selectedAssetId = useEditor((s) => s.selectedAssetId);
  const selectAsset = useEditor((s) => s.selectAsset);
  const [filter, setFilter] = useState<"all" | "video" | "audio" | "image">("all");

  const assets = useMemo(() => {
    if (!doc) return [] as MediaAsset[];
    if (filter === "all") return doc.assets;
    return doc.assets.filter((a) => a.kind === filter);
  }, [doc, filter]);

  const dropAssetOnTimeline = (a: MediaAsset) => {
    const id = addAssetToTimeline(a.id);
    if (id) toast(<>added <span className="rl-grad-text">{a.name}</span> to timeline</>, "success");
  };

  if (!doc) return null;
  return (
    <>
      <TextInput
        icon="mag"
        placeholder="search project"
        block
        trailing={<Kbd>⌘ F</Kbd>}
      />
      <AiCard padding="10px 12px">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <AISpark size={12} />
          <span style={{ fontSize: 12, color: "var(--ink-2)" }}>
            click <kbd className="rl-kbd">+</kbd> on a tile to drop it on the
            timeline
          </span>
        </div>
      </AiCard>

      <div style={{ display: "flex", gap: 6 }}>
        {(["all", "video", "audio", "image"] as const).map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f}
          </Chip>
        ))}
      </div>

      <UploadMore
        onFiles={(files) => {
          for (const a of files) addAsset(a);
          for (const a of files) addAssetToTimeline(a.id);
          toast(
            <>
              added <span className="rl-grad-text">{files.length}</span> clip
              {files.length === 1 ? "" : "s"} to timeline
            </>,
            "ai"
          );
        }}
      />

      <div className="rl-eyebrow">project · {assets.length} item{assets.length === 1 ? "" : "s"}</div>
      {assets.length === 0 && (
        <div
          style={{
            padding: 14,
            border: "1px dashed var(--hairline-strong)",
            borderRadius: 8,
            color: "var(--ink-3)",
            fontSize: 12,
            textAlign: "center",
          }}
        >
          no media yet — upload to get started
        </div>
      )}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
        }}
      >
        {assets.map((a, i) => (
          <div
            key={a.id}
            onClick={() => selectAsset(a.id === selectedAssetId ? null : a.id)}
            onDoubleClick={() => dropAssetOnTimeline(a)}
            title="click to select · double-click or + to add to timeline"
            style={{
              position: "relative",
              borderRadius: 8,
              overflow: "hidden",
              cursor: "pointer",
              boxShadow:
                a.id === selectedAssetId
                  ? "0 0 0 2px var(--accent), var(--ai-glow-sm)"
                  : "0 0 0 1px var(--hairline)",
            }}
          >
            <Still
              variant={a.thumbVariant || stillFor(i)}
              style={{ aspectRatio: "1 / 1" }}
              tc={null}
              grain={false}
            />
            {/* + to timeline */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                dropAssetOnTimeline(a);
              }}
              title="add to timeline"
              style={{
                position: "absolute",
                top: 6,
                right: 6,
                width: 24,
                height: 24,
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.4)",
                background: "rgba(0,0,0,0.65)",
                color: "#fff",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                backdropFilter: "blur(6px)",
                padding: 0,
              }}
            >
              <Icon name="plus" size={12} stroke="#fff" />
            </button>
            <div
              style={{
                position: "absolute",
                bottom: 6,
                left: 6,
                right: 6,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  padding: "1px 7px",
                  borderRadius: 99,
                  background: "rgba(0,0,0,0.65)",
                  color: "#fff",
                  fontFamily: "var(--font-mono)",
                  fontSize: 9,
                  backdropFilter: "blur(6px)",
                }}
              >
                {a.tag?.split("·")[0]?.trim() || a.kind}
              </div>
              <div
                style={{
                  padding: "1px 7px",
                  borderRadius: 99,
                  background: "rgba(0,0,0,0.65)",
                  color: "#fff",
                  fontFamily: "var(--font-mono)",
                  fontSize: 9,
                }}
              >
                {fmtDuration(a.duration)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function UploadMore({ onFiles }: { onFiles: (a: MediaAsset[]) => void }) {
  return (
    <label
      style={{
        display: "block",
        cursor: "pointer",
        marginTop: 4,
      }}
    >
      <input
        type="file"
        accept="video/*,audio/*,image/*"
        multiple
        style={{ display: "none" }}
        onChange={(e) => {
          const fl = e.target.files;
          if (!fl || !fl.length) return;
          const next: MediaAsset[] = [];
          for (const f of Array.from(fl)) {
            next.push({
              id: uid("asset"),
              name: f.name,
              kind: f.type.startsWith("audio/")
                ? "audio"
                : f.type.startsWith("image/")
                  ? "image"
                  : "video",
              src: URL.createObjectURL(f),
              duration: 4 + Math.random() * 14,
              size: f.size,
              thumbVariant: stillFor(Math.floor(Math.random() * 7)),
              tag: "uploaded",
              createdAt: Date.now(),
            });
          }
          onFiles(next);
          e.currentTarget.value = "";
        }}
      />
      <Button block variant="ai" size="sm" icon="plus">
        upload to timeline
      </Button>
    </label>
  );
}

/* ── Scenes ─────────────────────────────────────────────────── */

function ScenesPanel() {
  const doc = useEditor((s) => s.doc);
  if (!doc) return null;
  const segs = useMemo(() => {
    const n = 5;
    const out = [];
    for (let i = 0; i < n; i++) {
      const start = (doc.duration * i) / n;
      out.push({ start, label: ["intro", "wide", "demo", "reaction", "outro"][i] || `scene ${i}` });
    }
    return out;
  }, [doc.duration]);

  const seek = useEditor((s) => s.seek);

  return (
    <>
      <div className="rl-eyebrow">scenes · {segs.length}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {segs.map((s, i) => (
          <div
            key={i}
            onClick={() => seek(s.start)}
            className="rl-card-2"
            style={{
              padding: 10,
              display: "flex",
              gap: 10,
              alignItems: "center",
              cursor: "pointer",
            }}
          >
            <Still
              variant={stillFor(i)}
              style={{
                width: 56,
                height: 36,
                borderRadius: 6,
                flexShrink: 0,
              }}
              tc={null}
              grain={false}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{s.label}</div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--ink-3)",
                  fontFamily: "var(--font-mono)",
                  marginTop: 2,
                }}
              >
                {fmtDuration(s.start)}
              </div>
            </div>
            <Icon name="chev-r" size={12} stroke="var(--ink-3)" />
          </div>
        ))}
      </div>
    </>
  );
}

/* ── B-roll (Phase 5 fill) ──────────────────────────────────── */

interface BrollResult {
  id: string;
  q: string;
  variant: string;
  duration: number;
  src: string;
}

function BrollPanel() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<BrollResult[]>([]);
  const [busy, setBusy] = useState(false);
  const playhead = useEditor((s) => s.playhead);
  const doc = useEditor((s) => s.doc);
  const addClip = useEditor((s) => s.addClip);

  useEffect(() => {
    setBusy(true);
    searchBroll(q).then((r) => {
      setResults(r as BrollResult[]);
      setBusy(false);
    });
  }, [q]);

  const insertBroll = (b: BrollResult) => {
    if (!doc) return;
    const overlayTrack = doc.tracks.find((t) => t.kind === "overlay");
    if (!overlayTrack) {
      toast("no overlay track", "warn");
      return;
    }
    const clipId = uid("clip");
    const assetId = uid("asset");
    useEditor.getState().addAsset({
      id: assetId,
      name: b.q,
      kind: "video",
      src: b.src,
      duration: b.duration,
      thumbVariant: b.variant as MediaAsset["thumbVariant"],
      tag: "b-roll · stock",
      createdAt: Date.now(),
      isStock: true,
    });
    addClip(
      {
        id: clipId,
        kind: "overlay",
        start: playhead,
        duration: b.duration,
        assetId,
        trimIn: 0,
        trimOut: b.duration,
        opacity: 1,
        position: "c",
      } as AnyClip,
      overlayTrack.id
    );
    toast(<>inserted <span className="rl-grad-text">{b.q}</span> b-roll</>, "ai");
  };

  return (
    <>
      <AiCard padding="10px 12px">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <AISpark size={12} />
          <span style={{ fontSize: 12, color: "var(--ink)" }}>
            ai picks stock matching your script
          </span>
        </div>
      </AiCard>
      <TextInput
        icon="mag"
        block
        placeholder="kitchen, city, abstract…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="rl-eyebrow">
        {busy ? "searching…" : `${results.length} result${results.length === 1 ? "" : "s"}`}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
        }}
      >
        {results.map((b) => (
          <div
            key={b.id}
            onClick={() => insertBroll(b)}
            style={{
              position: "relative",
              borderRadius: 8,
              overflow: "hidden",
              cursor: "pointer",
              boxShadow: "0 0 0 1px var(--hairline)",
            }}
          >
            <Still
              variant={b.variant}
              style={{ aspectRatio: "1 / 1" }}
              tc={null}
              grain={false}
            />
            <div
              style={{
                position: "absolute",
                bottom: 6,
                left: 6,
                right: 6,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  padding: "1px 7px",
                  borderRadius: 99,
                  background: "rgba(0,0,0,0.65)",
                  color: "#fff",
                  fontSize: 9,
                  fontFamily: "var(--font-mono)",
                }}
              >
                {b.q}
              </div>
              <div
                style={{
                  padding: "1px 7px",
                  borderRadius: 99,
                  background: "rgba(0,0,0,0.65)",
                  color: "#fff",
                  fontSize: 9,
                  fontFamily: "var(--font-mono)",
                }}
              >
                {fmtDuration(b.duration)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ── Audio ──────────────────────────────────────────────────── */

function AudioPanel() {
  const doc = useEditor((s) => s.doc);
  const addClip = useEditor((s) => s.addClip);
  if (!doc) return null;
  return (
    <>
      <div className="rl-eyebrow">music · stock</div>
      {STOCK_MUSIC.map((m) => (
        <div
          key={m.id}
          className="rl-card-2"
          style={{
            padding: 10,
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
          }}
          onClick={() => {
            const musicTrack = doc.tracks.find((t) => t.kind === "music");
            if (!musicTrack) return;
            const id = uid("clip");
            const assetId = uid("asset");
            useEditor.getState().addAsset({
              id: assetId,
              name: m.name,
              kind: "audio",
              src: m.src,
              duration: m.duration,
              thumbVariant: "rl-still--violet",
              tag: `music · ${m.bpm}bpm`,
              createdAt: Date.now(),
              isStock: true,
            });
            // play the music over the whole reel; loop by setting clip
            // duration up to project duration but cap at the source length
            const playDur = Math.min(m.duration, Math.max(1, doc.duration));
            addClip(
              {
                id,
                kind: "audio",
                start: 0,
                duration: playDur,
                assetId,
                trimIn: 0,
                trimOut: playDur,
                volume: 0.35,
                fadeIn: 0.8,
                fadeOut: 1.4,
              },
              musicTrack.id
            );
            toast(`added music · ${m.name}`, "ai");
          }}
        >
          <Still
            variant="rl-still--violet"
            tc={null}
            grain={false}
            style={{ width: 32, height: 32, borderRadius: 6 }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 500 }}>{m.name}</div>
            <div
              style={{
                fontSize: 11,
                color: "var(--ink-3)",
                marginTop: 2,
                fontFamily: "var(--font-mono)",
              }}
            >
              {m.artist} · {m.bpm}bpm · {m.mood}
            </div>
          </div>
          <Icon name="plus" size={12} stroke="var(--ink-3)" />
        </div>
      ))}
      <div className="rl-eyebrow" style={{ marginTop: 8 }}>voiceover</div>
      <Button variant="ghost" icon="mic" block>
        generate ai voice
      </Button>
    </>
  );
}

/* ── Captions style picker ──────────────────────────────────── */

function CaptionsPanel() {
  const doc = useEditor((s) => s.doc);
  const setActive = useEditor((s) => s.setActiveCaptionStyle);
  const setCaptionStudioOpen = useEditor((s) => s.setCaptionStudioOpen);
  const generateCaptions = useEditor((s) => s.generateCaptions);
  if (!doc) return null;
  const styles = doc.captionStyles.length ? doc.captionStyles : DEFAULT_CAPTION_STYLES;
  return (
    <>
      <Button variant="ai" icon="caption" block onClick={() => {
        const n = generateCaptions();
        toast(`generated ${n} caption${n === 1 ? "" : "s"}`, "ai");
      }}>
        auto-generate captions
      </Button>
      <Button variant="ghost" icon="wand" block onClick={() => setCaptionStudioOpen(true)}>
        open style studio
      </Button>
      <div className="rl-eyebrow">caption presets</div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
        }}
      >
        {styles.map((s, i) => (
          <div
            key={s.id}
            onClick={() => setActive(s.id)}
            style={{
              position: "relative",
              borderRadius: 8,
              overflow: "hidden",
              cursor: "pointer",
              boxShadow:
                s.id === doc.activeCaptionStyleId
                  ? "0 0 0 2px var(--accent), var(--ai-glow-sm)"
                  : "0 0 0 1px var(--hairline)",
            }}
          >
            <Still
              variant={stillFor(i)}
              style={{ aspectRatio: "9/16" }}
              tc={null}
              caption={
                <span
                  style={{
                    fontFamily: s.font,
                    fontWeight: s.weight,
                    fontSize: Math.max(10, s.fontSize * 0.18),
                    color: s.background === "solid" ? "#0a0b0e" : s.color,
                    textTransform: s.uppercase ? "uppercase" : "none",
                    background:
                      s.background === "solid" ? "#fff" : "transparent",
                    padding: s.background === "solid" ? "2px 6px" : 0,
                    borderRadius: 4,
                    display: "inline-block",
                  }}
                >
                  {s.name}
                </span>
              }
            />
            <div
              style={{
                padding: "6px 8px",
                background: "var(--raised)",
                fontSize: 11,
              }}
            >
              {s.name}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
