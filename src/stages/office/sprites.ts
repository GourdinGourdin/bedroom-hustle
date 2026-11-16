import { spriteWidth } from "../../art";
import type { PaletteKey, PixelSprite } from "../../art";

/**
 * The Office stage's pixel art as data. People use their own legend letters
 * so one drawing can be worn by many employees: `a`/`A` hair, `e`/`E` skin,
 * `m`/`M` shirt (main and shade), `h` headphones. Wall art is drawn flat and
 * sheared onto the isometric walls with `shearSprite`.
 */

/** One person's colours: hair, skin and shirt, each a main tone and a shade. */
export interface Look {
  hair: [PaletteKey, PaletteKey];
  skin: [PaletteKey, PaletteKey];
  shirt: [PaletteKey, PaletteKey];
}

function dress(sprite: PixelSprite, look: Look): PixelSprite {
  return {
    rows: sprite.rows,
    legend: {
      a: look.hair[0],
      A: look.hair[1],
      e: look.skin[0],
      E: look.skin[1],
      m: look.shirt[0],
      M: look.shirt[1],
      h: "ink1",
      x: "ink2",
      X: "ink1",
    },
  };
}

/** A person at a desk seen from behind, facing up-right; two typing frames. */
const SEATED_BACK: PixelSprite[] = [
  {
    rows: [
      "...00000...",
      "..0aaaaa0..",
      ".0aaaaaaA0.",
      ".0aaaaaaA0.",
      ".0AaaaaAA0.",
      "..0AAAAA00.",
      "..00eEE0e0.",
      ".0mmmmmmM0.",
      "0mmmmmmmmM0",
      "0mmmmmmmmM0",
      "0Mmmmmmmmm0",
      "0xMmmmmmMx0",
      "0xxxxxxxxx0",
      "0xXXXXXXXx0",
      ".0xxxxxxx0.",
      "....0X0....",
      "...0X0X0...",
      "..0.....0..",
    ],
  },
  {
    rows: [
      "...00000...",
      "..0aaaaa0..",
      ".0aaaaaaA0.",
      ".0aaaaaaA0.",
      ".0AaaaaAA0.",
      "..0AAAAA0..",
      ".0e0eEE00..",
      ".0mmmmmmM0.",
      "0mmmmmmmmM0",
      "0mmmmmmmmM0",
      "0mmmmmmmmM0",
      "0xMmmmmmMx0",
      "0xxxxxxxxx0",
      "0xXXXXXXXx0",
      ".0xxxxxxx0.",
      "....0X0....",
      "...0X0X0...",
      "..0.....0..",
    ],
  },
];

/** A person at a desk seen from the front, facing down-left; the desk hides the rest. */
const SEATED_FRONT: PixelSprite[] = [
  {
    rows: [
      "...00000...",
      "..0aaaaa0..",
      ".0aaaaaaa0.",
      ".0aaeeeaaA0",
      ".0ae0ee0eA0",
      ".0eeeeeeeA0",
      "..0eeEEe0A0",
      "...0eEE00..",
      ".00mmmmmM0.",
      "0mmmmmmmmM0",
      "0mmmmmmmmM0",
      "0mmMmmmmMM0",
      "0e0mmmmm0e0",
      "0000000000.",
    ],
  },
  {
    rows: [
      "...00000...",
      "..0aaaaa0..",
      ".0aaaaaaa0.",
      ".0aaeeeaaA0",
      ".0ae0ee0eA0",
      ".0eeeeeeeA0",
      "..0eeEEe0A0",
      "...0eEE00..",
      ".00mmmmmM0.",
      "0mmmmmmmmM0",
      "0mmmmmmmmM0",
      "0emMmmmmMe0",
      "000mmmmm000",
      "..0000000..",
    ],
  },
];

