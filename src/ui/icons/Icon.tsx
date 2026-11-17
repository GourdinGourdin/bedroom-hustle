import "./icons.css";
import { Glyph } from "./glyphs";
import type { GlyphName } from "./glyphs";

/** The colour families an icon can wear. Each maps to the token colours in tokens.css. */
export type IconTone = "blue" | "violet" | "green" | "gold" | "red" | "pink" | "grey";

/** An icon as data: which glyph, in which colour. */
export interface IconDef {
  glyph: GlyphName;
  tone: IconTone;
}

/** Shorthand for an icon table entry. */
export function icon(glyph: GlyphName, tone: IconTone): IconDef {
  return { glyph, tone };
}

export interface IconProps {
  icon: IconDef;
  /** The icon's width and height in CSS pixels. */
  size?: number;
  /**
   * "tile" sets the glyph on a softly tinted rounded square (item rows,
   * emblems); "bare" draws just the glyph in its colour (inline beside text).
   */
  variant?: "tile" | "bare";
  /** Text for screen readers; leave empty for a decorative icon. */
  label?: string;
  className?: string;
}

/** A game icon: a line glyph in one of the tone colours. */
export function Icon({ icon: { glyph, tone }, size = 20, variant = "bare", label, className }: IconProps) {
  const classes = ["icon", `icon-${variant}`, className].filter(Boolean).join(" ");
  // The size goes in a custom property, so a container's stylesheet can still resize the box.
  return (
    <span className={classes} data-tone={tone} style={{ ["--icon-size" as string]: `${size}px` }}>
      <Glyph name={glyph} size={variant === "tile" ? Math.round(size * 0.62) : size} label={label} />
    </span>
  );
}
