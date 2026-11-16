import { DEFAULT_LEGEND, PALETTE } from "../../art";
import type { PaletteKey, PixelSprite } from "../../art";

/**
 * A tiny pixel-art rasteriser for the bedroom. The room is painted one art
 * pixel at a time into a palette-indexed bitmap, then shown through the
 * shared `PixelScene` as one texture. Pure data: no DOM, so it can be tested.
 *
 * Geometry is isometric in whole "units" (10 units to a metre): u runs
 * down-right along the right-hand wall, v runs down-left along the left-hand
 * wall, z is height. One unit is `2k` art pixels across and `k` down (`k` is
 * the projection's scale), so every edge is a clean 2:1 pixel staircase.
 */

const KEYS = Object.keys(PALETTE) as PaletteKey[];
const INDEX = new Map<PaletteKey, number>(KEYS.map((key, i) => [key, i + 1]));

export type Ink = PaletteKey | null | undefined;

export class Bitmap {
  readonly data: Uint8Array;
  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.data = new Uint8Array(width * height);
  }

  clear(): void {
    this.data.fill(0);
  }

  set(x: number, y: number, key: Ink): void {
    x = Math.floor(x);
    y = Math.floor(y);
    if (!key || x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    this.data[y * this.width + x] = INDEX.get(key)!;
  }

  get(x: number, y: number): PaletteKey | null {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return null;
    const index = this.data[y * this.width + x]!;
    return index === 0 ? null : KEYS[index - 1]!;
  }

  rect(x: number, y: number, w: number, h: number, key: Ink): void {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, key);
  }

  /** Writes the bitmap into RGBA pixels (for `ImageData`). Transparent stays transparent. */
  toRgba(out: Uint8Array | Uint8ClampedArray): void {
    for (let i = 0; i < this.data.length; i++) {
      const index = this.data[i]!;
      const o = i * 4;
      if (index === 0) {
        out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 0;
        continue;
      }
      const rgb = RGB[index - 1]!;
      out[o] = rgb[0];
      out[o + 1] = rgb[1];
      out[o + 2] = rgb[2];
      out[o + 3] = 255;
    }
  }
}

const RGB = KEYS.map((key) => {
  const value = Number.parseInt(PALETTE[key].slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255] as const;
});

/** A screen point on pixel seams: x is the boundary left of pixel x. */
export interface Point {
  x: number;
  y: number;
}

/** Where a unit position lands on screen. */
export interface Projection {
  ox: number;
  oy: number;
  /** Art pixels per unit, vertically (twice that across). */
  k: number;
  at(u: number, v: number, z?: number): Point;
}

export function projection(ox: number, oy: number, k = 1): Projection {
  return { ox, oy, k, at: (u, v, z = 0) => ({ x: ox + 2 * k * (u - v), y: oy + k * (u + v - z) }) };
}

/** True when the pixel's centre lies inside the convex polygon (any winding). */
function inside(points: readonly Point[], cx: number, cy: number): boolean {
  let sign = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i]!;
    const b = points[(i + 1) % points.length]!;
    const cross = (b.x - a.x) * (cy - a.y) - (b.y - a.y) * (cx - a.x);
    if (cross === 0) continue;
    const s = cross > 0 ? 1 : -1;
    if (sign === 0) sign = s;
    else if (s !== sign) return false;
  }
  return true;
}

function bounds(points: readonly Point[]) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return {
    x0: Math.floor(Math.min(...xs)),
    x1: Math.ceil(Math.max(...xs)),
    y0: Math.floor(Math.min(...ys)),
    y1: Math.ceil(Math.max(...ys)),
  };
}

/** Pixels whose centres fall inside the polygon, each given to `paint`. */
export function forEachPixel(points: readonly Point[], paint: (x: number, y: number) => void): void {
  const b = bounds(points);
  for (let y = b.y0; y < b.y1; y++) {
    for (let x = b.x0; x < b.x1; x++) if (inside(points, x + 0.5, y + 0.5)) paint(x, y);
  }
}

/** Plane coordinates of a pixel's centre on each kind of surface. */
export const planes = {
  /** On a horizontal surface at height z: (u, v). */
  floor(p: Projection, x: number, y: number, z = 0) {
    const X = (x + 0.5 - p.ox) / p.k;
    const Y = (y + 0.5 - p.oy) / p.k + z;
    return { u: (Y + X / 2) / 2, v: (Y - X / 2) / 2 };
  },
  /** On a surface facing +v (down-left on screen) at v: (u, z). */
  faceV(p: Projection, x: number, y: number, v: number) {
    const u = (x + 0.5 - p.ox) / p.k / 2 + v;
    return { u, z: u + v - (y + 0.5 - p.oy) / p.k };
  },
  /** On a surface facing +u (down-right on screen) at u: (v, z). */
  faceU(p: Projection, x: number, y: number, u: number) {
    const v = u - (x + 0.5 - p.ox) / p.k / 2;
    return { v, z: u + v - (y + 0.5 - p.oy) / p.k };
  },
};

/** Colours of a box. Fill functions get coordinates local to the box, in units. */
export interface Material {
  top: PaletteKey;
  /** The face looking down-left (+v). */
  left: PaletteKey;
  /** The face looking down-right (+u). */
  right: PaletteKey;
  /** Silhouette outline; `null` for none. Default ink0. */
  outline?: PaletteKey | null;
  /** The top face's rim where it meets a side: a highlight. Default: no rim. */
  rim?: PaletteKey;
  topFill?: (a: number, b: number) => Ink;
  leftFill?: (a: number, z: number) => Ink;
  rightFill?: (b: number, z: number) => Ink;
}

