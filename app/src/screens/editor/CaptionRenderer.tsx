/* Renders captions on top of the preview surface, driven by the project's
 * word list + active caption style. Karaoke-style word highlight. */

import { useMemo } from "react";
import type { ProjectDoc } from "../../lib/types";

export function CaptionRenderer({
  doc,
  time,
  scale = 1,
}: {
  doc: ProjectDoc;
  time: number; // seconds
  scale?: number;
}) {
  const style = useMemo(
    () =>
      doc.captionStyles.find((s) => s.id === doc.activeCaptionStyleId) ||
      doc.captionStyles[0],
    [doc.captionStyles, doc.activeCaptionStyleId]
  );

  // pick the currently active 5-word window centered on `time`
  const visible = useMemo(() => {
    if (!doc.words.length) return [];
    const words = doc.words.filter((w) => !w.removed);
    // find current word
    let idx = 0;
    for (let i = 0; i < words.length; i++) {
      if (words[i].start <= time && words[i].end >= time) {
        idx = i;
        break;
      }
      if (words[i].end < time) idx = i;
    }
    const window = words.slice(Math.max(0, idx - 1), idx + 3);
    return window.map((w, i) => ({
      ...w,
      isActive:
        w.start <= time && time <= w.end + 0.05,
      isPast: w.end < time,
      i,
    }));
  }, [doc.words, time]);

  if (!style) return null;
  if (!visible.length) return null;

  const posStyle: React.CSSProperties =
    style.position === "top"
      ? { top: "10%", bottom: "auto" }
      : style.position === "middle"
        ? { top: "50%", transform: "translateY(-50%)", bottom: "auto" }
        : { bottom: "11%" };

  const baseFontSize = style.fontSize * scale;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        textAlign: "center",
        pointerEvents: "none",
        padding: "0 6%",
        ...posStyle,
      }}
    >
      <span
        style={{
          display: "inline-block",
          background:
            style.background === "solid"
              ? "#fff"
              : style.background === "soft"
                ? "rgba(0,0,0,0.55)"
                : "transparent",
          padding: style.background !== "none" ? "6px 14px" : 0,
          borderRadius: 8,
          fontFamily: style.font,
          fontWeight: style.weight,
          fontSize: baseFontSize,
          lineHeight: 1.15,
          color: style.background === "solid" ? "#0a0b0e" : style.color,
          textTransform: style.uppercase ? "uppercase" : "none",
          letterSpacing: "-0.01em",
          textShadow: style.shadow
            ? "0 2px 14px rgba(0,0,0,0.7), 0 1px 0 rgba(0,0,0,0.6)"
            : undefined,
          WebkitTextStroke:
            style.stroke > 0
              ? `${style.stroke * scale}px ${style.strokeColor}`
              : undefined,
        }}
      >
        {visible.map((w, i) => (
          <span
            key={i}
            style={{
              color: w.isActive
                ? style.highlightColor
                : style.background === "solid"
                  ? "#0a0b0e"
                  : style.color,
              transition: "color 0.08s linear",
              transform: w.isActive && style.animation === "pop" ? "scale(1.05)" : "scale(1)",
              display: "inline-block",
            }}
          >
            {w.text}
            {i < visible.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </div>
  );
}
