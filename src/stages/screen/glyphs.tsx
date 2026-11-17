import type { ReactNode } from "react";

/*
 * The Screen stage's icons: clean line glyphs on a 24-unit grid, drawn with
 * the current text colour, and app tiles (a rounded square with a gradient
 * behind a white glyph). They replace the pixel sprites the desktop used
 * before version three.
 */

export type GlyphName =
  | "claude"
  | "cards"
  | "code"
  | "cert"
  | "doc"
  | "folder"
  | "trash"
  | "pdf"
  | "email"
  | "formula"
  | "products"
  | "landing"
  | "shield"
  | "mug"
  | "headphones"
  | "ring"
  | "battery"
  | "bolt"
  | "gift"
  | "music"
  | "camera"
  | "send"
  | "bell"
  | "spade";

const PATHS: Record<GlyphName, ReactNode> = {
  // A soft eight-ray spark.
  claude: (
    <>
      <path d="M12 3.2v17.6M3.2 12h17.6M5.8 5.8l12.4 12.4M18.2 5.8 5.8 18.2" strokeWidth="2.6" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
    </>
  ),
  cards: (
    <>
      <rect x="3.5" y="5" width="10.5" height="14.5" rx="2.2" transform="rotate(-10 8.75 12.25)" />
      <rect x="9.5" y="4.5" width="10.5" height="14.5" rx="2.2" transform="rotate(8 14.75 11.75)" fill="currentColor" fillOpacity="0.18" />
      <path d="M15 9.4c-1.4 1.3-2.6 2.2-2.6 3.4a1.3 1.3 0 0 0 2.4.7l.2 1.6m0-5.7c1.4 1.3 2.6 2.2 2.6 3.4a1.3 1.3 0 0 1-2.4.7" strokeWidth="1.5" />
    </>
  ),
  code: (
    <>
      <path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.5 5l-3 14" />
    </>
  ),
  cert: (
    <>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21H11" />
      <path d="M14 3l5 5v2.5M14 3v5h5M8 9h3M8 12.5h5" />
      <circle cx="16" cy="15" r="3" />
      <path d="m14.4 17.6-.9 3.9 2.5-1.3 2.5 1.3-.9-3.9" />
    </>
  ),
  doc: (
    <>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
      <path d="M14 3v5h5M8.5 12.5h7M8.5 16h7M8.5 9h3" />
    </>
  ),
  folder: (
    <>
      <path d="M3 7.5V6a1.5 1.5 0 0 1 1.5-1.5h4.4l2 2.2h8.6A1.5 1.5 0 0 1 21 8.2v9.3a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z" />
      <path d="M3 9.5h18" />
    </>
  ),
  trash: (
    <>
      <path d="M4 6.5h16M9.5 6.5V4.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1.7M6 6.5l1 12.6a1.6 1.6 0 0 0 1.6 1.4h6.8a1.6 1.6 0 0 0 1.6-1.4l1-12.6M10 10.5v6M14 10.5v6" />
    </>
  ),
  pdf: (
    <>
      <path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8z" />
      <path d="M14 3v5h5M8.5 12h7M8.5 15h7M8.5 18h4" />
    </>
  ),
  email: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </>
  ),
  formula: (
    <>
      <rect x="3.5" y="4" width="17" height="16" rx="2" />
      <path d="M3.5 9h17M9.5 9v11M3.5 14.5h17" />
    </>
  ),
  products: (
    <>
      <path d="M12.6 3.5H19a1.5 1.5 0 0 1 1.5 1.5v6.4a1.5 1.5 0 0 1-.44 1.06l-7.6 7.6a1.5 1.5 0 0 1-2.12 0l-6.4-6.4a1.5 1.5 0 0 1 0-2.12l7.6-7.6a1.5 1.5 0 0 1 1.06-.44z" />
      <circle cx="16.5" cy="7.5" r="1.4" fill="currentColor" />
    </>
  ),
  landing: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 8.5h18M6 6.3h.01M8.5 6.3h.01M7 12.5h10M9 15.5h6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3.2 5 6v5.6c0 4.3 3 7.7 7 9.2 4-1.5 7-4.9 7-9.2V6z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  mug: (
    <>
      <path d="M5 8h11v7.5A4.5 4.5 0 0 1 11.5 20h-2A4.5 4.5 0 0 1 5 15.5zM16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
      <path d="M8.5 3.5c-.6.8.6 1.4 0 2.3M12 3.5c-.6.8.6 1.4 0 2.3" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3.5" y="14" width="4.5" height="6.5" rx="1.6" />
      <rect x="16" y="14" width="4.5" height="6.5" rx="1.6" />
    </>
  ),
  ring: (
    <>
      <circle cx="12" cy="10" r="6.5" />
      <circle cx="12" cy="10" r="3.2" />
      <path d="M12 16.5V21M9 21h6" />
    </>
  ),
  battery: (
    <>
      <rect x="2.5" y="7.5" width="17" height="9" rx="2.2" />
      <path d="M21.5 10.5v3" />
      <rect x="4.5" y="9.5" width="3" height="5" rx="0.8" fill="currentColor" stroke="none" />
    </>
  ),
  bolt: <path d="M13.2 2.8 5.5 13.2h6l-1 8 7.8-10.6h-6z" fill="currentColor" strokeWidth="1.2" />,
  gift: (
    <>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v7a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 19v-7M12 8v12.5" />
      <path d="M12 8c-1.2-3-5.6-4.4-5.6-1.6 0 1.4 2.2 1.6 5.6 1.6zm0 0c1.2-3 5.6-4.4 5.6-1.6 0 1.4-2.2 1.6-5.6 1.6z" />
    </>
  ),
  music: (
    <>
      <path d="M9 17.5V5.5l11-2v12" />
      <circle cx="6.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="15.5" r="2.5" />
    </>
  ),
  camera: (
    <>
      <rect x="3" y="6.5" width="13" height="11" rx="2.2" />
      <path d="m16 10.5 5-3v9l-5-3" />
    </>
  ),
  send: <path d="M12 19V5M6 11l6-6 6 6" strokeWidth="2.4" />,
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" />
      <path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  spade: <path d="M12 3.5c-3 3.4-7 5.8-7 9.4a3.6 3.6 0 0 0 6.2 2.5L10 20.5h4l-1.2-5.1A3.6 3.6 0 0 0 19 12.9c0-3.6-4-6-7-9.4z" fill="currentColor" stroke="none" />,
};

/** A line icon in the current text colour. */
export function Glyph({ name, size = 20, label, className }: { name: GlyphName; size?: number; label?: string; className?: string }) {
  return (
    <svg
      className={className ? `glyph ${className}` : "glyph"}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {PATHS[name]}
    </svg>
  );
}

/** Which gradient an app tile wears. */
export type TileTone = "claude" | "casino" | "code" | "cert" | "doc" | "folder" | "trash" | "gold" | "gig0" | "gig1" | "gig2" | "gig3" | "gig4" | "start";

/** An app tile: a rounded square with a soft gradient and a white glyph. */
export function AppTile({ glyph, tone, size = 44, className }: { glyph: GlyphName; tone: TileTone; size?: number; className?: string }) {
  return (
    <span className={["screen-tile", className].filter(Boolean).join(" ")} data-tone={tone} style={{ ["--tile" as string]: `${size}px` }} aria-hidden="true">
      <Glyph name={glyph} size={Math.round(size * 0.56)} />
    </span>
  );
}

/** Glyph for each microtask, by gig id; unknown ids get a document. */
export const GIG_GLYPHS: Record<string, GlyphName> = {
  pdf: "pdf",
  email: "email",
  formula: "formula",
  products: "products",
  landing: "landing",
};
