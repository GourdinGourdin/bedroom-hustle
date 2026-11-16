/**
 * The game's one palette. Every colour on screen, in the panels and in the
 * pixel art, comes from here. The shell's CSS reads these same colours as
 * `--c-<name>` custom properties, set from this table at startup.
 *
 * Ramps go from dark (0) to light. Inks are the night-blue base of panels,
 * outlines and backgrounds; paper is text; the hues are for art and accents.
 */
export const PALETTE = {
  ink0: "#0b0a14",
  ink1: "#15132a",
  ink2: "#1f1c3b",
  ink3: "#2b2752",
  ink4: "#3c376b",
  ink5: "#575191",
  ink6: "#7d77b5",

  paper0: "#a7a3cf",
  paper1: "#d4d1ee",
  paper2: "#f6f3ff",

  green0: "#0f3f36",
  green1: "#1b7049",
  green2: "#33b061",
  green3: "#7fe08a",
  green4: "#d0f7b4",

  gold0: "#5e2e14",
  gold1: "#a65a1c",
  gold2: "#e8952b",
  gold3: "#ffcc4d",
  gold4: "#fff0a6",

  red0: "#46102a",
  red1: "#8f1f43",
  red2: "#e0405a",
  red3: "#ff8f8f",

  blue0: "#112456",
  blue1: "#1d4fa0",
  blue2: "#3a8eea",
  blue3: "#79cfff",
  blue4: "#c7f1ff",

  violet1: "#5b2d9e",
  violet2: "#9a5cf0",
  pink2: "#e8589f",
  pink3: "#ffa3cc",

  skin0: "#7a3f2c",
  skin1: "#c9805a",
  skin2: "#f2c39b",

  wood0: "#3f241b",
  wood1: "#6e412b",
  wood2: "#a2673f",
  wood3: "#d19a63",
} as const;

export type PaletteKey = keyof typeof PALETTE;

/** A palette colour as a number, the way PixiJS takes colours. */
export function paletteColor(key: PaletteKey): number {
  return Number.parseInt(PALETTE[key].slice(1), 16);
}

/**
 * Sets every palette colour on the page as a `--c-<name>` CSS custom
 * property, so the stylesheets use the same table as the art.
 */
export function applyPaletteToCss(root: HTMLElement = document.documentElement): void {
  for (const [key, value] of Object.entries(PALETTE)) {
    root.style.setProperty(`--c-${key}`, value);
  }
}
