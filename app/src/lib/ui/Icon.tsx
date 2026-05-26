import type { CSSProperties } from "react";

export type IconName =
  | "play"
  | "pause"
  | "skip-back"
  | "skip-fwd"
  | "undo"
  | "redo"
  | "plus"
  | "mag"
  | "share"
  | "spark"
  | "spark-line"
  | "cut"
  | "text"
  | "caption"
  | "wave"
  | "music"
  | "volume"
  | "wand"
  | "grid"
  | "folder"
  | "star"
  | "archive"
  | "image"
  | "film"
  | "mic"
  | "qr"
  | "cloud"
  | "phone"
  | "mac"
  | "check"
  | "x"
  | "chev-r"
  | "chev-l"
  | "chev-d"
  | "chev-u"
  | "eye"
  | "lock"
  | "crop"
  | "speed"
  | "globe"
  | "kebab"
  | "mesh"
  | "auto"
  | "bolt"
  | "orbit"
  | "layer"
  | "settings"
  | "user"
  | "trash"
  | "download"
  | "upload"
  | "link"
  | "copy"
  | "send"
  | "chat"
  | "home"
  | "filter"
  | "sort"
  | "list"
  | "info"
  | "alert"
  | "credit"
  | "logout";

interface Props {
  name: IconName;
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  style?: CSSProperties;
  className?: string;
}

