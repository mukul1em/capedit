/* Placeholder for screens being built later in the plan. */
import type { ReactNode } from "react";

export function Stub({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        flex: 1,
        padding: 64,
        textAlign: "center",
        gap: 12,
      }}
    >
      <div className="rl-eyebrow">screen</div>
      <div className="rl-h1" style={{ fontSize: 36 }}>
        {name}
      </div>
      <div style={{ color: "var(--ink-3)", maxWidth: 460 }}>
        {children ?? "Coming up in a later phase of the build."}
      </div>
    </div>
  );
}
