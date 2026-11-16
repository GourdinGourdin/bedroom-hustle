import type { PaletteKey, PixelSprite } from "../../art";
import { hash } from "./raster";

/**
 * Hand-drawn sprites for the bedroom, at the room's fine grain (one unit of
 * floor is 4 art pixels across). Upright things (the character, his chair,
 * agents, plant, lamp) are blitted straight onto the scene; posters and the
 * neon sign are painted onto the walls, sheared to lie flat on them.
 *
 * Legend: the shared one (`0` outline, `d`/`W`/`w` hair and wood, `s`/`S`/`k`
 * skin, `y`/`Y`/`o` the orange hoodie, `b`/`B`/`n` jeans).
 */

/** A sprite painted by a function of (x, y); `.` is transparent. */
function grid(width: number, height: number, paint: (x: number, y: number) => string, legend?: PixelSprite["legend"]): PixelSprite {
  const rows: string[] = [];
  for (let y = 0; y < height; y++) {
    let row = "";
    for (let x = 0; x < width; x++) row += paint(x, y) || ".";
    rows.push(row);
  }
  return legend ? { rows, legend } : { rows };
}

/** Rows with a block of rows swapped in, for animation frames. */
function withRows(rows: readonly string[], from: number, replace: readonly string[]): string[] {
  return rows.map((row, i) => (i >= from && i < from + replace.length ? replace[i - from]! : row));
}

// The character, seated, seen from his left: he faces right, towards the
// desk and its monitors. 32x45; both chairs share the same frame, so the
// chair and the character are blitted at the same spot.
const W = 32;
const pad = (rows: readonly string[]) => rows.map((row) => row.padEnd(W, ".").slice(0, W));
const HEAD = pad([
  "..........0000000",
  "........00WwwwwWW00",
  ".......0WWwwWWWWWWW0",
  "......0WWWWWWWWWWWWW0",
  "......0dWWWWWWWWWWWWW0",
  ".....0dWWWWWWWWWWWWWd0",
  ".....0dWWWWWWWddssssss0",
  ".....0ddWWWWWdsssssssss0",
  ".....0ddWWkkdsssss00sss0",
  ".....0dddkSSksssss0sssss0",
  "......0ddkSSkssssssssss0",
  "......0dddkkssssssssss0",
  ".......0ddd0ssssssSSS0",
  "........000.0ssssss00",
  "............0SSSS0",
]);
const BODY = pad([
  "........0ooo0SSSS0o0",
  ".......0oYYYo0000oYY0",
  "......0oYYYYYYYYYYYYY0",
  "......0oYYYYYYYYYYYYYY0",
  "......0oYYYYYyyyYYYYYY0",
  "......0oYYYYyYYYoYYYYYY0",
  "......0oYYYYyYYYoYYYYYY0",
  "......0oYYYYyYYYoYYYYYY0",
  "......0oYYYYyYYYooYYYYY0000000",
  "......0oYYYYyYYYYyyyyyyyyyyss0",
  "......0oYYYYYoooooooooooooss0",
  "......0oYYYYYYYY0000000000000",
  "......0oYYYYYYYYYY0",
  "......0ooYYYYYYYYY0",
  "......0ooooooooooo0",
]);
const LEGS = pad([
  "......0nBBBBBBBBBBBBBBBBBBBB0",
  "......0nBbbbbbbbbbbbbbbbbbBB0",
  "......0nBBBBBBBBBBBBBBBBBBBB0",
  "......0nnnnnnnnnnnnnnnnBBBBB0",
  ".......000000000000000nBBBB0",
  "......................0BBBB0",
  "......................0BBBB0",
  "......................0BBBB0",
  "......................0bBBB0",
  "......................0bBBn0",
  "......................0bBBn0",
  "......................0nnnn0",
  ".....................00000000000",
  ".....................08888888880",
  ".....................00000000000",
]);
const SEATED = [...HEAD, ...BODY, ...LEGS];

/** Typing: the hand on the keyboard taps up and down. */
export const CHARACTER_WORK: readonly PixelSprite[] = [
  { rows: SEATED },
  {
    rows: withRows(
      SEATED,
      22,
      pad([
        "......0oYYYYyYYYooYYYYY000000ss0",
        "......0oYYYYyYYYYyyyyyyyyyyyss0",
        "......0oYYYYYoooooooooooooo00",
      ]),
    ),
  },
];

