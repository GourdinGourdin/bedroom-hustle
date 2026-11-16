import { spriteWidth } from "../../art";
import type { PaletteKey, PixelSprite } from "../../art";

/**
 * The Office stage's pixel art as data, drawn at twice the grain of the first
 * version so people, desks and screens have real outlines. People use their
 * own legend letters so one drawing can be worn by many employees: `a`/`A`
 * hair, `e`/`E` skin, `m`/`M` shirt (main and shade), `h` headphones, `x`/`X`/`c`
 * the office chair. Wall art is drawn flat and sheared onto the isometric walls
 * with `shearSprite`; the bigger flat pieces (windows, whiteboard, signs) are
 * built by code so their proportions stay exact.
 */

/** One person's colours and haircut. */
export interface Look {
  hair: [PaletteKey, PaletteKey];
  skin: [PaletteKey, PaletteKey];
  shirt: [PaletteKey, PaletteKey];
  /** Which haircut, an index into the hair styles. */
  style: number;
}

/** Pads every row to the widest one, so a sprite is always a clean rectangle. */
function rect(rows: string[]): string[] {
  const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
  return rows.map((row) => row.padEnd(width, "."));
}

function dress(rows: string[], look: Look): PixelSprite {
  return {
    rows,
    legend: {
      a: look.hair[0],
      A: look.hair[1],
      e: look.skin[0],
      E: look.skin[1],
      m: look.shirt[0],
      M: look.shirt[1],
      h: "ink1",
      H: "ink4",
      x: "ink3",
      X: "ink2",
      c: "ink4",
      n: "blue0",
      N: "ink2",
    },
  };
}

// ---- People seen from behind, sitting at a desk and facing up-right ----

/** Back-of-head haircuts, ten rows each, sixteen wide. */
const HEADS_BACK: string[][] = [
  // Short.
  [
    ".....000000.....",
    "....0aaaaaa0....",
    "...0aaaaaaaa0...",
    "...0aaaaaaaA0...",
    "...0aaaaaaaA0...",
    "..0eaaaaaaAAe0..",
    "..0eAaaaaaAAe0..",
    "...0AAAaaAAA0...",
    "....0eAAAAe0....",
    ".....0eeeE0.....",
  ],
  // Long, down to the shoulders.
  [
    ".....000000.....",
    "....0aaaaaa0....",
    "...0aaaaaaaa0...",
    "...0aaaaaaaA0...",
    "..0aaaaaaaaAA0..",
    "..0aaaaaaaaAA0..",
    "..0aAaaaaaaAA0..",
    "..0aAaaaaaAAA0..",
    "..0AAAaaaaAAA0..",
    "...0AAAAAAAA0...",
  ],
  // A bun on top.
  [
    "......0000......",
    ".....0aaaA0.....",
    "....00AAAA00....",
    "...0aaaaaaaa0...",
    "...0aaaaaaaA0...",
    "..0eaaaaaaAAe0..",
    "..0eAaaaaaAAe0..",
    "...0AAAaaAAA0...",
    "....0eAAAAe0....",
    ".....0eeeE0.....",
  ],
  // Big curls.
  [
    "....00000000....",
    "...0aaaAaaaa0...",
    "..0aaAaaaAaaA0..",
    ".0aAaaaAaaaAaA0.",
    ".0aaaaAaaaAaAA0.",
    ".0aAaaaaAaaaAA0.",
    ".0AaaAaaaaAaAA0.",
    "..0AAaaAaaAAA0..",
    "...00AAAAAA00...",
    ".....0eeeE0.....",
  ],
  // A ponytail.
  [
    ".....000000.....",
    "....0aaaaaa0....",
    "...0aaaaaaaa0...",
    "...0aaaaaaaA0...",
    "...0aaaaaaaA0...",
    "..0eaaaaaaAAe0..",
    "..0eAaaAaaAAe0..",
    "...0AAAaAAAA0...",
    "....0e0aA0e0....",
    ".....00aA00.....",
  ],
];

/** The founder's head: headphones over short hair. */
const FOUNDER_HEAD = [
  ".....000000.....",
  "....0aaaaaa0....",
  "...0hhhhhhhh0...",
  "...0aaaaaaaA0...",
  "..00aaaaaaaA00..",
  ".0hhaaaaaaAAhh0.",
  ".0hHaaaaaaAAhh0.",
  "..00AAAaaAAA00..",
  "....0eAAAAe0....",
  "...00mmmmmm00...",
];