/** The founder: hoodie and headphones, from behind; typing frames and leaning back. */
const FOUNDER: PixelSprite[] = [
  {
    rows: [
      "...00000...",
      "..0aaaaa0..",
      ".0haaaaaah0",
      ".0haaaaaah0",
      "0hhAaaaAhh0",
      "0hh0AAA0hh0",
      ".00mmmmm00.",
      ".0mMMMMMm0.",
      "0mmmMMMmmM0",
      "0mmmmmmmmM0",
      "0Mmmmmmmmm0",
      "0xMmmmmmMx0",
      "0xxxxxxxxx0",
      "0xXXXXXXXx0",
      ".0xxxxxxx0.",
      "....0X0....",
      "...0X0X0...",
      "..0.....0..",
    ],
  },
  {
    rows: [
      "...00000...",
      "..0aaaaa0..",
      ".0haaaaaah0",
      ".0haaaaaah0",
      "0hhAaaaAhh0",
      "0hh0AAA0hh0",
      "0e0mmmmm00.",
      ".0mMMMMMm0.",
      "0mmmMMMmmM0",
      "0mmmmmmmmM0",
      "0mmmmmmmmM0",
      "0xMmmmmmMx0",
      "0xxxxxxxxx0",
      "0xXXXXXXXx0",
      ".0xxxxxxx0.",
      "....0X0....",
      "...0X0X0...",
      "..0.....0..",
    ],
  },
  {
    rows: [
      "...........",
      "...00000...",
      "..0aaaaa0..",
      ".0haaaaaah0",
      ".0haaaaaah0",
      "0hhAaaaAhh0",
      "0hh0AAA0hh0",
      ".00mmmmm00.",
      "0mmMMMMMmM0",
      "0mmmMMMmmM0",
      "0Mmmmmmmmm0",
      "0xMmmmmmMx0",
      "0xxxxxxxxx0",
      "0xXXXXXXXx0",
      ".0xxxxxxx0.",
      "....0X0....",
      "...0X0X0...",
      "..0.....0..",
    ],
  },
];

/** A person standing, three-quarter view facing down-left; two frames (talking, gesturing). */
const STANDING: PixelSprite[] = [
  {
    rows: [
      "..00000..",
      ".0aaaaa0.",
      "0aaaaaaA0",
      "0aeeeaaA0",
      "0e0ee0eA0",
      "0eeeeeeA0",
      ".0eEEe00.",
      "..0eE0...",
      ".0mmmmM0.",
      "0mmmmmmM0",
      "0mmmmmmM0",
      "0emmmmMe0",
      "0e0mmM0e0",
      ".00MMM00.",
      ".0nnnnn0.",
      ".0nn0nn0.",
      ".0nn0nn0.",
      ".0nn0nn0.",
      ".000.000.",
    ],
  },
  {
    rows: [
      "..00000..",
      ".0aaaaa0.",
      "0aaaaaaA0",
      "0aeeeaaA0",
      "0e0ee0eA0",
      "0eeeeeeA0",
      ".0e00e00.",
      "..0eE0.0e",
      ".0mmmmM0e",
      "0mmmmmmM0",
      "0mmmmmmM0",
      "0emmmmM00",
      "0e0mmM0..",
      ".00MMM00.",
      ".0nnnnn0.",
      ".0nn0nn0.",
      ".0nn0nn0.",
      ".0nn0nn0.",
      ".000.000.",
    ],
  },
];

const cache = new Map<string, PixelSprite>();

function dressed(kind: string, frames: PixelSprite[], frame: number, look: Look): PixelSprite {
  const key = `${kind}|${frame}|${look.hair.join()}|${look.skin.join()}|${look.shirt.join()}`;
  let sprite = cache.get(key);
  if (!sprite) {
    sprite = dress(frames[frame % frames.length]!, look);
    cache.set(key, sprite);
  }
  return sprite;
}

export const seatedBack = (look: Look, frame: number) => dressed("back", SEATED_BACK, frame, look);
export const seatedFront = (look: Look, frame: number) => dressed("front", SEATED_FRONT, frame, look);
/** Frames 0 and 1 type; frame 2 leans back, idle. */
export const founder = (look: Look, frame: number) => dressed("founder", FOUNDER, frame, look);
export const standing = (look: Look, frame: number) => dressed("standing", STANDING, frame, look);