export function Icon({
  name,
  size = 16,
  stroke = "currentColor",
  strokeWidth = 1.5,
  fill = "none",
  style,
  className,
}: Props) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill,
    stroke,
    strokeWidth,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    style,
    className,
  };
  switch (name) {
    case "play":
      return (
        <svg {...common} fill={stroke}>
          <path d="M5 3.5 L12 8 L5 12.5 Z" stroke="none" />
        </svg>
      );
    case "pause":
      return (
        <svg {...common} fill={stroke}>
          <rect x="5" y="3.5" width="2" height="9" rx="0.5" stroke="none" />
          <rect x="9" y="3.5" width="2" height="9" rx="0.5" stroke="none" />
        </svg>
      );
    case "skip-back":
      return (
        <svg {...common} fill={stroke}>
          <path d="M12 3.5 L6 8 L12 12.5 Z" stroke="none" />
          <rect x="3.5" y="3.5" width="1.5" height="9" stroke="none" />
        </svg>
      );
    case "skip-fwd":
      return (
        <svg {...common} fill={stroke}>
          <path d="M4 3.5 L10 8 L4 12.5 Z" stroke="none" />
          <rect x="11" y="3.5" width="1.5" height="9" stroke="none" />
        </svg>
      );
    case "undo":
      return (
        <svg {...common}>
          <path d="M5 5 L3 7 L5 9" />
          <path d="M3 7 H10 a3 3 0 0 1 0 6 H7" />
        </svg>
      );
    case "redo":
      return (
        <svg {...common}>
          <path d="M11 5 L13 7 L11 9" />
          <path d="M13 7 H6 a3 3 0 0 0 0 6 H9" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M8 3 V13 M3 8 H13" />
        </svg>
      );
    case "mag":
      return (
        <svg {...common}>
          <circle cx="7" cy="7" r="4" />
          <path d="M10 10 L13 13" />
        </svg>
      );
    case "share":
      return (
        <svg {...common}>
          <path d="M3 8 V13 H13 V8" />
          <path d="M5 5 L8 2.5 L11 5" />
          <path d="M8 2.5 V10" />
        </svg>
      );
    case "spark":
      return (
        <svg {...common} fill={stroke}>
          <path
            d="M8 1.5 L9.2 6.4 L14 8 L9.2 9.6 L8 14.5 L6.8 9.6 L2 8 L6.8 6.4 Z"
            stroke="none"
          />
        </svg>
      );
    case "spark-line":
      return (
        <svg {...common}>
          <path d="M8 1.5 L9.2 6.4 L14 8 L9.2 9.6 L8 14.5 L6.8 9.6 L2 8 L6.8 6.4 Z" />
        </svg>
      );
    case "cut":
      return (
        <svg {...common}>
          <circle cx="4.5" cy="11" r="1.8" />
          <circle cx="11.5" cy="11" r="1.8" />
          <path d="M5.8 9.7 L13 2.5 M10.2 9.7 L3 2.5" />
        </svg>
      );
    case "text":
      return (
        <svg {...common}>
          <path d="M3 4 H13 M8 4 V13 M6.5 13 H9.5" />
        </svg>
      );
    case "caption":
      return (
        <svg {...common}>
          <rect x="2" y="4" width="12" height="8" rx="1.5" />
          <path d="M4.5 8.5 H6.5 M8 8.5 H11" />
        </svg>
      );
    case "wave":
      return (
        <svg {...common}>
          <path d="M2 8 L3.5 5 L5 11 L6.5 4 L8 12 L9.5 6 L11 10 L12.5 7 L14 9" />
        </svg>
      );
    case "music":
      return (
        <svg {...common}>
          <circle cx="5" cy="12" r="1.6" />
          <circle cx="11.5" cy="10.5" r="1.6" />
          <path d="M6.6 12 V4 L13.1 2.5 V10.5" />
        </svg>
      );
    case "volume":
      return (
        <svg {...common} fill={stroke}>
          <path d="M3 6 H6 L9 3.5 V12.5 L6 10 H3 Z" stroke="none" />
          <path
            d="M11.5 6 q1.5 2 0 4"
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </svg>
      );
    case "wand":
      return (
        <svg {...common}>
          <path d="M3 13 L11 5" />
          <path d="M9.5 2.5 L10.5 3.5 M12.5 5.5 L13.5 6.5 M6.5 2 L7 3 M13 10 L13.5 11" />
        </svg>
      );
    case "grid":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="5" height="5" rx="1" />
          <rect x="9" y="2" width="5" height="5" rx="1" />
          <rect x="2" y="9" width="5" height="5" rx="1" />
          <rect x="9" y="9" width="5" height="5" rx="1" />
        </svg>
      );
    case "folder":
      return (
        <svg {...common}>
          <path d="M2 5 V12 a1 1 0 0 0 1 1 H13 a1 1 0 0 0 1 -1 V6 a1 1 0 0 0 -1 -1 H7.5 L6 3.5 H3 a1 1 0 0 0 -1 1 Z" />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path d="M8 2.5 L9.5 6 L13 6.5 L10.5 9 L11 12.5 L8 11 L5 12.5 L5.5 9 L3 6.5 L6.5 6 Z" />
        </svg>
      );
    case "archive":
      return (
        <svg {...common}>
          <rect x="2" y="3" width="12" height="3" rx="0.5" />
          <path d="M3 6 V13 H13 V6 M6.5 9 H9.5" />
        </svg>
      );
    case "image":
      return (
        <svg {...common}>
          <rect x="2" y="3" width="12" height="10" rx="1" />
          <circle cx="5.5" cy="6.5" r="1" />
          <path d="M2.5 11.5 L6 8.5 L9 11 L11.5 9 L13.5 11" />
        </svg>
      );
    case "film":
      return (
        <svg {...common}>
          <rect x="2" y="3" width="12" height="10" rx="1" />
          <path d="M2 6 H4 M2 10 H4 M12 6 H14 M12 10 H14 M4 3 V13 M12 3 V13" />
        </svg>
      );
    case "mic":
      return (
        <svg {...common}>
          <rect x="6" y="2" width="4" height="7" rx="2" />
          <path d="M4 8 a4 4 0 0 0 8 0 M8 12 V14 M6 14 H10" />
        </svg>
      );
    case "qr":
      return (
        <svg {...common}>
          <rect x="2" y="2" width="4" height="4" />
          <rect x="10" y="2" width="4" height="4" />
          <rect x="2" y="10" width="4" height="4" />
          <path d="M8 8 H10 M8 10 V13 M11 11 V14 M13 8 V11" />
        </svg>
      );
    case "cloud":
      return (
        <svg {...common}>
          <path d="M4 11 a3 3 0 0 1 0 -5 a4 4 0 0 1 7.5 1 a2.5 2.5 0 0 1 0.5 4.9 Z" />
        </svg>
      );
    case "phone":
      return (
        <svg {...common}>
          <rect x="4" y="1.5" width="8" height="13" rx="1.5" />
          <path d="M7 12.5 H9" />
        </svg>
      );
    case "mac":
      return (
        <svg {...common}>
          <rect x="1.5" y="3" width="13" height="8" rx="1" />
          <path d="M5.5 13.5 H10.5 M6 11 L5.5 13.5 M10 11 L10.5 13.5" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M3 8.5 L6.5 12 L13 4" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <path d="M4 4 L12 12 M12 4 L4 12" />
        </svg>
      );
    case "chev-r":
      return (
        <svg {...common}>
          <path d="M6 3 L11 8 L6 13" />
        </svg>
      );
    case "chev-l":
      return (
        <svg {...common}>
          <path d="M10 3 L5 8 L10 13" />
        </svg>
      );
    case "chev-d":
      return (
        <svg {...common}>
          <path d="M3 6 L8 11 L13 6" />
        </svg>
      );
    case "chev-u":
      return (
        <svg {...common}>
          <path d="M3 10 L8 5 L13 10" />
        </svg>
      );
    case "eye":
      return (
        <svg {...common}>
          <path d="M1.5 8 Q5 3 8 3 T14.5 8 Q11 13 8 13 T1.5 8 Z" />
          <circle cx="8" cy="8" r="1.8" />
        </svg>
      );
    case "lock":
      return (
        <svg {...common}>
          <rect x="3" y="7" width="10" height="7" rx="1" />
          <path d="M5 7 V5 a3 3 0 0 1 6 0 V7" />
        </svg>
      );
    case "crop":
      return (
        <svg {...common}>
          <path d="M4 1.5 V11 a1 1 0 0 0 1 1 H14" />
          <path d="M2 4 H10.5 a1 1 0 0 1 1 1 V14" />
        </svg>
      );
    case "speed":
      return (
        <svg {...common}>
          <path d="M2 11 a6 6 0 0 1 12 0" />
          <path d="M8 11 L11 5.5" />
          <circle cx="8" cy="11" r="0.8" fill={stroke} stroke="none" />
        </svg>
      );
    case "globe":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5.5" />
          <path d="M2.5 8 H13.5 M8 2.5 a8 8 0 0 1 0 11 a8 8 0 0 1 0 -11" />
        </svg>
      );
    case "kebab":
      return (
        <svg {...common} fill={stroke}>
          <circle cx="8" cy="3.5" r="1" stroke="none" />
          <circle cx="8" cy="8" r="1" stroke="none" />
          <circle cx="8" cy="12.5" r="1" stroke="none" />
        </svg>
      );
    case "mesh":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="2.5" />
          <circle cx="11" cy="5" r="2.5" />
          <circle cx="8" cy="11" r="2.5" />
        </svg>
      );
    case "auto":
      return (
        <svg {...common}>
          <path d="M3 13 L6 4 L9 13 M4 10 H8" />
          <path d="M11 4 V13" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common} fill={stroke}>
          <path d="M9 1 L3.5 9 H7.5 L6.5 15 L12.5 7 H8.5 Z" stroke="none" />
        </svg>
      );
    case "orbit":
      return (
        <svg {...common}>
          <ellipse cx="8" cy="8" rx="6" ry="2.5" transform="rotate(-25 8 8)" />
          <circle cx="12" cy="6" r="1.4" fill={stroke} stroke="none" />
        </svg>
      );
    case "layer":
      return (
        <svg {...common}>
          <path d="M8 2 L14 5.5 L8 9 L2 5.5 Z" />
          <path d="M2 8.5 L8 12 L14 8.5" />
          <path d="M2 11.5 L8 15 L14 11.5" />
        </svg>
      );
    case "settings":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="2" />
          <path d="M8 1.5 v2 M8 12.5 v2 M1.5 8 h2 M12.5 8 h2 M3.5 3.5 l1.4 1.4 M11.1 11.1 l1.4 1.4 M3.5 12.5 l1.4 -1.4 M11.1 4.9 l1.4 -1.4" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <circle cx="8" cy="5.5" r="2.5" />
          <path d="M3 14 a5 5 0 0 1 10 0" />
        </svg>
      );
    case "trash":
      return (
        <svg {...common}>
          <path d="M3 4 H13 M5.5 4 V2.5 H10.5 V4 M4.5 4 L5 13.5 a1 1 0 0 0 1 0.9 H10 a1 1 0 0 0 1 -0.9 L11.5 4" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M8 2 V11 M4.5 7.5 L8 11 L11.5 7.5 M3 14 H13" />
        </svg>
      );
    case "upload":
      return (
        <svg {...common}>
          <path d="M8 13 V4 M4.5 7.5 L8 4 L11.5 7.5 M3 2 H13" />
        </svg>
      );
    case "link":
      return (
        <svg {...common}>
          <path d="M7 9 a2.5 2.5 0 0 0 3.5 0 L13 6.5 a2.5 2.5 0 0 0 -3.5 -3.5 L8 4.5" />
          <path d="M9 7 a2.5 2.5 0 0 0 -3.5 0 L3 9.5 a2.5 2.5 0 0 0 3.5 3.5 L8 11.5" />
        </svg>
      );
    case "copy":
      return (
        <svg {...common}>
          <rect x="5" y="5" width="8" height="9" rx="1" />
          <path d="M3 11 V3 a1 1 0 0 1 1 -1 H10" />
        </svg>
      );
    case "send":
      return (
        <svg {...common}>
          <path d="M14 2 L2 7.5 L6.5 9 L8 13.5 Z" />
          <path d="M14 2 L6.5 9" />
        </svg>
      );
    case "chat":
      return (
        <svg {...common}>
          <path d="M2 4 a1 1 0 0 1 1 -1 H13 a1 1 0 0 1 1 1 V11 a1 1 0 0 1 -1 1 H6 L3 14 V12 H3 a1 1 0 0 1 -1 -1 Z" />
        </svg>
      );
    case "home":
      return (
        <svg {...common}>
          <path d="M2.5 8 L8 3 L13.5 8 V13 H10 V9.5 H6 V13 H2.5 Z" />
        </svg>
      );
    case "filter":
      return (
        <svg {...common}>
          <path d="M2 3 H14 L10 9 V13 L6 14 V9 Z" />
        </svg>
      );
    case "sort":
      return (
        <svg {...common}>
          <path d="M4 3 V13 M2 11 L4 13 L6 11" />
          <path d="M12 13 V3 M10 5 L12 3 L14 5" />
        </svg>
      );
    case "list":
      return (
        <svg {...common}>
          <path d="M5 4 H14 M5 8 H14 M5 12 H14 M2.5 4 H2.6 M2.5 8 H2.6 M2.5 12 H2.6" />
        </svg>
      );
    case "info":
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="6" />
          <path d="M8 7 V12 M8 4.5 V5" />
        </svg>
      );
    case "alert":
      return (
        <svg {...common}>
          <path d="M8 2 L14 13 H2 Z" />
          <path d="M8 6 V9.5 M8 11.5 V12" />
        </svg>
      );
    case "credit":
      return (
        <svg {...common}>
          <rect x="2" y="4" width="12" height="9" rx="1.5" />
          <path d="M2 7 H14 M4 10.5 H6 M8 10.5 H10" />
        </svg>
      );
    case "logout":
      return (
        <svg {...common}>
          <path d="M9 3 H4 a1 1 0 0 0 -1 1 V12 a1 1 0 0 0 1 1 H9" />
          <path d="M10 5 L13 8 L10 11 M13 8 H6" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <circle cx="8" cy="8" r="5" />
        </svg>
      );
  }
}
