import { create } from "zustand";
import type { ReactNode } from "react";
import { useEffect } from "react";
import { uid } from "./util";
import { Icon } from "./ui";

type ToastKind = "info" | "success" | "warn" | "error" | "ai";

interface Toast {
  id: string;
  kind: ToastKind;
  message: ReactNode;
  ttl: number;
  createdAt: number;
}

interface State {
  toasts: Toast[];
  push: (msg: ReactNode, kind?: ToastKind, ttl?: number) => string;
  dismiss: (id: string) => void;
}

export const useToasts = create<State>((set) => ({
  toasts: [],
  push: (message, kind = "info", ttl = 3500) => {
    const id = uid("t");
    set((s) => ({
      toasts: [
        ...s.toasts,
        { id, kind, message, ttl, createdAt: Date.now() },
      ],
    }));
    return id;
  },
  dismiss: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function toast(message: ReactNode, kind: ToastKind = "info", ttl = 3500) {
  return useToasts.getState().push(message, kind, ttl);
}

export function ToastViewport() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);

  useEffect(() => {
    if (toasts.length === 0) return;
    const timers = toasts.map((t) =>
      setTimeout(() => dismiss(t.id), t.ttl)
    );
    return () => timers.forEach(clearTimeout);
  }, [toasts, dismiss]);

  return (
    <div
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        zIndex: 100,
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => {
        const icon =
          t.kind === "success"
            ? "check"
            : t.kind === "warn"
              ? "alert"
              : t.kind === "error"
                ? "alert"
                : t.kind === "ai"
                  ? "spark"
                  : "info";
        const accent =
          t.kind === "success"
            ? "var(--success)"
            : t.kind === "warn"
              ? "var(--warn)"
              : t.kind === "error"
                ? "var(--danger)"
                : t.kind === "ai"
                  ? "var(--accent)"
                  : "var(--ink-2)";
        return (
          <div
            key={t.id}
            className="rl-glass rl-fadein"
            style={{
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              pointerEvents: "auto",
              minWidth: 260,
              maxWidth: 480,
              boxShadow: "var(--shadow-lg)",
            }}
          >
            <Icon name={icon} size={14} stroke={accent} />
            <div
              style={{
                fontSize: 13,
                color: "var(--ink)",
                flex: 1,
                lineHeight: 1.4,
              }}
            >
              {t.message}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              className="rl-btn rl-btn--ghost rl-iconbtn--sm"
              style={{ height: 20, width: 20 }}
            >
              <Icon name="x" size={11} stroke="var(--ink-3)" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