/** Idle: slumped over his phone, waiting for something to do; its glow flickers. */
const IDLE_HEAD = withRows(HEAD, 8, pad([".....0ddWWkkdsssssssss0", ".....0dddkSSksssss00ssss0"]));
const IDLE_BODY = withRows(
  BODY,
  2,
  pad([
    "......0oYYYYYYYYYYYYY0000",
    "......0oYYYYYYYYYYYYY0cCc0",
    "......0oYYYYYyyyYYYY0cCCc0",
    "......0oYYYYyYYYoYYss0Ccc0",
    "......0oYYYYyYYYoYyss00000",
    "......0oYYYYyYYYyyoo0Y0",
    "......0oYYYYyYYyyoo0YY0",
    "......0oYYYYYyyoo0YYYY0",
    "......0oYYYYYoo0YYYYYY0",
    "......0oYYYYYYYYYYYYYY0",
  ]),
);
const IDLE = [...IDLE_HEAD, ...IDLE_BODY, ...LEGS];
export const CHARACTER_IDLE: readonly PixelSprite[] = [
  { rows: IDLE },
  { rows: IDLE.map((row) => row.replace(/c/g, "x").replace(/C/g, "c").replace(/x/g, "C")) },
];

/** The sprite row that rests on the chair's seat. */
export const SEAT_ROW = 33;
/** The sprite column under the middle of the seat. */
export const SEAT_COLUMN = 14;

/** The plain office chair, seen from the side: backrest on the left, seat, gas lift, star base. */
export const CHAIR_BASIC: PixelSprite = grid(W, 46, (x, y) => {
  // Backrest.
  if (y >= 14 && y <= 30 && x >= 2 && x <= 8) {
    if (y === 14 || y === 30 || x === 2 || x === 8) return "0";
    return x === 3 ? "6" : x === 7 ? "4" : "5";
  }
  // The post from the backrest to the seat.
  if (y > 30 && y < 34 && x >= 5 && x <= 8) return x === 6 || x === 7 ? "4" : "0";
  return chairBase(x, y, "6", "5", "4");
});

/** The gaming chair: tall red-and-black racing backrest with a headrest pillow. */
export const CHAIR_GAMING: PixelSprite = grid(W, 46, (x, y) => {
  if (y >= 2 && y <= 33 && x >= 1 && x <= 8) {
    if (y === 2 || x === 1 || x === 8) return "0";
    if (y >= 6 && y <= 9) return x === 2 ? "2" : "1"; // headrest pillow
    if (y === 5 || y === 10) return "0";
    if (x === 2) return "q";
    if (x === 3 || x === 7) return "R";
    return y % 5 === 0 ? "1" : "r";
  }
  return chairBase(x, y, "r", "1", "R");
});

function chairBase(x: number, y: number, top: string, side: string, post: string): string {
  // Seat cushion, under his thighs.
  if (y >= 33 && y <= 36 && x >= 3 && x <= 26) {
    if (y === 36 || x === 3 || x === 26 || y === 33) return "0";
    return y === 34 ? top : side;
  }
  // Gas lift.
  if (y > 36 && y < 41 && x >= 13 && x <= 16) return x === 13 || x === 16 ? "0" : post === "R" ? "2" : "4";
  // Star base and wheels.
  if (y >= 40 && y <= 42 && x >= 5 && x <= 25) return y === 41 && x > 5 && x < 25 ? "3" : "0";
  if (y === 43 && (x === 6 || x === 15 || x === 24)) return "0";
  if (y === 44 && (x === 5 || x === 7 || x === 14 || x === 16 || x === 23 || x === 25)) return "0";
  return ".";
}

/**
 * An agent: a little terminal on legs. `e` is its screen colour (one per
 * gig), `E` the screen's dark tone; frame 1 blinks and lights its antenna.
 */
const AGENT_ROWS = [
  "......00......",
  ".....0uu0.....",
  "......00......",
  ".000000000000.",
  "08999999999970",
  "09EEEEEEEEEE70",
  "09Ee0eeee0eE70",
  "09Ee0eeee0eE70",
  "09Eeeeeeeeee70",
  "09Eee0000eeE70",
  "09EEEEEEEEEE70",
  "08777777777760",
  ".000000000000.",
  "...05555550...",
  "..0566666650..",
  "..0555555550..",
  "...00....00...",
  "...00....00...",
];
export const AGENT: readonly PixelSprite[] = [
  { rows: AGENT_ROWS },
  {
    rows: withRows(AGENT_ROWS, 1, [".....0yy0....."]).map((row, i) =>
      i === 6 ? "09Eeeeeeeeee70" : i === 7 ? "09E00ee00eeE70" : row,
    ),
  },
];
export const AGENT_WIDTH = 14;
export const AGENT_HEIGHT = 18;