export interface Box {
  u: number;
  v: number;
  z?: number;
  w: number;
  d: number;
  h: number;
}

const TOP = 1;
const LEFT = 2;
const RIGHT = 3;

/**
 * A solid block: lit top, two shaded sides, a dark silhouette outline and a
 * highlight rim on the top's front edges. Fill functions add texture.
 */
export function drawBox(bmp: Bitmap, p: Projection, box: Box, m: Material): void {
  const z0 = box.z ?? 0;
  const z1 = z0 + box.h;
  const { u, v, w, d } = box;
  const u1 = u + w;
  const v1 = v + d;
  const top = [p.at(u, v, z1), p.at(u1, v, z1), p.at(u1, v1, z1), p.at(u, v1, z1)];
  const left = [p.at(u, v1, z0), p.at(u1, v1, z0), p.at(u1, v1, z1), p.at(u, v1, z1)];
  const right = [p.at(u1, v, z0), p.at(u1, v1, z0), p.at(u1, v1, z1), p.at(u1, v, z1)];
  const b = bounds([...top, ...left, ...right]);
  const bw = b.x1 - b.x0 + 2;
  const bh = b.y1 - b.y0 + 2;
  const mask = new Uint8Array(bw * bh);
  const at = (x: number, y: number) => {
    const i = x - b.x0 + 1;
    const j = y - b.y0 + 1;
    return i < 0 || j < 0 || i >= bw || j >= bh ? 0 : mask[j * bw + i]!;
  };
  for (let y = b.y0; y < b.y1; y++) {
    for (let x = b.x0; x < b.x1; x++) {
      const cx = x + 0.5;
      const cy = y + 0.5;
      const face = box.h > 0 && inside(left, cx, cy) && box.w > 0 ? LEFT : box.h > 0 && inside(right, cx, cy) && box.d > 0 ? RIGHT : inside(top, cx, cy) ? TOP : 0;
      mask[(y - b.y0 + 1) * bw + (x - b.x0 + 1)] = face;
    }
  }
  const outline = m.outline === undefined ? "ink0" : m.outline;
  for (let y = b.y0; y < b.y1; y++) {
    for (let x = b.x0; x < b.x1; x++) {
      const face = at(x, y);
      if (!face) continue;
      const n = [at(x - 1, y), at(x + 1, y), at(x, y - 1), at(x, y + 1)];
      if (outline && n.some((f) => f === 0)) {
        bmp.set(x, y, outline);
        continue;
      }
      if (face === TOP) {
        if (m.rim && (n[3] === LEFT || n[3] === RIGHT)) {
          bmp.set(x, y, m.rim);
          continue;
        }
        const c = planes.floor(p, x, y, z1);
        bmp.set(x, y, m.topFill?.(c.u - u, c.v - v) ?? m.top);
      } else if (face === LEFT) {
        const c = planes.faceV(p, x, y, v1);
        bmp.set(x, y, m.leftFill?.(c.u - u, c.z - z0) ?? m.left);
      } else {
        const c = planes.faceU(p, x, y, u1);
        bmp.set(x, y, m.rightFill?.(c.v - v, c.z - z0) ?? m.right);
      }
    }
  }
}

/** Common materials. */
export function material(
  top: PaletteKey,
  left: PaletteKey,
  right: PaletteKey,
  extra: Partial<Material> = {},
): Material {
  return { top, left, right, ...extra };
}

/**
 * Paints an image onto a wall, sheared to lie flat on it: `wall` "u" is the
 * right-hand wall (plane v = at), "v" the left-hand wall (plane u = at).
 * `from` is where the image's left column starts along the wall, `zTop` the
 * height of its top row. Each image pixel is one art pixel.
 */
export function drawOnWall(
  bmp: Bitmap,
  p: Projection,
  wall: "u" | "v",
  plane: number,
  from: number,
  zTop: number,
  sprite: PixelSprite,
): void {
  const width = sprite.rows.reduce((max, row) => Math.max(max, row.length), 0);
  const height = sprite.rows.length;
  // Screen columns covered, left to right.
  const xStart = wall === "u" ? p.ox + 2 * p.k * (from - plane) : p.ox + 2 * p.k * (plane - from) - width;
  for (let col = 0; col < width; col++) {
    const x = xStart + col;
    for (let y = 0; y < bmp.height; y++) {
      const c = wall === "u" ? planes.faceV(p, x, y, plane) : planes.faceU(p, x, y, plane);
      const row = Math.floor((zTop - c.z) * p.k);
      if (row < 0 || row >= height) continue;
      bmp.set(x, y, legendKey(sprite, sprite.rows[row]![col] ?? "."));
    }
  }
}

export function legendKey(sprite: PixelSprite, char: string): Ink {
  return sprite.legend && char in sprite.legend ? sprite.legend[char] : DEFAULT_LEGEND[char];
}

/** Draws a sprite with its top-left at (x, y); `swap` recolours characters. */
export function blit(
  bmp: Bitmap,
  sprite: PixelSprite,
  x: number,
  y: number,
  swap?: Readonly<Record<string, PaletteKey>>,
): void {
  sprite.rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const char = row[i]!;
      bmp.set(x + i, y + j, swap?.[char] ?? legendKey(sprite, char));
    }
  });
}

/** A small deterministic hash for texture noise. */
export function hash(a: number, b: number): number {
  let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