/** Shoulders, elbows and the chair back; two typing frames and an idle one. */
const BODIES_BACK: string[][] = [
  [
    "...00mmmmmm00...",
    "..0mmmmmmmmmM0..",
    ".0mmmmmmmmmmMM0.",
    ".0mmmmmmmmmmMM0.",
    "0mMmmmmmmmmmMM0.",
    "0mMmmmmmmmmmMM0.",
  ],
  [
    "...00mmmmmm00...",
    "..0mmmmmmmmmM0..",
    ".0mmmmmmmmmmMM0.",
    ".0mmmmmmmmmmMM0.",
    ".0mmmmmmmmmmMMm0",
    ".0mmmmmmmmmmMMm0",
  ],
  [
    "...00mmmmmm00...",
    "..0mmmmmmmmmM0..",
    ".0mmmmmmmmmmMM0.",
    ".0mmmmmmmmmmMM0.",
    ".0MmmmmmmmmmMM0.",
    ".0MmmmmmmmmmMM0.",
  ],
];

const CHAIR_BACK = [
  ".0M0xxxxxxxx0M0.",
  "..00xccccccx00..",
  "...0xxxxxxxx0...",
  "...0xXXXXXXx0...",
  "...0xxxxxxxx0...",
  "....00000000....",
  "......0XX0......",
  "......0XX0......",
  "...000XXXX000...",
  "..0X0......0X0..",
];

// ---- People seen from the front ----

/** A face and shoulders, for someone sitting behind a table that hides the rest. */
const SEATED_FRONT: string[][] = [
  [
    ".....000000.....",
    "....0aaaaaa0....",
    "...0aaaaaaaa0...",
    "...0aaeeeeaA0...",
    "..0eaeeeeeeAe0..",
    "..0ee0eeee0ee0..",
    "...0eeeeeeE0....",
    "...0eeeEEeeE0...",
    "....0eeeeee0....",
    ".....0eeeE0.....",
    "...00mmmmmm00...",
    "..0mmmmmmmmmM0..",
    ".0mmmmmmmmmmMM0.",
    ".0mmmmmmmmmmMM0.",
    "0mme0mmmmmm0eMm0",
    "0000000000000000",
  ],
  [
    ".....000000.....",
    "....0aaaaaa0....",
    "...0aaaaaaaa0...",
    "...0aaeeeeaA0...",
    "..0eaeeeeeeAe0..",
    "..0ee0eeee0ee0..",
    "...0eeeeeeE0....",
    "...0eee00eeE0...",
    "....0eeeeee0....",
    ".....0eeeE0.....",
    "...00mmmmmm00...",
    "..0mmmmmmmmmM0..",
    ".0mmmmmmmmmmMM0.",
    ".0mmmmmmmmmmMM0.",
    "0mmme0mmmm0emMm0",
    "0000000000000000",
  ],
];

const STANDING_HEAD = [
  "...000000...",
  "..0aaaaaa0..",
  ".0aaaaaaaA0.",
  ".0aaeeeeaA0.",
  ".0aeeeeeeA0.",
  ".0e0eeee0E0.",
  ".0eeeeeeeE0.",
  "..0eeEEee0..",
  "...0eeeE0...",
  "..0mmmmmmM0.",
  ".0mmmmmmmmM0",
  "0mmmmmmmmmM0",
];

const STANDING_ARMS: string[][] = [
  ["0mM0mmmmM0M0", "0mM0mmmmM0M0", "0mM0mmmmM0M0", "0eE0mmmmM0e0"],
  ["0mM0mmmmM00.", "0mM0mmmm0e90", "0mM0mmmmM090", "0eE0mmmmM00."],
];

const STANDING_LEGS = [
  ".00MMMMMMM0.",
  "..0nnnnnnN0.",
  "..0nnn0nnN0.",
  "..0nnn0nnN0.",
  "..0nnn0nnN0.",
  "..0nnn0nnN0.",
  "..0nnn0nnN0.",
  "..0nnn0nnN0.",
  ".00000.0000.",
];

const cache = new Map<string, PixelSprite>();

