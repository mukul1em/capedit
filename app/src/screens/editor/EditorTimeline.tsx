/* Timeline + transcript dock. Two modes via segmented switch:
 *   - timeline: tracks with drag-to-move, trim handles, split, delete
 *   - transcript: Descript-style transcript editor — clicks seek,
 *                 right-click cuts the word from output
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Button,
  Chip,
  Icon,
  Still,
  Track,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import { fmtTimecode } from "../../lib/util";
import type { AnyClip } from "../../lib/types";

type DockMode = "timeline" | "transcript";

export function EditorDock() {
  const [mode, setMode] = useState<DockMode>("timeline");

  return (
    <div
      style={{
        height: 280,
        background: "rgba(10,11,14,0.55)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid var(--hairline)",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        zIndex: 3,
        flexShrink: 0,
      }}
    >
      <DockToolbar mode={mode} setMode={setMode} />
      {mode === "timeline" ? <TimelineBody /> : <TranscriptBody />}
    </div>
  );
}

function DockToolbar({
  mode,
  setMode,
}: {
  mode: DockMode;
  setMode: (m: DockMode) => void;
}) {
  const split = useEditor((s) => s.splitClipAtPlayhead);
  const removeClip = useEditor((s) => s.removeClip);
  const sel = useEditor((s) => s.selectedClipId);
  const generateCaptions = useEditor((s) => s.generateCaptions);
  const zoom = useEditor((s) => s.zoom);
  const setZoom = useEditor((s) => s.setZoom);
  const doc = useEditor((s) => s.doc);

  return (
    <div
      style={{
        height: 42,
        display: "flex",
        alignItems: "center",
        gap: 8,
        padding: "0 16px",
        borderBottom: "1px solid var(--hairline)",
      }}
    >
      <div
        style={{
          display: "flex",
          gap: 2,
          padding: 2,
          borderRadius: 8,
          background: "var(--raised-2)",
          border: "1px solid var(--hairline)",
        }}
      >
        <Chip
          active={mode === "timeline"}
          onClick={() => setMode("timeline")}
          icon="layer"
          style={{ height: 22 }}
        >
          timeline
        </Chip>
        <Chip
          active={mode === "transcript"}
          onClick={() => setMode("transcript")}
          icon="caption"
          style={{ height: 22 }}
        >
          transcript
        </Chip>
      </div>
      <div style={{ width: 1, height: 20, background: "var(--hairline)" }} />
      <Button
        size="sm"
        variant="ghost"
        icon="cut"
        onClick={() => split()}
        disabled={!sel}
      >
        split
      </Button>
      <Button
        size="sm"
        variant="ghost"
        icon="trash"
        onClick={() => sel && removeClip(sel)}
        disabled={!sel}
      >
        delete
      </Button>
      <Button size="sm" variant="ghost" icon="caption" onClick={() => generateCaptions()}>
        captions
      </Button>
      <div style={{ flex: 1 }} />
      <Chip>
        <Icon name="mag" size={11} />
        <input
          type="range"
          min={0.4}
          max={4}
          step={0.1}
          value={zoom}
          onChange={(e) => setZoom(parseFloat(e.target.value))}
          style={{ width: 80, accentColor: "var(--accent)" }}
        />
      </Chip>
      <span className="rl-num" style={{ fontSize: 11, color: "var(--ink-3)" }}>
        {fmtTimecode(doc?.duration || 0)} total
      </span>
    </div>
  );
}

/* timeline scale: pixels per second at zoom=1. Scaling is done by changing
 * the content width — no transforms, so hit-testing stays accurate. */
const BASE_PPS = 60;
const SNAP_PX = 8;
const LABEL_COL_W = 130;

interface DragCtx {
  pps: number;
  setSnapTime: (t: number | null) => void;
  scrollerRef: React.RefObject<HTMLDivElement | null>;
}
const DragContext = React.createContext<DragCtx>({
  pps: BASE_PPS,
  setSnapTime: () => {},
  scrollerRef: { current: null },
});