const LEAVES: readonly [number, number, number, number][] = [
  // centre x, centre y, radius x, radius y
  [12.5, 6, 3, 6],
  [6, 10, 5, 3],
  [19, 9, 5, 3],
  [8, 17, 6, 3],
  [18, 16, 6, 3],
  [12.5, 15, 3, 7],
  [4, 21, 4, 2.5],
  [21, 21, 4, 2.5],
  [12.5, 22, 5, 3],
];

/** A big leafy plant in a terracotta pot, still alive. Two frames sway. */
export const PLANT: readonly PixelSprite[] = [0, 1].map((sway) =>
  grid(
    26,
    38,
    (x, y) => {
      // Pot: a terracotta tub with a rim.
      if (y >= 25) {
        const inset = Math.floor((y - 25) / 4);
        const left = 6 + inset;
        const right = 19 - inset;
        if (x < left || x > right || y > 37) return ".";
        if (y === 37 || x === left || x === right || y === 25) return "0";
        if (y <= 27) return x < 9 ? "t" : x > 16 ? "O" : "T";
        return x < 9 ? "T" : x > 16 ? "O" : "o";
      }
      // Leaves: overlapping ovals fanning out from the stem, outlined.
      const leaf = leafAt(x, y, sway);
      if (leaf) return leaf;
      return ".";
    },
    { T: "gold1", t: "gold2", o: "gold1", O: "gold0" },
  ),
);

function leafAt(x: number, y: number, sway: number): string | null {
  let result: string | null = null;
  LEAVES.forEach(([cx, cy, rx, ry], i) => {
    const shift = sway && cy < 14 ? (i % 2 === 0 ? 1 : -1) : 0;
    const dx = (x + 0.5 - cx - shift) / rx;
    const dy = (y + 0.5 - cy) / ry;
    const d = dx * dx + dy * dy;
    if (d > 1.35) return;
    if (d > 1) {
      result ??= "0";
      return;
    }
    // A vein down the middle, light on the upper left, dark on the lower right.
    const vein = rx > ry ? Math.abs(y + 0.5 - cy) < 0.5 : Math.abs(x + 0.5 - cx - shift) < 0.5;
    result = vein ? "G" : dx + dy < -0.6 ? "h" : dx + dy > 0.7 ? "G" : "g";
  });
  return result;
}

/** A bedside lamp; `L` is the shade, lit. */
export const LAMP: PixelSprite = {
  rows: [
    "....0000....",
    "...0uuyy0...",
    "..0uyyyyY0..",
    "..0yyyyyY0..",
    ".0yyyyyyYo0.",
    ".0yyyyyyYo0.",
    "0YYYYYYYooo0",
    "000000000000",
    ".....0d0....",
    ".....0w0....",
    ".....0w0....",
    ".....0w0....",
    "....0wwd0...",
    "...0wwwwd0..",
    "...0000000..",
  ],
};

/** A mug of coffee going cold. */
export const MUG: PixelSprite = {
  rows: ["0000000..", "0dWWWd000", "0899980.0", "0899980.0", "0789870.0", "077777000", ".00000..."],
};

/** Steam, two frames. */
export const STEAM: readonly PixelSprite[] = [
  { rows: [".8.", "..8", "..8", ".8.", "8..", "8..", ".7."] },
  { rows: ["8..", ".8.", "..8", "..8", ".8.", "8..", "7.."] },
];

/** A poster of a rocket going to the moon, for the right-hand wall. 20x28. */
export const ROCKET_POSTER: PixelSprite = grid(20, 28, (x, y) => {
  if (x === 0 || y === 0 || x === 19 || y === 27) return "0";
  if (x === 1 || y === 1 || x === 18 || y === 26) return "9";
  // Caption strip: "TO THE MOON" as gold dashes.
  if (y >= 22) return y === 23 && x > 3 && x < 16 && x % 3 !== 0 ? "y" : y === 22 || y === 25 ? "n" : "n";
  // The moon, top right.
  const mx = x + 0.5 - 14.5;
  const my = y + 0.5 - 5.5;
  if (mx * mx + my * my < 9) return mx * mx + my * my < 2 && mx > 0 ? "8" : "9";
  // Rocket: nose cone, body with a porthole, fins, flame.
  const body = x >= 8 && x <= 11;
  if (y === 5 && (x === 9 || x === 10)) return "r";
  if (y === 6 && x >= 9 && x <= 10) return "r";
  if (y === 7 && body) return x === 8 || x === 11 ? "0" : "r";
  if (y >= 8 && y <= 16 && body) {
    if (x === 8 || x === 11) return "0";
    if (y >= 10 && y <= 11) return "c";
    return x === 9 ? "9" : "8";
  }
  if (y >= 14 && y <= 17 && (x === 6 || x === 7 || x === 12 || x === 13)) {
    if (y - 14 >= (x === 6 || x === 13 ? 1 : 0)) return "R";
  }
  if (y === 17 && body) return "0";
  if (y >= 18 && y <= 21 && x >= 9 - (y < 20 ? 1 : 0) + (y > 20 ? 1 : 0) && x <= 10 + (y < 20 ? 1 : 0) - (y > 20 ? 1 : 0)) {
    return y === 18 ? "u" : "y";
  }
  // Stars.
  if (hash(x, y * 7) < 0.06) return "9";
  return "n";
});

