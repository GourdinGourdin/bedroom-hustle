import { Glyph } from "../../ui/icons";
import type { GlyphName } from "../../ui/icons";

/*
 * The Screen stage's app tiles: a rounded square with a gradient behind a
 * white glyph from the game's shared icon set (src/ui/icons).
 */

export { Glyph };
export type { GlyphName };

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
