import { Graphics } from "pixi.js";
import { paletteColor } from "./palette";
import type { PaletteKey } from "./palette";

/**
 * Pixel-art isometric projection: the classic 2:1 diamond, where one tile is
 * `tileWidth` art pixels wide and half that high. Positions are in tiles: x
 * runs down-right, y runs down-left, z is height in art pixels.
 *
 * Use `iso.toScreen` to place sprites, `iso.depth` to sort them (draw lower
 * depth first), and `iso.tile` / `iso.box` for floors and simple blocks.
 */
export interface Iso {
  tileWidth: number;
  tileHeight: number;
  /** Where tile (0, 0, 0) lands in the scene, in art pixels. */
  origin: { x: number; y: number };
  /** The art-pixel position of a tile position, snapped to whole pixels. */
  toScreen(x: number, y: number, z?: number): { x: number; y: number };
  /** A sort key: things with a higher depth are drawn in front. */
  depth(x: number, y: number, z?: number): number;
  /** Fills one floor tile (a diamond) at (x, y). */
  tile(g: Graphics, x: number, y: number, color: PaletteKey, z?: number): void;
  /**
   * A block standing on (x, y) covering `w` by `d` tiles and `h` art pixels
   * high: a lit top and two shaded sides, outlined in the darkest ink.
   */
  box(
    g: Graphics,
    at: { x: number; y: number; z?: number },
    size: { w: number; d: number; h: number },
    colors: { top: PaletteKey; left: PaletteKey; right: PaletteKey; outline?: PaletteKey },
  ): void;
}

export function createIso(tileWidth: number, origin: { x: number; y: number }): Iso {
  const tileHeight = tileWidth / 2;
  const toScreen = (x: number, y: number, z = 0) => ({
    x: Math.round(origin.x + ((x - y) * tileWidth) / 2),
    y: Math.round(origin.y + ((x + y) * tileHeight) / 2 - z),
  });
  const poly = (points: { x: number; y: number }[]) => points.flatMap((p) => [p.x, p.y]);

  return {
    tileWidth,
    tileHeight,
    origin,
    toScreen,
    depth: (x, y, z = 0) => (x + y) * 1000 + z,
    tile(g, x, y, color, z = 0) {
      g.poly(poly([toScreen(x, y, z), toScreen(x + 1, y, z), toScreen(x + 1, y + 1, z), toScreen(x, y + 1, z)])).fill(
        paletteColor(color),
      );
    },
    box(g, at, size, colors) {
      const z0 = at.z ?? 0;
      const z1 = z0 + size.h;
      const { x, y } = at;
      const x1 = x + size.w;
      const y1 = y + size.d;
      // Lower-left face: along x, on the front y edge.
      g.poly(poly([toScreen(x, y1, z0), toScreen(x1, y1, z0), toScreen(x1, y1, z1), toScreen(x, y1, z1)])).fill(
        paletteColor(colors.left),
      );
      // Lower-right face: along y, on the front x edge.
      g.poly(poly([toScreen(x1, y, z0), toScreen(x1, y1, z0), toScreen(x1, y1, z1), toScreen(x1, y, z1)])).fill(
        paletteColor(colors.right),
      );
      const top = poly([toScreen(x, y, z1), toScreen(x1, y, z1), toScreen(x1, y1, z1), toScreen(x, y1, z1)]);
      g.poly(top).fill(paletteColor(colors.top));
      if (colors.outline) {
        const outline = paletteColor(colors.outline);
        g.poly(
          poly([
            toScreen(x, y, z1),
            toScreen(x1, y, z1),
            toScreen(x1, y, z0),
            toScreen(x1, y1, z0),
            toScreen(x, y1, z0),
            toScreen(x, y1, z1),
          ]),
        ).stroke({ color: outline, width: 1, alignment: 1 });
      }
    },
  };
}
