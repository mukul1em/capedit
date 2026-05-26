import type {
  ButtonHTMLAttributes,
  CSSProperties,
  HTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from "react";
import { Icon, type IconName } from "./Icon";

export { Icon };
export type { IconName };

/* ── Button ─────────────────────────────────────────────────── */
type BtnVariant = "default" | "ghost" | "ink" | "ai" | "danger";
type BtnSize = "sm" | "md" | "lg" | "xl";

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: BtnSize;
  icon?: IconName;
  iconRight?: IconName;
  loading?: boolean;
  block?: boolean;
}

const btnClass = (v?: BtnVariant, s?: BtnSize) => {
  const parts = ["rl-btn"];
  if (v === "ghost") parts.push("rl-btn--ghost");
  if (v === "ink") parts.push("rl-btn--ink");
  if (v === "ai") parts.push("rl-btn--ai");
  if (v === "danger") parts.push("rl-btn--danger");
  if (s === "sm") parts.push("rl-btn--sm");
  if (s === "lg") parts.push("rl-btn--lg");
  if (s === "xl") parts.push("rl-btn--xl");
  return parts.join(" ");
};

export function Button({
  variant = "default",
  size = "md",
  icon,
  iconRight,
  loading,
  block,
  className,
  children,
  style,
  ...rest
}: BtnProps) {
  return (
    <button
      {...rest}
      disabled={loading || rest.disabled}
      className={[btnClass(variant, size), className].filter(Boolean).join(" ")}
      style={{
        ...(block ? { width: "100%", justifyContent: "center" } : null),
        ...style,
      }}
    >
      {loading ? (
        <span className="rl-spinner" />
      ) : icon ? (
        <Icon name={icon} size={size === "sm" ? 12 : 14} />
      ) : null}
      {children}
      {iconRight && !loading && (
        <Icon name={iconRight} size={size === "sm" ? 12 : 14} />
      )}
    </button>
  );
}

