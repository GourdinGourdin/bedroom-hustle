/**
 * The AI Hustle mark, drawn once here and used everywhere: a white AI
 * sparkle rising on a gold comet tail, on a violet tile. The same drawing is
 * the favicon (`public/favicon.svg`, kept identical by a test), the splash in
 * `index.html`, the top bar, the menu and the end screen.
 *
 * It is drawn on a 64-unit square and kept bold on purpose: at 16 px (a
 * browser tab) it must still read as "a white star going up".
 */

export const MARK_COLORS = {
  tileTop: "#8467ff",
  tileBottom: "#3159d6",
  tail: "#ffc94d",
  star: "#ffffff",
} as const;

/** The rounded tile. */
export const MARK_TILE = { size: 64, radius: 15 } as const;

/** The comet tail: a swoosh that tapers at both ends, rising from the bottom left and tucking under the star. */
export const MARK_TAIL_PATH = "M6 57C19 55 31 45 38 27C45 45 30 60 6 57Z";

/** A four-pointed sparkle centred on (cx, cy), with slightly full sides so it stays solid when small. */
export function sparklePath(cx: number, cy: number, r: number, fullness: number): string {
  const k = fullness;
  return (
    `M${cx} ${cy - r}` +
    `Q${cx + k} ${cy - k} ${cx + r} ${cy}` +
    `Q${cx + k} ${cy + k} ${cx} ${cy + r}` +
    `Q${cx - k} ${cy + k} ${cx - r} ${cy}` +
    `Q${cx - k} ${cy - k} ${cx} ${cy - r}Z`
  );
}

export const MARK_STAR_PATH = sparklePath(42, 22, 16.5, 2.5);

/**
 * The mark as a standalone SVG document. `idPrefix` keeps the gradient's id
 * unique when several marks share a page.
 */
export function markSvg({ size = 64, idPrefix = "ah" }: { size?: number; idPrefix?: string } = {}): string {
  const id = `${idPrefix}-tile`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">`,
    `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">`,
    `<stop offset="0" stop-color="${MARK_COLORS.tileTop}"/><stop offset="1" stop-color="${MARK_COLORS.tileBottom}"/>`,
    `</linearGradient></defs>`,
    `<rect width="64" height="64" rx="${MARK_TILE.radius}" fill="url(#${id})"/>`,
    `<path d="${MARK_TAIL_PATH}" fill="${MARK_COLORS.tail}"/>`,
    `<path d="${MARK_STAR_PATH}" fill="${MARK_COLORS.star}"/>`,
    `</svg>`,
  ].join("");
}