function TimelineBody() {
  const doc = useEditor((s) => s.doc);
  const playhead = useEditor((s) => s.playhead);
  const zoom = useEditor((s) => s.zoom);
  const seek = useEditor((s) => s.seek);
  const select = useEditor((s) => s.select);
  const selId = useEditor((s) => s.selectedClipId);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [snapTime, setSnapTime] = useState<number | null>(null);

  if (!doc) return null;
  const total = doc.duration;
  const pps = BASE_PPS * zoom;
  const contentWidth = Math.max(800, total * pps);

  /* keep playhead in view while playing */
  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const x = playhead * pps;
    const left = el.scrollLeft;
    const right = left + el.clientWidth;
    const margin = 40;
    if (x < left + margin) el.scrollLeft = Math.max(0, x - margin);
    else if (x > right - margin) el.scrollLeft = x - el.clientWidth + margin;
  }, [playhead, pps]);

  const totalHeight =
    doc.tracks.reduce((s, t) => s + rowHeight(t.kind) + 4, 0) + 16;

  return (
    <DragContext.Provider value={{ pps, setSnapTime, scrollerRef }}>
      <div
        style={{
          flex: 1,
          display: "flex",
          position: "relative",
          overflow: "hidden",
          minHeight: 0,
        }}
      >
        {/* sticky track labels */}
        <div
          style={{
            width: LABEL_COL_W,
            flexShrink: 0,
            borderRight: "1px solid var(--hairline)",
            background: "rgba(0,0,0,0.25)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <div
            style={{
              height: 24,
              borderBottom: "1px solid var(--hairline)",
            }}
          />
          <div
            style={{
              padding: "8px 0",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            {doc.tracks.map((t) => (
              <div
                key={t.id}
                style={{
                  height: rowHeight(t.kind),
                  display: "flex",
                  alignItems: "center",
                  padding: "0 14px",
                  gap: 8,
                }}
              >
                <Icon
                  name={
                    t.kind === "video"
                      ? "film"
                      : t.kind === "overlay"
                        ? "layer"
                        : t.kind === "caption"
                          ? "caption"
                          : t.kind === "music"
                            ? "music"
                            : t.kind === "voice"
                              ? "mic"
                              : "volume"
                  }
                  size={12}
                  stroke="var(--ink-3)"
                />
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: "var(--ink-2)",
                    flex: 1,
                  }}
                >
                  {t.name}
                </span>
                <span
                  className="rl-mono"
                  style={{
                    textTransform: "none",
                    fontSize: 9,
                    color: "var(--ink-4)",
                  }}
                >
                  {t.clipIds.length}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* scrollable timeline area */}
        <div
          ref={scrollerRef}
          className="rl-scroll rl-scroll-thin"
          style={{
            flex: 1,
            overflow: "auto",
            position: "relative",
          }}
          onClick={(e) => {
            if (e.target !== e.currentTarget) {
              // clicks bubble from clips — only treat empty space as seek
              const t = e.target as HTMLElement;
              if (!t.dataset.timelineEmpty) return;
            }
            const r = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - r.left + e.currentTarget.scrollLeft;
            seek(x / pps);
          }}
        >
          <div
            data-timeline-empty="1"
            style={{
              width: contentWidth,
              minHeight: totalHeight,
              position: "relative",
            }}
          >
            <Ruler total={total} pps={pps} contentWidth={contentWidth} />
            <Rows
              doc={doc}
              pps={pps}
              selId={selId}
              onSelect={select}
            />
            <Playhead playhead={playhead} pps={pps} />
            {snapTime !== null && (
              <SnapGuide time={snapTime} pps={pps} />
            )}
          </div>
        </div>
      </div>
    </DragContext.Provider>
  );
}

function Ruler({
  total,
  pps,
  contentWidth,
}: {
  total: number;
  pps: number;
  contentWidth: number;
}) {
  const ticks = useMemo(() => {
    // aim for one tick every ~80px so it stays readable at any zoom
    const targetPx = 80;
    const stepSec = Math.max(
      1,
      Math.round(targetPx / Math.max(1, pps))
    );
    const arr: number[] = [];
    for (let t = 0; t <= total + stepSec; t += stepSec) arr.push(t);
    return arr;
  }, [total, pps]);
  return (
    <div
      data-timeline-empty="1"
      style={{
        height: 24,
        borderBottom: "1px solid var(--hairline)",
        position: "relative",
        width: contentWidth,
      }}
    >
      {ticks.map((tt) => (
        <div
          key={tt}
          style={{
            position: "absolute",
            left: tt * pps,
            top: 5,
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            color: "var(--ink-3)",
            borderLeft: "1px solid var(--hairline-strong)",
            paddingLeft: 5,
            pointerEvents: "none",
          }}
        >
          {fmtTimecode(tt).replace(/\.\d+$/, "")}
        </div>
      ))}
    </div>
  );
}

function rowHeight(kind: string) {
  if (kind === "video") return 46;
  if (kind === "caption") return 22;
  if (kind === "music") return 32;
  return 20;
}

function Rows({
  doc,
  pps,
  selId,
  onSelect,
}: {
  doc: NonNullable<ReturnType<typeof useEditor.getState>["doc"]>;
  pps: number;
  selId: string | null;
  onSelect: (id: string) => void;
}) {
  if (!doc) return null;
  return (
    <div
      data-timeline-empty="1"
      style={{
        position: "absolute",
        top: 24,
        left: 0,
        right: 0,
        bottom: 0,
        padding: "8px 0",
        display: "flex",
        flexDirection: "column",
        gap: 4,
      }}
    >
      {doc.tracks.map((track) => (
        <div
          key={track.id}
          data-timeline-empty="1"
          style={{
            height: rowHeight(track.kind),
            position: "relative",
            padding: 0,
          }}
        >
          {track.clipIds.map((cid) => {
            const c = doc.clips[cid];
            if (!c) return null;
            return (
              <ClipBlock
                key={cid}
                clip={c}
                trackId={track.id}
                doc={doc}
                pps={pps}
                selected={cid === selId}
                onSelect={() => onSelect(cid)}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ─── snap + clamp helpers ────────────────────────────────────── */

function snapToCandidates(
  time: number,
  candidates: number[],
  pxThreshold: number,
  pps: number
): { value: number; snappedAt: number | null } {
  let best: { c: number; dx: number } | null = null;
  for (const c of candidates) {
    const dx = Math.abs((time - c) * pps);
    if (dx <= pxThreshold && (!best || dx < best.dx)) best = { c, dx };
  }
  return best
    ? { value: best.c, snappedAt: best.c }
    : { value: time, snappedAt: null };
}

/** Push proposed clip position to the nearest valid slot on its track. */
function clampToTrack(
  proposedStart: number,
  duration: number,
  trackClips: { id: string; start: number; duration: number }[],
  excludeId: string
): number {
  let start = Math.max(0, proposedStart);
  const others = trackClips
    .filter((c) => c.id !== excludeId)
    .sort((a, b) => a.start - b.start);
  // iterate a couple times to settle (handles being pushed onto next neighbor)
  for (let pass = 0; pass < 4; pass++) {
    let changed = false;
    const end = start + duration;
    for (const o of others) {
      const oEnd = o.start + o.duration;
      if (end > o.start && start < oEnd) {
        // overlap — push to whichever side is closer to the proposed pos
        const distLeft = Math.abs(end - o.start);
        const distRight = Math.abs(start - oEnd);
        if (distLeft <= distRight) {
          start = Math.max(0, o.start - duration);
        } else {
          start = oEnd;
        }
        changed = true;
        break;
      }
    }
    if (!changed) break;
  }
  return Math.max(0, start);
}

/* ─── drag controller ─────────────────────────────────────────── */

function useClipDrag(clip: AnyClip, trackId: string) {
  const updateClip = useEditor((s) => s.updateClip);
  const ref = useRef<HTMLDivElement>(null);
  const ctx = React.useContext(DragContext);
  const state = useRef<{
    mode: "move" | "left" | "right" | null;
    startX: number;
    startStart: number;
    startDur: number;
    candidates: number[];
    trackClips: { id: string; start: number; duration: number }[];
  }>({
    mode: null,
    startX: 0,
    startStart: 0,
    startDur: 0,
    candidates: [],
    trackClips: [],
  });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const s = state.current;
      if (!s.mode) return;
      const dt = (e.clientX - s.startX) / ctx.pps;

      if (s.mode === "move") {
        const proposed = s.startStart + dt;
        // snap on either edge of the moving clip
        const left = snapToCandidates(
          proposed,
          s.candidates,
          SNAP_PX,
          ctx.pps
        );
        const right = snapToCandidates(
          proposed + s.startDur,
          s.candidates,
          SNAP_PX,
          ctx.pps
        );
        let nextStart = proposed;
        let snappedAt: number | null = null;
        if (left.snappedAt !== null && right.snappedAt === null) {
          nextStart = left.value;
          snappedAt = left.snappedAt;
        } else if (right.snappedAt !== null && left.snappedAt === null) {
          nextStart = right.value - s.startDur;
          snappedAt = right.snappedAt;
        } else if (left.snappedAt !== null && right.snappedAt !== null) {
          // pick whichever is closer in px
          const dl = Math.abs(proposed - left.value) * ctx.pps;
          const dr =
            Math.abs(proposed + s.startDur - right.value) * ctx.pps;
          if (dl <= dr) {
            nextStart = left.value;
            snappedAt = left.snappedAt;
          } else {
            nextStart = right.value - s.startDur;
            snappedAt = right.snappedAt;
          }
        }
        const clamped = clampToTrack(
          nextStart,
          s.startDur,
          s.trackClips,
          clip.id
        );
        // if we got clamped away from the snap target, drop the indicator
        if (snappedAt !== null && Math.abs(clamped - nextStart) > 0.01) {
          snappedAt = null;
        }
        ctx.setSnapTime(snappedAt);
        if (clamped !== clip.start) {
          updateClip(clip.id, { start: clamped });
        }
      } else if (s.mode === "left") {
        const proposed = s.startStart + dt;
        const snap = snapToCandidates(
          proposed,
          s.candidates,
          SNAP_PX,
          ctx.pps
        );
        const minStart = Math.max(
          0,
          ...s.trackClips
            .filter((c) => c.id !== clip.id && c.start + c.duration <= s.startStart + 0.001)
            .map((c) => c.start + c.duration)
        );
        const newStart = Math.max(
          minStart,
          Math.min(s.startStart + s.startDur - 0.2, snap.value)
        );
        const newDur = s.startDur - (newStart - s.startStart);
        ctx.setSnapTime(snap.snappedAt);
        updateClip(clip.id, { start: newStart, duration: newDur });
      } else if (s.mode === "right") {
        const proposedEnd = s.startStart + s.startDur + dt;
        const snap = snapToCandidates(
          proposedEnd,
          s.candidates,
          SNAP_PX,
          ctx.pps
        );
        const maxEnd = Math.min(
          Infinity,
          ...s.trackClips
            .filter(
              (c) => c.id !== clip.id && c.start >= s.startStart + s.startDur - 0.001
            )
            .map((c) => c.start)
        );
        const newDur = Math.max(
          0.2,
          Math.min(maxEnd - s.startStart, snap.value - s.startStart)
        );
        ctx.setSnapTime(snap.snappedAt);
        updateClip(clip.id, { duration: newDur });
      }
    };
    const onUp = () => {
      if (state.current.mode) {
        state.current.mode = null;
        document.body.style.cursor = "";
        ctx.setSnapTime(null);
      }
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [clip.id, clip.start, updateClip, ctx]);

  const beginDrag = (mode: "move" | "left" | "right") => (
    e: React.MouseEvent
  ) => {
    e.stopPropagation();
    const doc = useEditor.getState().doc;
    if (!doc) return;
    const playhead = useEditor.getState().playhead;
    const track = doc.tracks.find((t) => t.id === trackId);

    // build snap candidates: 0, playhead, every other clip's start/end
    // (from every track — useful for aligning across rows)
    const candidates: number[] = [0, playhead];
    for (const t of doc.tracks) {
      for (const cid of t.clipIds) {
        if (cid === clip.id) continue;
        const c = doc.clips[cid];
        if (!c) continue;
        candidates.push(c.start);
        candidates.push(c.start + c.duration);
      }
    }

    // only same-track clips matter for overlap clamping
    const trackClips = (track?.clipIds || [])
      .map((id) => doc.clips[id])
      .filter(Boolean)
      .map((c) => ({ id: c.id, start: c.start, duration: c.duration }));

    state.current = {
      mode,
      startX: e.clientX,
      startStart: clip.start,
      startDur: clip.duration,
      candidates,
      trackClips,
    };
    document.body.style.cursor = mode === "move" ? "grabbing" : "ew-resize";
  };

  return { ref, beginDrag };
}

function SnapGuide({ time, pps }: { time: number; pps: number }) {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left: time * pps,
        width: 1,
        background: "rgba(139,92,246,0.9)",
        boxShadow: "0 0 8px rgba(139,92,246,0.7)",
        pointerEvents: "none",
        zIndex: 5,
      }}
    />
  );
}

function ClipBlock({
  clip,
  trackId,
  doc,
  pps,
  selected,
  onSelect,
}: {
  clip: AnyClip;
  trackId: string;
  doc: NonNullable<ReturnType<typeof useEditor.getState>["doc"]>;
  pps: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const { ref, beginDrag } = useClipDrag(clip, trackId);
  const left = clip.start * pps;
  const width = Math.max(2, clip.duration * pps);
  const handles = (
    <>
      <div
        onMouseDown={beginDrag("left")}
        title="drag to trim in"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: 6,
          cursor: "ew-resize",
          background: selected ? "var(--accent)" : "transparent",
          opacity: selected ? 0.8 : 0,
          zIndex: 2,
        }}
      />
      <div
        onMouseDown={beginDrag("right")}
        title="drag to trim out"
        style={{
          position: "absolute",
          right: 0,
          top: 0,
          bottom: 0,
          width: 6,
          cursor: "ew-resize",
          background: selected ? "var(--accent)" : "transparent",
          opacity: selected ? 0.8 : 0,
          zIndex: 2,
        }}
      />
    </>
  );
  const common: React.CSSProperties = {
    position: "absolute",
    left,
    width,
    height: "100%",
    borderRadius: clip.kind === "video" ? 7 : 5,
    overflow: "hidden",
    cursor: "grab",
    userSelect: "none",
  };

  if (clip.kind === "caption") {
    return (
      <div
        ref={ref}
        onClick={onSelect}
        onMouseDown={beginDrag("move")}
        style={{
          ...common,
          background: "rgba(255,107,61,0.10)",
          border: selected ? "1.5px solid var(--accent)" : "1px solid rgba(255,107,61,0.25)",
          borderLeft: "2px solid var(--accent)",
          padding: "0 12px",
          display: "flex",
          alignItems: "center",
          fontSize: 11,
          color: "#ffb195",
          whiteSpace: "nowrap",
          textOverflow: "ellipsis",
          fontStyle: "italic",
        }}
      >
        {handles}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
          {clip.text}
        </span>
      </div>
    );
  }

  if (clip.kind === "video") {
    const asset = doc.assets.find((a) => a.id === clip.assetId);
    return (
      <div
        ref={ref}
        onClick={onSelect}
        onMouseDown={beginDrag("move")}
        style={{
          ...common,
          boxShadow: selected
            ? "0 0 0 1.5px var(--accent), 0 0 24px rgba(255,107,61,0.35), 0 0 48px rgba(139,92,246,0.18)"
            : "0 0 0 1px rgba(255,255,255,0.10)",
        }}
      >
        {handles}
        <Still
          variant={asset?.thumbVariant || "rl-still--cream"}
          tc={null}
          grain={false}
          style={{ width: "100%", height: "100%", borderRadius: 0 }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 3,
            left: 9,
            color: "#fff",
            fontFamily: "var(--font-mono)",
            fontSize: 9,
            textShadow: "0 1px 1px rgba(0,0,0,0.5)",
          }}
        >
          {asset?.name || "clip"}
        </div>
      </div>
    );
  }

  if (clip.kind === "overlay") {
    return (
      <div
        ref={ref}
        onClick={onSelect}
        onMouseDown={beginDrag("move")}
        style={{
          ...common,
          background: "rgba(255,255,255,0.05)",
          border: selected ? "1.5px solid var(--accent)" : "1px solid var(--hairline-strong)",
          padding: "0 12px",
          display: "flex",
          alignItems: "center",
          gap: 5,
          fontSize: 10.5,
          color: "var(--ink-2)",
        }}
      >
        {handles}
        <Icon name="layer" size={10} stroke="var(--ink-3)" />
        overlay
      </div>
    );
  }

  if (clip.kind === "audio") {
    return (
      <div
        ref={ref}
        onClick={onSelect}
        onMouseDown={beginDrag("move")}
        style={{
          ...common,
          background:
            "linear-gradient(180deg, rgba(255,107,61,0.06), rgba(139,92,246,0.06))",
          border: selected ? "1.5px solid var(--accent)" : "1px solid rgba(255,107,61,0.18)",
          padding: "0 14px",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {handles}
        <Icon name="music" size={12} stroke="var(--accent)" />
        <span className="rl-mono" style={{ textTransform: "none", fontSize: 10, color: "var(--ink)" }}>
          {doc.assets.find((a) => a.id === clip.assetId)?.name || "audio"}
        </span>
        <svg width="100%" height="20" viewBox="0 0 600 20" preserveAspectRatio="none" style={{ flex: 1 }}>
          <path
            d={Array.from({ length: 80 })
              .map((_, i) => {
                const xx = i * 7.5;
                const a = 2 + Math.abs(Math.sin(i * 0.7) * 7 + Math.sin(i * 0.3) * 2);
                return `M${xx},${10 - a} L${xx},${10 + a}`;
              })
              .join(" ")}
            stroke="url(#ai-grad-line)"
            strokeWidth="1"
            strokeLinecap="round"
            opacity={0.7}
          />
        </svg>
      </div>
    );
  }

  return null;
}

function Playhead({ playhead, pps }: { playhead: number; pps: number }) {
  const left = playhead * pps;
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        bottom: 0,
        left,
        width: 1,
        background:
          "linear-gradient(180deg, var(--accent), rgba(255,107,61,0.4))",
        boxShadow: "0 0 12px rgba(255,107,61,0.6)",
        pointerEvents: "none",
        zIndex: 4,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: -3,
          left: -6,
          width: 13,
          height: 13,
          background: "var(--accent)",
          borderRadius: 3,
          transform: "rotate(45deg)",
          boxShadow: "0 0 12px rgba(255,107,61,0.7)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 10,
          left: -22,
          fontFamily: "var(--font-mono)",
          fontSize: 10,
          color: "#fff",
          background: "var(--accent)",
          padding: "1px 6px",
          borderRadius: 4,
          whiteSpace: "nowrap",
        }}
      >
        {fmtTimecode(playhead)}
      </div>
    </div>
  );
}

/* ── Transcript editor — Descript-style ────────────────────── */

function TranscriptBody() {
  const doc = useEditor((s) => s.doc);
  const seek = useEditor((s) => s.seek);
  const toggleWord = useEditor((s) => s.toggleWordRemoved);
  const removeFillers = useEditor((s) => s.removeFillers);
  const playhead = useEditor((s) => s.playhead);
  if (!doc) return null;
  const remaining = doc.words.filter((w) => !w.removed).length;
  const removed = doc.words.length - remaining;

  return (
    <div
      className="rl-scroll rl-scroll-thin"
      style={{ flex: 1, overflow: "auto", padding: "16px 24px" }}
    >
      <div
        style={{
          display: "flex",
          gap: 10,
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <Chip variant="ai" icon="spark">
          transcript edit
        </Chip>
        <span className="rl-eyebrow">
          {remaining} kept · {removed} cut
        </span>
        <div style={{ flex: 1 }} />
        <Track value={remaining / Math.max(1, doc.words.length)} ai style={{ width: 160 }} />
        <Button size="sm" variant="ghost" icon="cut" onClick={() => removeFillers()}>
          remove fillers
        </Button>
      </div>
      <p
        style={{
          fontSize: 18,
          lineHeight: 1.7,
          color: "var(--ink-2)",
          letterSpacing: "-0.005em",
          maxWidth: 920,
        }}
      >
        {doc.words.map((w, i) => {
          const isPlaying = playhead >= w.start && playhead <= w.end + 0.05;
          return (
            <span
              key={i}
              onClick={() => seek(w.start)}
              onContextMenu={(e) => {
                e.preventDefault();
                toggleWord(i);
              }}
              title="left-click: seek · right-click: cut"
              style={{
                cursor: "pointer",
                marginRight: 5,
                padding: "1px 3px",
                borderRadius: 4,
                color: w.removed
                  ? "var(--ink-4)"
                  : w.isFiller
                    ? "rgba(251,191,36,0.85)"
                    : isPlaying
                      ? "var(--ink)"
                      : "var(--ink-2)",
                background: isPlaying
                  ? "rgba(255,107,61,0.18)"
                  : "transparent",
                textDecoration: w.removed ? "line-through" : undefined,
                transition: "background 0.08s",
              }}
            >
              {w.text}
            </span>
          );
        })}
      </p>
    </div>
  );
}
