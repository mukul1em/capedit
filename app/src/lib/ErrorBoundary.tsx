/* Generic error boundary. Used app-wide and around each major editor panel
 * so a single throw doesn't white-out the whole product. */

import React from "react";

interface Props {
  /** Human label shown in the fallback ("timeline", "preview", …). */
  scope?: string;
  /** Optional custom fallback. Receives the error + a retry callback. */
  fallback?: (error: Error, retry: () => void) => React.ReactNode;
  children: React.ReactNode;
}
interface State {
  error: Error | null;
  attempt: number;
}

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null, attempt: 0 };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    // central spot to wire Sentry / PostHog later
    console.error(
      `[ErrorBoundary${this.props.scope ? ` · ${this.props.scope}` : ""}]`,
      error,
      info.componentStack
    );
  }

  retry = () => {
    this.setState((s) => ({ error: null, attempt: s.attempt + 1 }));
  };

  render() {
    if (this.state.error) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.retry);
      }
      return <DefaultFallback scope={this.props.scope} error={this.state.error} onRetry={this.retry} />;
    }
    return (
      <React.Fragment key={this.state.attempt}>{this.props.children}</React.Fragment>
    );
  }
}

function DefaultFallback({
  scope,
  error,
  onRetry,
}: {
  scope?: string;
  error: Error;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      style={{
        padding: 24,
        margin: 12,
        borderRadius: 12,
        background: "var(--raised)",
        border: "1px solid rgba(239,68,68,0.35)",
        color: "var(--ink-2)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        maxWidth: 560,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          fontSize: 14,
          fontWeight: 500,
          color: "var(--ink)",
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 99,
            background: "var(--danger, #ef4444)",
            boxShadow: "0 0 12px rgba(239,68,68,0.6)",
          }}
        />
        {scope ? `the ${scope} crashed` : "something broke"}
      </div>
      <div
        style={{
          fontSize: 12,
          fontFamily: "var(--font-mono)",
          color: "var(--ink-3)",
          padding: 10,
          borderRadius: 8,
          background: "var(--raised-2)",
          maxHeight: 160,
          overflow: "auto",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
        }}
      >
        {error.message}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          type="button"
          onClick={onRetry}
          className="rl-btn rl-btn--accent"
          style={{
            padding: "6px 12px",
            fontSize: 12,
            borderRadius: 8,
            background: "var(--accent)",
            color: "#0a0b0e",
            border: "none",
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          try again
        </button>
        <button
          type="button"
          onClick={() => location.reload()}
          style={{
            padding: "6px 12px",
            fontSize: 12,
            borderRadius: 8,
            background: "transparent",
            color: "var(--ink-2)",
            border: "1px solid var(--hairline)",
            cursor: "pointer",
          }}
        >
          reload app
        </button>
      </div>
    </div>
  );
}