export function IconButton({
  icon,
  size = "md",
  variant = "ghost",
  className,
  ...rest
}: Omit<BtnProps, "children"> & { icon: IconName }) {
  return (
    <button
      {...rest}
      className={[
        btnClass(variant, size),
        size === "sm" ? "rl-iconbtn--sm" : "rl-iconbtn",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Icon name={icon} size={size === "sm" ? 12 : 14} />
    </button>
  );
}

/* ── Chip ───────────────────────────────────────────────────── */
interface ChipProps extends HTMLAttributes<HTMLDivElement> {
  active?: boolean;
  variant?: "default" | "ai" | "live" | "warn";
  icon?: IconName;
}

export function Chip({
  active,
  variant,
  icon,
  className,
  children,
  ...rest
}: ChipProps) {
  const parts = ["rl-chip"];
  if (active) parts.push("rl-chip--active");
  if (variant === "ai") parts.push("rl-chip--ai");
  if (variant === "live") parts.push("rl-chip--live");
  if (variant === "warn") parts.push("rl-chip--warn");
  return (
    <div
      {...rest}
      className={[parts.join(" "), className].filter(Boolean).join(" ")}
    >
      {icon && <Icon name={icon} size={11} />}
      {children}
    </div>
  );
}

/* ── Card / AI Card / Glass / Sunken ────────────────────────── */
interface CardProps extends HTMLAttributes<HTMLDivElement> {
  padding?: number | string;
  raised?: 1 | 2;
}

export function Card({
  padding,
  raised = 1,
  className,
  style,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      {...rest}
      className={[raised === 2 ? "rl-card-2" : "rl-card", className]
        .filter(Boolean)
        .join(" ")}
      style={{ padding, ...style }}
    >
      {children}
    </div>
  );
}

export function AiCard({
  padding,
  glow,
  className,
  style,
  children,
  ...rest
}: CardProps & { glow?: boolean }) {
  return (
    <div
      {...rest}
      className={[
        "rl-ai-card",
        glow ? "rl-ai-card--glow" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{ padding, ...style }}
    >
      {children}
    </div>
  );
}

export function AiBorder({
  padding,
  className,
  style,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      {...rest}
      className={["rl-ai-border", className].filter(Boolean).join(" ")}
      style={{ padding, ...style }}
    >
      {children}
    </div>
  );
}

export function Glass({
  padding,
  className,
  style,
  children,
  ...rest
}: CardProps) {
  return (
    <div
      {...rest}
      className={["rl-glass", className].filter(Boolean).join(" ")}
      style={{ padding, ...style }}
    >
      {children}
    </div>
  );
}

/* ── Inputs ─────────────────────────────────────────────────── */
interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: IconName;
  trailing?: ReactNode;
  block?: boolean;
  wrapperStyle?: CSSProperties;
}

export function TextInput({
  icon,
  trailing,
  block,
  className,
  wrapperStyle,
  style,
  ...rest
}: TextInputProps) {
  return (
    <label
      className={["rl-input", className].filter(Boolean).join(" ")}
      style={{
        ...(block ? { width: "100%" } : null),
        ...wrapperStyle,
      }}
    >
      {icon && <Icon name={icon} size={14} stroke="var(--ink-3)" />}
      <input {...rest} style={style} />
      {trailing}
    </label>
  );
}

export function TextArea({
  className,
  style,
  ...rest
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label
      className={["rl-input rl-textarea", className].filter(Boolean).join(" ")}
      style={{ width: "100%" }}
    >
      <textarea {...rest} style={style} />
    </label>
  );
}

/* ── Kbd ────────────────────────────────────────────────────── */
export function Kbd({ children }: { children: ReactNode }) {
  return <span className="rl-kbd">{children}</span>;
}

/* ── Logo ───────────────────────────────────────────────────── */
export function Logo({ size = 20, mark = true }: { size?: number; mark?: boolean }) {
  return (
    <div className="rl-logo" style={{ fontSize: size }}>
      {mark && (
        <span
          className="rl-logo__mark"
          style={{ width: size * 0.85, height: size * 0.85 }}
        />
      )}
      <span>
        reel{" "}
        <span
          className="rl-serif"
          style={{ color: "var(--ink-3)", fontSize: size * 0.7 }}
        >
          studio
        </span>
      </span>
    </div>
  );
}

/* ── Cinematic Still (placeholder for video frame) ──────────── */
export type StillVariant =
  | "rl-still"
  | "rl-still--sage"
  | "rl-still--cool"
  | "rl-still--rose"
  | "rl-still--coal"
  | "rl-still--violet"
  | "rl-still--cream"
  | "rl-still--neon";

export const STILL_VARIANTS: StillVariant[] = [
  "rl-still--cream",
  "rl-still--sage",
  "rl-still--cool",
  "rl-still--rose",
  "rl-still--coal",
  "rl-still--violet",
  "rl-still--neon",
  "rl-still",
];

export const stillFor = (i: number): StillVariant =>
  STILL_VARIANTS[Math.abs(i) % STILL_VARIANTS.length];

interface StillProps {
  variant?: StillVariant | string;
  label?: ReactNode;
  badge?: ReactNode;
  caption?: ReactNode;
  tc?: ReactNode;
  grain?: boolean;
  children?: ReactNode;
  style?: CSSProperties;
  className?: string;
  onClick?: () => void;
}

export function Still({
  variant = "rl-still",
  label,
  badge,
  caption,
  tc = "00:12",
  grain = true,
  children,
  style,
  className,
  onClick,
}: StillProps) {
  return (
    <div
      onClick={onClick}
      className={["rl-still", variant !== "rl-still" ? variant : "", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {grain && <div className="rl-still__grain" />}
      <div className="rl-still__vignette" />
      {tc && <div className="rl-still__tc">{tc}</div>}
      {badge && <div className="rl-still__badge">{badge}</div>}
      {caption && <div className="rl-caption-overlay">{caption}</div>}
      {label && !caption && (
        <div
          style={{
            position: "absolute",
            bottom: 12,
            left: 12,
            color: "rgba(255,255,255,0.92)",
            fontFamily: "var(--font-mono)",
            fontSize: 11,
            letterSpacing: ".04em",
            textShadow: "0 1px 3px rgba(0,0,0,0.5)",
          }}
        >
          {label}
        </div>
      )}
      {children}
    </div>
  );
}

/* ── Track (progress / slider visual) ───────────────────────── */
interface TrackProps {
  value: number; // 0..1
  ai?: boolean;
  handle?: boolean;
  height?: number;
  style?: CSSProperties;
  className?: string;
}

export function Track({
  value,
  ai,
  handle,
  height = 4,
  style,
  className,
}: TrackProps) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div
      className={["rl-track", ai ? "rl-track--ai" : "", className]
        .filter(Boolean)
        .join(" ")}
      style={{ height, ...style }}
    >
      <i style={{ width: `${pct}%` }} />
      {handle && <b style={{ left: `${pct}%` }} />}
    </div>
  );
}

/* ── AI sparkle ────────────────────────────────────────────── */
export function AISpark({
  size = 14,
  style,
}: {
  size?: number;
  style?: CSSProperties;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        filter: "drop-shadow(0 0 6px rgba(255,107,61,0.6))",
        ...style,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 16 16">
        <path
          d="M8 1.5 L9.2 6.4 L14 8 L9.2 9.6 L8 14.5 L6.8 9.6 L2 8 L6.8 6.4 Z"
          fill="url(#ai-grad-line)"
        />
      </svg>
    </span>
  );
}

/* ── Data badge (signature AI-tool numeric chip) ────────────── */
export function DataBadge({
  value,
  label,
  accent,
}: {
  value: ReactNode;
  label: ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 2,
        padding: "8px 12px",
        background: accent ? "var(--ai-grad-soft)" : "var(--raised)",
        border: "1px solid var(--hairline)",
        borderRadius: 10,
        minWidth: 0,
      }}
    >
      <span
        className="rl-num"
        style={{ fontSize: 18, fontWeight: 500, color: "var(--ink)" }}
      >
        {value}
      </span>
      <span className="rl-eyebrow" style={{ fontSize: 9 }}>
        {label}
      </span>
    </div>
  );
}