/** A framed chart whose line only goes up, for the right-hand wall. 26x20. */
export const CHART_POSTER: PixelSprite = grid(26, 20, (x, y) => {
  if (x === 0 || y === 0 || x === 25 || y === 19) return "0";
  if (x === 1 || y === 1 || x === 24 || y === 18) return "w";
  // Title strip.
  if (y === 3 && x >= 4 && x <= 13) return x % 4 === 3 ? "9" : "R";
  // Axes.
  if (x === 4 && y >= 5 && y <= 16) return "4";
  if (y === 16 && x >= 4 && x <= 21) return "4";
  // The line: flat, wobbly, then straight up to the top right, with an arrow.
  const lineY = (cx: number) => (cx < 10 ? 14 - (cx % 2) : cx < 16 ? 13 - (cx - 10) : 7 - (cx - 16) * 1.5);
  if (x >= 5 && x <= 20) {
    const ly = Math.round(lineY(x));
    if (y === ly || (x > 16 && y > ly && y <= Math.round(lineY(x - 1)))) return "G";
  }
  if ((x === 20 && y >= 3 && y <= 5) || (y === 3 && x >= 18 && x <= 20)) return "G";
  return "9";
});

/** A pink neon "AI" sign; `N` is the tube, lit or dim. 20x10. */
export const NEON_SIGN: PixelSprite = {
  rows: [
    "....NNNN.....NNNNNN.",
    "...N....N......N....",
    "..N......N.....N....",
    "..N......N.....N....",
    "..N......N.....N....",
    "..NNNNNNNN.....N....",
    "..N......N.....N....",
    "..N......N.....N....",
    "..N......N.....N....",
    "..N......N...NNNNNN.",
  ],
  legend: { N: "pink3" },
};

/** A gold coin with a bitcoin-ish B, stuck on the GPU crate. */
export const COIN: PixelSprite = {
  rows: ["..000..", ".0yyy0.", "0yuOyy0", "0yOyOy0", "0yuOyy0", ".0YYY0.", "..000.."],
  legend: { O: "gold1" },
};

/**
 * A 3x5 pixel font for numbers on screens and the agent counter. `#` is
 * lit. Covers digits, `x`, `+` and `%`.
 */
export const GLYPHS: Readonly<Record<string, readonly string[]>> = {
  "0": ["###", "#.#", "#.#", "#.#", "###"],
  "1": [".#.", "##.", ".#.", ".#.", "###"],
  "2": ["###", "..#", "###", "#..", "###"],
  "3": ["###", "..#", ".##", "..#", "###"],
  "4": ["#.#", "#.#", "###", "..#", "..#"],
  "5": ["###", "#..", "###", "..#", "###"],
  "6": ["###", "#..", "###", "#.#", "###"],
  "7": ["###", "..#", ".#.", ".#.", ".#."],
  "8": ["###", "#.#", "###", "#.#", "###"],
  "9": ["###", "#.#", "###", "..#", "###"],
  x: ["...", "#.#", ".#.", "#.#", "..."],
  "+": ["...", ".#.", "###", ".#.", "..."],
  "%": ["#.#", "..#", ".#.", "#..", "#.#"],
};

/** Paints `text` in the 3x5 font with its top-left at (x, y), one pixel between letters. */
export function drawText(set: (x: number, y: number, ink: PaletteKey) => void, text: string, x: number, y: number, ink: PaletteKey): void {
  [...text].forEach((char, i) => {
    const glyph = GLYPHS[char];
    if (!glyph) return;
    glyph.forEach((row, j) => {
      for (let k = 0; k < 3; k++) if (row[k] === "#") set(x + i * 4 + k, y + j, ink);
    });
  });
}

/** The width in pixels of `text` in the 3x5 font. */
export function textWidth(text: string): number {
  return text.length * 4 - 1;
}
