import { Sprite, Texture } from "pixi.js";
import { PALETTE } from "./palette";
import type { PaletteKey } from "./palette";

/**
 * A piece of pixel art as data: rows of characters, one character per pixel,
 * each mapped to a palette colour by a legend ("." is transparent). Sprites
 * are drawn at one pixel per cell and scaled up with nearest-neighbour, so
 * they stay crisp at any size.
 *
 * ```ts
 * const coin: PixelSprite = { rows: [
 *   ".0000.",
 *   "0yyuy0",
 *   "0yYyy0",
 *   ".0000.",
 * ] };
 * ```
 */
export interface PixelSprite {
  rows: readonly string[];
  /** Extra or changed characters for this sprite, on top of `DEFAULT_LEGEND`. */
  legend?: Readonly<Record<string, PaletteKey | null>>;
}

/**
 * The characters every sprite can use without its own legend. Digits are the
 * ink ramp (0 darkest) then paper (7-9); letters are hues, lower case the
 * main tone, upper case the darker one.
 */
export const DEFAULT_LEGEND: Readonly<Record<string, PaletteKey | null>> = {
  ".": null,
  " ": null,
  "0": "ink0",
  "1": "ink1",
  "2": "ink2",
  "3": "ink3",
  "4": "ink4",
  "5": "ink5",
  "6": "ink6",
  "7": "paper0",
  "8": "paper1",
  "9": "paper2",
  g: "green2",
  G: "green1",
  h: "green3",
  H: "green0",
  j: "green4",
  y: "gold3",
  Y: "gold2",
  o: "gold1",
  O: "gold0",
  u: "gold4",
  r: "red2",
  R: "red1",
  q: "red3",
  Q: "red0",
  b: "blue2",
  B: "blue1",
  c: "blue3",
  C: "blue4",
  n: "blue0",
  v: "violet2",
  V: "violet1",
  p: "pink2",
  P: "pink3",
  s: "skin2",
  S: "skin1",
  k: "skin0",
  w: "wood2",
  W: "wood1",
  d: "wood0",
  t: "wood3",
};

export function spriteWidth(sprite: PixelSprite): number {
  return sprite.rows.reduce((max, row) => Math.max(max, row.length), 0);
}

export function spriteHeight(sprite: PixelSprite): number {
  return sprite.rows.length;
}

const canvases = new WeakMap<PixelSprite, HTMLCanvasElement>();
const textures = new WeakMap<PixelSprite, Texture>();
const dataUrls = new WeakMap<PixelSprite, string>();

/** The sprite drawn at one pixel per cell on a canvas. Cached per sprite. */
export function spriteCanvas(sprite: PixelSprite): HTMLCanvasElement {
  const cached = canvases.get(sprite);
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, spriteWidth(sprite));
  canvas.height = Math.max(1, spriteHeight(sprite));
  const context = canvas.getContext("2d");
  if (context) {
    sprite.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const char = row[x]!;
        const key = sprite.legend && char in sprite.legend ? sprite.legend[char] : DEFAULT_LEGEND[char];
        if (!key) continue;
        context.fillStyle = PALETTE[key];
        context.fillRect(x, y, 1, 1);
      }
    });
  }
  canvases.set(sprite, canvas);
  return canvas;
}

/** The sprite as a PixiJS texture with nearest-neighbour scaling. Cached per sprite. */
export function spriteTexture(sprite: PixelSprite): Texture {
  const cached = textures.get(sprite);
  if (cached) return cached;
  const texture = Texture.from(spriteCanvas(sprite), true);
  texture.source.scaleMode = "nearest";
  textures.set(sprite, texture);
  return texture;
}

/** A PixiJS sprite of the pixel sprite, placed at (x, y) in art pixels. */
export function makeSprite(sprite: PixelSprite, x = 0, y = 0): Sprite {
  const result = new Sprite(spriteTexture(sprite));
  result.position.set(x, y);
  return result;
}

/** The sprite as a PNG data URL, for `<img>` in the panels. Cached per sprite. */
export function spriteDataUrl(sprite: PixelSprite): string {
  const cached = dataUrls.get(sprite);
  if (cached) return cached;
  const url = spriteCanvas(sprite).toDataURL("image/png");
  dataUrls.set(sprite, url);
  return url;
}

/** The sprite mirrored left to right, for facing the other way. */
export function mirrorSprite(sprite: PixelSprite): PixelSprite {
  const width = spriteWidth(sprite);
  return {
    ...sprite,
    rows: sprite.rows.map((row) => row.padEnd(width, ".").split("").reverse().join("")),
  };
}

/** The sprite with some characters swapped for others, for colour variants. */
export function recolorSprite(sprite: PixelSprite, swaps: Record<string, PaletteKey | null>): PixelSprite {
  return { ...sprite, legend: { ...sprite.legend, ...swaps } };
}