/* ── Nav item (sidebar / tab) ───────────────────────────────── */
interface NavItemProps extends HTMLAttributes<HTMLDivElement> {
  active?: boolean;
  icon?: IconName;
  label: ReactNode;
  end?: ReactNode;
}

export function NavItem({
  active,
  icon,
  label,
  end,
  className,
  style,
  ...rest
}: NavItemProps) {
  return (
    <div
      {...rest}
      className={["rl-nav", active ? "rl-nav--active" : "", className]
        .filter(Boolean)
        .join(" ")}
      style={style}
    >
      {icon && <Icon name={icon} size={14} />}
      <span style={{ flex: 1 }}>{label}</span>
      {end}
    </div>
  );
}

/* ── Modal ──────────────────────────────────────────────────── */
interface ModalProps {
  open: boolean;
  onClose: () => void;
  width?: number | string;
  height?: number | string;
  children: ReactNode;
}

export function Modal({
  open,
  onClose,
  width = 560,
  height,
  children,
}: ModalProps) {
  if (!open) return null;
  return (
    <div className="rl-overlay" onClick={onClose}>
      <div
        className="rl-modal rl-fadein"
        style={{ width, height }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
}

/* ── Section header ─────────────────────────────────────────── */
export function SectionHeader({
  eyebrow,
  title,
  kicker,
  right,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  kicker?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        marginBottom: 20,
      }}
    >
      <div>
        {eyebrow && (
          <div className="rl-eyebrow" style={{ marginBottom: 8 }}>
            {eyebrow}
          </div>
        )}
        <div className="rl-h2" style={{ fontSize: 32 }}>
          {title}
          {kicker && (
            <span
              className="rl-serif"
              style={{
                color: "var(--ink-3)",
                marginLeft: 12,
                fontSize: 24,
              }}
            >
              {kicker}
            </span>
          )}
        </div>
      </div>
      {right}
    </div>
  );
}

/* ── Empty state ────────────────────────────────────────────── */
export function EmptyState({
  icon = "spark-line",
  title,
  body,
  action,
}: {
  icon?: IconName;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "64px 24px",
        textAlign: "center",
        gap: 12,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 14,
          background: "var(--ai-grad-soft)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px solid var(--hairline)",
        }}
      >
        <Icon name={icon} size={22} stroke="var(--ink)" />
      </div>
      <div className="rl-h2" style={{ fontSize: 20 }}>
        {title}
      </div>
      {body && (
        <div style={{ color: "var(--ink-3)", fontSize: 13, maxWidth: 420 }}>
          {body}
        </div>
      )}
      {action && <div style={{ marginTop: 8 }}>{action}</div>}
    </div>
  );
}