function dressed(kind: string, frame: number, look: Look, rows: () => string[]): PixelSprite {
  const key = `${kind}|${frame}|${look.hair.join()}|${look.skin.join()}|${look.shirt.join()}|${look.style}`;
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = dress(rect(rows()), look);
    cache.set(key, sprite);
  }
  return sprite;
}

/** An employee at a desk seen from behind; frames 0 and 1 type. */
export const seatedBack = (look: Look, frame: number) =>
  dressed("back", frame % 2, look, () => [
    ...HEADS_BACK[look.style % HEADS_BACK.length]!,
    ...BODIES_BACK[frame % 2]!,
    ...CHAIR_BACK,
  ]);

/** Someone sitting behind a table, facing the viewer; two talking frames. */
export const seatedFront = (look: Look, frame: number) => dressed("front", frame % 2, look, () => SEATED_FRONT[frame % 2]!);

/** The founder, in a hoodie and headphones: frames 0 and 1 type; frame 2 sits back, idle. */
export const founder = (look: Look, frame: number) =>
  dressed("founder", frame % 3, look, () => [...FOUNDER_HEAD, ...BODIES_BACK[frame % 3]!.slice(1), ...CHAIR_BACK]);

/** Someone standing, facing the viewer: frame 0 talking, frame 1 holding a mug. */
export const standing = (look: Look, frame: number) =>
  dressed("standing", frame % 2, look, () => [...STANDING_HEAD, ...STANDING_ARMS[frame % 2]!, ...STANDING_LEGS]);

export const FOUNDER_LOOK: Look = { hair: ["wood1", "wood0"], skin: ["skin2", "skin1"], shirt: ["violet2", "violet1"], style: 0 };

const HAIRS: [PaletteKey, PaletteKey][] = [
  ["wood0", "ink0"],
  ["ink1", "ink0"],
  ["gold3", "gold2"],
  ["gold1", "gold0"],
  ["wood1", "wood0"],
  ["red1", "red0"],
  ["paper1", "paper0"],
  ["wood2", "wood1"],
];
const SKINS: [PaletteKey, PaletteKey][] = [
  ["skin2", "skin1"],
  ["skin1", "skin0"],
  ["skin0", "wood0"],
];
const SHIRTS: [PaletteKey, PaletteKey][] = [
  ["blue2", "blue1"],
  ["green2", "green1"],
  ["red2", "red1"],
  ["paper2", "paper0"],
  ["gold2", "gold1"],
  ["pink2", "red1"],
  ["blue3", "blue2"],
  ["ink5", "ink4"],
  ["violet2", "violet1"],
];

/** A stable look for employee number `n`: varied, never random between frames. */
export function lookFor(n: number): Look {
  return {
    hair: HAIRS[(n * 5 + 3) % HAIRS.length]!,
    skin: SKINS[(n * 7 + 1) % SKINS.length]!,
    shirt: SHIRTS[(n * 4 + 2) % SHIRTS.length]!,
    style: (n * 3 + 1) % HEADS_BACK.length,
  };
}

/**
 * The sprite drawn flat, sheared onto an isometric wall: on the right-hand
 * wall (along x) each two columns step down one pixel going right; on the
 * left-hand wall (along y) they step down going left.
 */
export function shearSprite(sprite: PixelSprite, wall: "left" | "right"): PixelSprite {
  const width = spriteWidth(sprite);
  const extra = Math.floor((width - 1) / 2);
  const out = Array.from({ length: sprite.rows.length + extra }, () => Array<string>(width).fill("."));
  sprite.rows.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      const char = row[c]!;
      if (char === "." || char === " ") continue;
      const offset = wall === "right" ? Math.floor(c / 2) : Math.floor((width - 1 - c) / 2);
      out[r + offset]![c] = char;
    }
  });
  return { rows: out.map((row) => row.join("")), legend: sprite.legend };
}

// ---- Text: a 5x7 pixel font for counts and signs ----

const GLYPHS: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "^": ["00100", "01110", "10101", "00100", "00100", "00000", "00000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
};

/** The pixels of `text` in the 5x7 font, one column between letters. */
export function textPixels(text: string): { x: number; y: number }[] {
  const pixels: { x: number; y: number }[] = [];
  [...text].forEach((char, i) => {
    const glyph = GLYPHS[char];
    if (!glyph) return;
    glyph.forEach((row, y) => {
      for (let x = 0; x < 5; x++) if (row[x] === "1") pixels.push({ x: i * 6 + x, y });
    });
  });
  return pixels;
}

