import { useId } from "react";
import { MARK_COLORS, MARK_STAR_PATH, MARK_TAIL_PATH, MARK_TILE } from "./mark";
import "./brand.css";

/** The game's name, as players see it. */
export const GAME_NAME = "AI Hustle";

/** The mark on its own: the violet tile with the rising sparkle. */
export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  const id = `${useId()}tile`;
  return (
    <svg
      className={["logo-mark", className].filter(Boolean).join(" ")}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={MARK_COLORS.tileTop} />
          <stop offset="1" stopColor={MARK_COLORS.tileBottom} />
        </linearGradient>
      </defs>
      <rect width={MARK_TILE.size} height={MARK_TILE.size} rx={MARK_TILE.radius} fill={`url(#${id})`} />
      <path d={MARK_TAIL_PATH} fill={MARK_COLORS.tail} />
      <path d={MARK_STAR_PATH} fill={MARK_COLORS.star} />
    </svg>
  );
}

/**
 * The full logo: the mark and the wordmark, "AI" in money gold and "Hustle"
 * in white. `size` is the wordmark's font size in pixels; the mark scales
 * with it.
 */
export function Logo({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <span
      className={["logo", className].filter(Boolean).join(" ")}
      style={{ fontSize: size }}
      role="img"
      aria-label={GAME_NAME}
    >
      <LogoMark size={Math.round(size * 1.35)} />
      <span className="logo-word" aria-hidden="true">
        <span className="logo-ai">AI</span> <span className="logo-hustle">Hustle</span>
      </span>
    </span>
  );
}