export const FOUNDER_LOOK: Look = { hair: ["wood1", "wood0"], skin: ["skin2", "skin1"], shirt: ["violet2", "violet1"] };

const HAIRS: [PaletteKey, PaletteKey][] = [
  ["wood0", "ink0"],
  ["ink1", "ink0"],
  ["gold3", "gold2"],
  ["gold1", "gold0"],
  ["wood1", "wood0"],
  ["red1", "red0"],
  ["paper1", "paper0"],
  ["blue1", "blue0"],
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
  ["ink4", "ink3"],
  ["green3", "green2"],
];

/** A stable look for employee number `n`: varied, never random between frames. */
export function lookFor(n: number): Look {
  return {
    hair: HAIRS[(n * 5 + 3) % HAIRS.length]!,
    skin: SKINS[(n * 7 + 1) % SKINS.length]!,
    shirt: SHIRTS[(n * 4 + 2) % SHIRTS.length]!,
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

/** A window with the city outside: sky, sun and a skyline. */
export const WINDOW: PixelSprite = {
  rows: [
    "5555555555555555555555555555555",
    "5CCCCCCCCCCCCCCC5CCCCCCCCCCCCC5",
    "5CCCCCCCCCCCCCCC5CCCCCCCCuuCCC5",
    "5CCC99CCCCCCCCCC5CCCCCCCuuuuCC5",
    "5CC9999CCCCCCCCC5CCCCCCCuuuuCC5",
    "5CCCCCCCCCCCCCCC5CCCCCCCCuuCCC5",
    "5ccCCCCCCCCCCCCC5CCCCCCCCCCCCC5",
    "5cccccCCCCCCCccc5ccCCCCCCCCCcc5",
    "5cccccccccccccc6566cccccccccccc5",
    "5cccccccccccc666566cccccccccccc5",
    "5ccccccbbccccc66566cccccbbccccc5",
    "5ccccccbbccccc6656bbccccbbccccc5",
    "5cccbbbbbccbccc656bbccccbbbbccc5",
    "5cccbcbcbccbbcc656cbbbccbcbbccc5",
    "5cccbbbbbcbbbbc656cbcbccbbbbbcc5",
    "5bbcbcbcbcbcbbb656cbbbbcbcbbbbb5",
    "5bbbbbbbbbbbbbb656bbcbbbbbbbbbb5",
    "5BbBBbBBbBBBBbB5BBBBBBbBBBBbBBB5",
    "5BBBBBBBBBBBBBB5BBBBBBBBBBBBBBB5",
    "5555555555555555555555555555555",
    "4444444444444444444444444444444",
  ],
};

/** The whiteboard: a chart going up and to the right, and sticky notes. */
export const WHITEBOARD: PixelSprite = {
  rows: [
    "5555555555555555555555555555",
    "5999999999999999999999999995",
    "5999999999999999999999r99995",
    "59399999999999999999r999yy95",
    "5939999999999999999r9999yy95",
    "593999999999999999r999999995",
    "59399999999999999r9999999995",
    "5939999999999999r99999999995",
    "593999999999999r999999pp9995",
    "59399999999999r9999999pp9995",
    "5939999999rrrr99999999999995",
    "593999rrrr99999999b9b9999995",
    "593rrr9999999999999999999995",
    "5933333333333333333999999995",
    "5999999999999999999999999995",
    "5555555555555555555555555555",
    "...........5....5...........",
  ],
};

/** The company logo: a gold spark beside the letters "AI". */
export const LOGO: PixelSprite = {
  rows: [
    "......0.....................",
    ".....0y0....................",
    ".....0y0.....00000...000000.",
    "....0yyy0...0yyyyy0..0yyyy0.",
    "..00yyuyy00.0yy0yy0..00yy00.",
    "00yyyuuuyyy00yy0yy0...0yy0..",
    "..00yyuyy00.0yyyyy0...0yy0..",
    "....0yyy0...0yy0yy0...0yy0..",
    ".....0y0....0yy0yy0..00yy00.",
    ".....0y0....0yy0yy0..0yyyy0.",
    "......0.....000.000..000000.",
  ],
};

/** The meeting room's screen: a chart in a dark frame. */
export const TV: PixelSprite = {
  rows: [
    "00000000000000000000",
    "01111111111111111110",
    "0111111111111111g110",
    "011111111111111g1110",
    "01111111111g11g11110",
    "0111111111g1gg111110",
    "011111g11g1111111110",
    "01111g1gg11111111110",
    "0111g1111111111yyy10",
    "011g11111111111yyy10",
    "01111111111111111110",
    "00000000000000000000",
    ".........00.........",
  ],
};

/** A small wall shelf with a router: its lights blink in the scene. */
export const ROUTER: PixelSprite = {
  rows: [
    ".0.......0.",
    ".0.......0.",
    ".0.......0.",
    "00000000000",
    "02222222220",
    "02222222220",
    "00000000000",
    "ddddddddddd",
    ".d.......d.",
  ],
};

/** A potted office plant. */
export const PLANT: PixelSprite = {
  rows: [
    "....0..0....",
    "...0g00g0...",
    ".000gg0g0.0.",
    "0ggg0gg0g0g0",
    "0Gggg0g0gg0.",
    ".0GGg0g0gG0.",
    "0gg0Gg0gG0g0",
    "0Ggg0GgGg0G0",
    ".0GGG0G0GG0.",
    "..000G0G00..",
    "..00000000..",
    "..0wwwwww0..",
    "...0wwwW0...",
    "...0WwwW0...",
    "...0WWWW0...",
    "....0000....",
  ],
};

/** A tall plant in a white pot. */
export const TALL_PLANT: PixelSprite = {
  rows: [
    ".....00.....",
    "....0gg0....",
    "...0ggG0.0..",
    "..0gg0G00g0.",
    ".0gG0.0Ggg0.",
    "0gG0..0GG0..",
    ".00.0.0G0.0.",
    "...0g00G00g0",
    "..0gG0.G0gG0",
    "..0G0..G0G0.",
    "...0...G00..",
    "..00000000..",
    "..09999990..",
    "...099980...",
    "...088880...",
    "....0000....",
  ],
};

/** A beanbag. */
export const BEANBAG: PixelSprite = {
  rows: [
    "....00000....",
    "..00ppppp00..",
    ".0ppPPPPPpp0.",
    "0pPPPPPPPPPp0",
    "0pPPPPPPPPpp0",
    "0ppPPPPPPppp0",
    ".0ppppppppp0.",
    "..000000000..",
  ],
  legend: { p: "red2", P: "red3" },
};

/** The IPO bell on its stand. */
export const BELL: PixelSprite = {
  rows: [
    "......00......",
    ".....0yy0.....",
    "....0yyyY0....",
    "...0yuyyyY0...",
    "...0yuyyyY0...",
    "..0yuyyyyyY0..",
    "..0yyyyyyyY0..",
    ".0yyyyyyyyyY0.",
    "00000000000000",
    "......0YY0....",
    "......0dd0....",
    "......0dd0....",
    "......0dd0....",
    "......0dd0....",
    "....00000000..",
    "...0wwwwwwww0.",
    "...0WWWWWWWW0.",
    "....00000000..",
  ],
};

/** A cardboard moving box, while the office is still being moved into. */
export const BOX: PixelSprite = {
  rows: [
    "....000000....",
    "..00tttttt00..",
    "00ttttyytttt00",
    "0w00ttyytt00W0",
    "0www00tt00WWW0",
    "0wwwww00WWWWW0",
    "0wwwwww0WWWWW0",
    "0w99www0WWWWW0",
    "0wwwwww0WWWWW0",
    ".00wwww0WWW00.",
    "...00ww0W00...",
    ".....000......",
  ],
};

/** The espresso machine on the coffee bar. */
export const ESPRESSO: PixelSprite = {
  rows: [
    ".0000000000.",
    "0666666666660",
    "0655555555560",
    "0650000000560",
    "0650r0g00560",
    "0650000000560",
    "0655555555560",
    "06550550555 0",
    "0655050050560",
    "0655wwwwww560",
    "0666666666660",
    ".00000000000.",
  ].map((row) => row.replace(/ /g, "6").padEnd(13, ".").slice(0, 13)),
};

/** Glyphs for the count on the team signs: 3x5 digits and an "x". */
const GLYPHS: Record<string, string[]> = {
  "0": ["111", "101", "101", "101", "111"],
  "1": ["010", "110", "010", "010", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "3": ["111", "001", "111", "001", "111"],
  "4": ["101", "101", "111", "001", "001"],
  "5": ["111", "100", "111", "001", "111"],
  "6": ["111", "100", "111", "101", "111"],
  "7": ["111", "001", "010", "010", "010"],
  "8": ["111", "101", "111", "101", "111"],
  "9": ["111", "101", "111", "001", "111"],
  x: ["000", "101", "010", "101", "000"],
  "+": ["000", "010", "111", "010", "000"],
  D: ["110", "101", "101", "101", "110"],
  I: ["111", "010", "010", "010", "111"],
  S: ["011", "100", "010", "001", "110"],
  R: ["110", "101", "110", "101", "101"],
  U: ["101", "101", "101", "101", "111"],
  P: ["110", "101", "110", "100", "100"],
  T: ["111", "010", "010", "010", "010"],
  O: ["111", "101", "101", "101", "111"],
  "^": ["010", "111", "000", "000", "000"],
};

/** The pixels of `text` in the 3x5 glyphs, one character gap between letters. */
export function textPixels(text: string): { x: number; y: number }[] {
  const pixels: { x: number; y: number }[] = [];
  [...text].forEach((char, i) => {
    const glyph = GLYPHS[char];
    if (!glyph) return;
    glyph.forEach((row, y) => {
      for (let x = 0; x < 3; x++) if (row[x] === "1") pixels.push({ x: i * 4 + x, y });
    });
  });
  return pixels;
}

export const textWidth = (text: string) => text.length * 4 - 1;

function buildNeon(text: string): PixelSprite {
  const width = textWidth(text) + 6;
  const height = 5 + 6;
  const grid = Array.from({ length: height }, () => Array<string>(width).fill("."));
  const lit = textPixels(text).map((p) => ({ x: p.x + 3, y: p.y + 3 }));
  // A soft glow around each tube, then the tube itself.
  for (const p of lit) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const row = grid[p.y + dy];
        if (row && row[p.x + dx] === ".") row[p.x + dx] = "p";
      }
    }
  }
  for (const p of lit) grid[p.y]![p.x] = "P";
  // The backing board, dark, behind the glow.
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const edge = y === 0 || y === height - 1 || x === 0 || x === width - 1;
      if (grid[y]![x] === ".") grid[y]![x] = edge ? "0" : "1";
    }
  }
  return { rows: grid.map((row) => row.join("")), legend: { p: "pink2", P: "pink3" } };
}

function buildTicker(): PixelSprite {
  const text = "IPO^+420";
  const width = textWidth(text) + 4;
  const grid = Array.from({ length: 9 }, () => Array<string>(width).fill("1"));
  for (let x = 0; x < width; x++) {
    grid[0]![x] = "0";
    grid[8]![x] = "0";
  }
  for (const p of textPixels(text)) grid[p.y + 2]![p.x + 2] = p.x >= 12 ? "g" : "y";
  return { rows: grid.map((row) => row.join("")) };
}

/** The Series B neon sign: DISRUPT in pink tubes. */
export const NEON: PixelSprite = buildNeon("DISRUPT");

/** The stock ticker strip that appears with the IPO. */
export const TICKER: PixelSprite = buildTicker();