export const TEXT_HEIGHT = 7;
export const textWidth = (text: string) => Math.max(0, text.length * 6 - 1);

// ---- Flat wall art, built by code ----

/** A grid of characters to draw flat art into. */
class Canvas {
  readonly grid: string[][];
  constructor(
    readonly width: number,
    readonly height: number,
    fill = ".",
  ) {
    this.grid = Array.from({ length: height }, () => Array<string>(width).fill(fill));
  }
  set(x: number, y: number, char: string) {
    const row = this.grid[y];
    if (row && x >= 0 && x < this.width) row[x] = char;
  }
  get(x: number, y: number) {
    return this.grid[y]?.[x] ?? ".";
  }
  rect(x: number, y: number, w: number, h: number, char: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, char);
  }
  frame(x: number, y: number, w: number, h: number, char: string) {
    this.rect(x, y, w, 1, char);
    this.rect(x, y + h - 1, w, 1, char);
    this.rect(x, y, 1, h, char);
    this.rect(x + w - 1, y, 1, h, char);
  }
  line(x0: number, y0: number, x1: number, y1: number, char: string) {
    const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let s = 0; s <= steps; s++) this.set(Math.round(x0 + ((x1 - x0) * s) / steps), Math.round(y0 + ((y1 - y0) * s) / steps), char);
  }
  text(text: string, x: number, y: number, char: string) {
    for (const p of textPixels(text)) this.set(x + p.x, y + p.y, char);
  }
  sprite(legend?: PixelSprite["legend"]): PixelSprite {
    return { rows: this.grid.map((row) => row.join("")), legend };
  }
}

/** A tall window with the city outside: sky, a cloud, the sun and a skyline with lit windows. */
function buildWindow(): PixelSprite {
  const w = 48;
  const h = 46;
  const c = new Canvas(w, h);
  // Sky: pale at the top, deeper near the skyline.
  for (let y = 0; y < h; y++) c.rect(0, y, w, 1, y < 16 ? "C" : y < 28 ? "c" : "b");
  // The sun and a cloud.
  c.rect(35, 6, 4, 4, "u");
  c.rect(34, 7, 6, 2, "u");
  c.rect(7, 9, 9, 2, "9");
  c.rect(9, 7, 4, 2, "9");
  // Towers, each with a column of lit windows.
  const towers: [number, number, number][] = [
    [2, 26, 7],
    [10, 18, 6],
    [17, 30, 8],
    [26, 22, 7],
    [34, 28, 5],
    [40, 20, 8],
  ];
  for (const [x, top, tw] of towers) {
    c.rect(x, top, tw, h - top, "B");
    c.rect(x, top, 1, h - top, "n");
    for (let y = top + 2; y < h - 2; y += 3) for (let i = x + 2; i < x + tw - 1; i += 2) c.set(i, y, (i + y) % 5 === 0 ? "u" : "c");
  }
  // The frame and its mullions.
  c.frame(0, 0, w, h, "5");
  c.rect(w / 2 - 1, 0, 2, h, "5");
  c.rect(0, 22, w, 1, "5");
  c.rect(0, h - 1, w, 1, "4");
  return c.sprite();
}

/** The whiteboard: a chart going up and to the right, a to-do list and sticky notes. */
function buildWhiteboard(): PixelSprite {
  const c = new Canvas(52, 34, "9");
  c.frame(0, 0, 52, 32, "5");
  c.rect(0, 32, 52, 2, ".");
  c.rect(10, 32, 1, 2, "5");
  c.rect(41, 32, 1, 2, "5");
  // Axes, then the line going up and to the right.
  c.rect(4, 5, 1, 22, "3");
  c.rect(4, 26, 28, 1, "3");
  const points: [number, number][] = [
    [5, 24],
    [10, 22],
    [14, 23],
    [19, 18],
    [24, 15],
    [28, 8],
  ];
  for (let i = 1; i < points.length; i++) c.line(points[i - 1]![0], points[i - 1]![1], points[i]![0], points[i]![1], "r");
  c.line(28, 8, 26, 8, "r");
  c.line(28, 8, 28, 10, "r");
  // A to-do list: three ticked boxes.
  for (let k = 0; k < 3; k++) {
    c.frame(34, 5 + k * 6, 3, 3, "3");
    c.line(39, 6 + k * 6, 46 - k * 2, 6 + k * 6, "5");
    if (k < 2) c.set(35, 6 + k * 6, "g");
  }
  // Sticky notes.
  c.rect(35, 23, 5, 5, "y");
  c.rect(42, 22, 5, 5, "p");
  c.rect(35, 23, 5, 1, "o");
  c.rect(42, 22, 5, 1, "P");
  return c.sprite({ P: "pink2", p: "pink3" });
}

/** The company logo: a gold spark beside the letters "AI". */
function buildLogo(): PixelSprite {
  const c = new Canvas(40, 21);
  // The spark: a four-pointed star.
  const cx = 8;
  const cy = 10;
  for (let r = 0; r <= 8; r++) {
    const half = Math.max(0, Math.floor((8 - r) / 3));
    for (let d = -half; d <= half; d++) {
      c.set(cx + d, cy - r, "y");
      c.set(cx + d, cy + r, "y");
      c.set(cx - r, cy + d, "y");
      c.set(cx + r, cy + d, "y");
    }
  }
  c.rect(cx - 1, cy - 1, 3, 3, "u");
  // The letters, drawn twice as big as the font.
  for (const p of textPixels("AI")) c.rect(19 + p.x * 2, 3 + p.y * 2, 2, 2, "y");
  for (const p of textPixels("AI")) c.set(19 + p.x * 2, 3 + p.y * 2, "u");
  // An outline around everything lit.
  const lit = (x: number, y: number) => "yu".includes(c.get(x, y));
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (lit(x, y)) continue;
      if (lit(x - 1, y) || lit(x + 1, y) || lit(x, y - 1) || lit(x, y + 1)) c.set(x, y, "O");
    }
  }
  return c.sprite();
}

/** The meeting room's screen: this quarter's chart in a dark frame. */
function buildTv(): PixelSprite {
  const c = new Canvas(40, 26, "1");
  c.frame(0, 0, 40, 24, "0");
  c.rect(0, 24, 40, 2, ".");
  c.rect(19, 24, 2, 2, "0");
  const bars = [5, 8, 7, 11, 14, 18];
  bars.forEach((bh, i) => c.rect(4 + i * 5, 20 - bh, 3, bh, i === bars.length - 1 ? "g" : "b"));
  c.line(4, 13, 33, 3, "y");
  c.rect(1, 1, 38, 1, "2");
  return c.sprite();
}

/** A small wall shelf with a router: its lights blink in the scene. */
function buildRouter(): PixelSprite {
  const c = new Canvas(22, 14);
  c.rect(4, 0, 1, 5, "0");
  c.rect(17, 0, 1, 5, "0");
  c.rect(1, 5, 20, 5, "0");
  c.rect(2, 6, 18, 3, "2");
  c.rect(2, 6, 18, 1, "3");
  c.rect(0, 10, 22, 2, "w");
  c.rect(0, 11, 22, 1, "W");
  c.rect(3, 12, 1, 2, "W");
  c.rect(18, 12, 1, 2, "W");
  return c.sprite();
}

/** A neon sign: pink tubes on a dark board, with a soft glow. */
function buildNeon(text: string): PixelSprite {
  const pad = 5;
  const c = new Canvas(textWidth(text) + pad * 2, 7 + pad * 2, "1");
  const lit = textPixels(text).map((p) => ({ x: p.x + pad, y: p.y + pad }));
  for (const p of lit) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (c.get(p.x + dx, p.y + dy) === "1") c.set(p.x + dx, p.y + dy, "p");
  for (const p of lit) c.set(p.x, p.y, "P");
  c.frame(0, 0, c.width, c.height, "0");
  return c.sprite({ p: "pink2", P: "pink3" });
}

/** The stock ticker strip that appears with the IPO. */
function buildTicker(): PixelSprite {
  const text = "IPO ^+420%";
  const c = new Canvas(textWidth(text) + 8, 13, "1");
  c.frame(0, 0, c.width, c.height, "0");
  for (const p of textPixels(text)) c.set(p.x + 4, p.y + 3, p.x >= 24 ? "g" : "y");
  return c.sprite();
}

export const WINDOW: PixelSprite = buildWindow();
export const WHITEBOARD: PixelSprite = buildWhiteboard();
export const LOGO: PixelSprite = buildLogo();
export const TV: PixelSprite = buildTv();
export const ROUTER: PixelSprite = buildRouter();
/** The Series B neon sign: DISRUPT in pink tubes. */
export const NEON: PixelSprite = buildNeon("DISRUPT");
export const TICKER: PixelSprite = buildTicker();

// ---- Standing objects ----

/** A potted office plant. */
export const PLANT: PixelSprite = {
  rows: rect([
    "......0..0......",
    ".....0g00g0.....",
    "...00gg0gGg0.0..",
    "..0gggG0gGg00g0.",
    ".0ggGG0ggG0ggG0.",
    "0gggG0gggG0gGG0.",
    "0gGG0ggGG0gggG0.",
    ".0G0ggG0GgGgGG0.",
    "..0gGG0gGG0GG0g0",
    ".0gGG0GgG0ggG0G0",
    "0ggG0.0G0GgG00G0",
    "0GG0..0G00GG0.0.",
    ".00...0G0.00....",
    "....000G000.....",
    "...0wwwwwwwW0...",
    "...0tttttttt0...",
    "....0wwwwwW0....",
    "....0wwwwwW0....",
    "....0wwwwWW0....",
    ".....0wwwW0.....",
    ".....000000.....",
  ]),
};

/** A tall plant in a white pot. */
export const TALL_PLANT: PixelSprite = {
  rows: rect([
    "......00........",
    ".....0gg0.......",
    "....0gggG0..00..",
    "....0gGgG0.0gg0.",
    ".00..0GG0.0gggG0",
    "0gg0..0G0.0gGG0.",
    "0ggG0.0G0.0G00..",
    ".0gGG00G0.0G0...",
    "..0GG0GG00G0....",
    "...00.0GGG0..00.",
    "..00..0G00..0gg0",
    ".0gg0.0G0..0ggG0",
    "0ggGG00G0.0gGG0.",
    ".0GGG0GG00GG00..",
    "..000.0GGG00....",
    "......0G0.......",
    "......0G0.......",
    "...0000000000...",
    "...0999999990...",
    "....09999980....",
    "....09999880....",
    "....09999880....",
    ".....098880.....",
    ".....000000.....",
  ]),
};

/** A beanbag. */
export const BEANBAG: PixelSprite = {
  rows: rect([
    "......00000000......",
    "....00PPPPPPPP00....",
    "..00PPPPPPPPPPPP00..",
    ".0pPPPPPPPPPPPPPPp0.",
    "0ppPPPPPPPPPPPPPPpp0",
    "0ppPPPPPPPPPPPPPppp0",
    "0pppPPPPPPPPPPPpppQ0",
    "0ppppppppppppppppQQ0",
    ".0QppppppppppppQQQ0.",
    "..00QQQQQQQQQQQQ00..",
    "....000000000000....",
  ]),
  legend: { p: "red2", P: "red3", Q: "red1" },
};

/** The IPO bell on its stand. */
export const BELL: PixelSprite = {
  rows: rect([
    ".........00.........",
    "........0yy0........",
    ".......0yuyY0.......",
    "......0yuyyyY0......",
    ".....0yuyyyyyY0.....",
    ".....0yuyyyyyY0.....",
    "....0yuyyyyyyyY0....",
    "....0yuyyyyyyyY0....",
    "...0yuyyyyyyyyyY0...",
    "...0yyyyyyyyyyyY0...",
    "..0yyyyyyyyyyyyyY0..",
    "..0YYYYYYYYYYYYYo0..",
    "..000000000000000...",
    "........0o0.........",
    ".........0dd0.......",
    ".........0dd0.......",
    ".........0dd0.......",
    ".........0dd0.......",
    ".........0dd0.......",
    ".........0dd0.......",
    "......0000000000....",
    ".....0wwwwwwwwwW0...",
    ".....0WWWWWWWWWW0...",
    "......0000000000....",
  ]),
};

/** The espresso machine on the coffee bar. */
export const ESPRESSO: PixelSprite = {
  rows: rect([
    ".00000000000000.",
    "0666666666666660",
    "0655555555555560",
    "0650000000000560",
    "065011r11g110560",
    "0650000000000560",
    "0655555555555560",
    "0655500550055560",
    "065550.00.055560",
    "0655500..0055560",
    "06555......55560",
    "0655wwwwwwwww560",
    "0666666666666660",
    ".00000000000000.",
  ]),
};
