/**
 * The casino's pixel art: playing cards (built from rank glyphs and suit
 * pips), the card back, and betting chips. All sprites are data in the
 * palette's legend and are drawn crisp through `PixelIcon`.
 */
import type { PaletteKey, PixelSprite } from "../art";
import type { Card, Rank, Suit } from "./blackjack";

/** Card size in art pixels. Shown at 3x: 57 by 81 screen pixels. */
export const CARD_WIDTH = 19;
export const CARD_HEIGHT = 27;

/** 3x5 rank glyphs ("#" is ink); 10 is 5 wide. */
const RANK_GLYPHS: Record<Rank, readonly string[]> = {
  1: [".#.", "#.#", "###", "#.#", "#.#"],
  2: ["##.", "..#", ".#.", "#..", "###"],
  3: ["##.", "..#", ".#.", "..#", "##."],
  4: ["#.#", "#.#", "###", "..#", "..#"],
  5: ["###", "#..", "##.", "..#", "##."],
  6: [".##", "#..", "###", "#.#", "###"],
  7: ["###", "..#", ".#.", ".#.", ".#."],
  8: ["###", "#.#", "###", "#.#", "###"],
  9: ["###", "#.#", "###", "..#", "##."],
  10: ["#.###", "#.#.#", "#.#.#", "#.#.#", "#.###"],
  11: ["..#", "..#", "..#", "#.#", ".#."],
  12: [".#.", "#.#", "#.#", "##.", ".##"],
  13: ["#.#", "##.", "#..", "##.", "#.#"],
};

/** 5x5 suit pips for the card corners. */
const SMALL_SUITS: Record<Suit, readonly string[]> = {
  hearts: ["##.##", "#####", "#####", ".###.", "..#.."],
  diamonds: ["..#..", ".###.", "#####", ".###.", "..#.."],
  clubs: ["..#..", ".###.", "#####", "#.#.#", "..#.."],
  spades: ["..#..", ".###.", "#####", "..#..", ".###."],
};

/** 7x7 suit pips for the card centre ("+" is a highlight). */
const BIG_SUITS: Record<Suit, readonly string[]> = {
  hearts: [".##.##.", "#+#####", "#+#####", "#######", ".#####.", "..###..", "...#..."],
  diamonds: ["...#...", "..+##..", ".+####.", "#######", ".#####.", "..###..", "...#..."],
  clubs: ["..###..", "..+##..", "##.#.##", "+######", "##.#.##", "...#...", "..###.."],
  spades: ["...#...", "..+##..", ".+####.", "#######", "##.#.##", "...#...", "..###.."],
};

export function isRed(suit: Suit): boolean {
  return suit === "hearts" || suit === "diamonds";
}

const RANK_NAMES: Record<Rank, string> = {
  1: "Ace",
  2: "2",
  3: "3",
  4: "4",
  5: "5",
  6: "6",
  7: "7",
  8: "8",
  9: "9",
  10: "10",
  11: "Jack",
  12: "Queen",
  13: "King",
};

export function cardName(card: Card): string {
  return `${RANK_NAMES[card.rank]} of ${card.suit}`;
}

/** A blank card: notched corners, ink outline, paper face with a soft shadow edge. */
function blankCard(fill: string): string[][] {
  const grid: string[][] = [];
  for (let y = 0; y < CARD_HEIGHT; y++) {
    const row: string[] = [];
    for (let x = 0; x < CARD_WIDTH; x++) {
      const edgeX = x === 0 || x === CARD_WIDTH - 1;
      const edgeY = y === 0 || y === CARD_HEIGHT - 1;
      if (edgeX && edgeY) row.push(".");
      else if (edgeX || edgeY) row.push("0");
      else if ((x === 1 || x === CARD_WIDTH - 2) && (y === 1 || y === CARD_HEIGHT - 2)) row.push("0");
      else row.push(fill);
    }
    grid.push(row);
  }
  return grid;
}

function stamp(grid: string[][], glyph: readonly string[], x: number, y: number, ink: string, hi = ink): void {
  glyph.forEach((line, dy) => {
    for (let dx = 0; dx < line.length; dx++) {
      const char = line[dx];
      if (char === "#") grid[y + dy]![x + dx] = ink;
      else if (char === "+") grid[y + dy]![x + dx] = hi;
    }
  });
}

function rotate180(glyph: readonly string[]): string[] {
  return [...glyph].reverse().map((line) => line.split("").reverse().join(""));
}

/** A small crown, drawn above the big pip on kings, queens and jacks. */
const CROWNS: Partial<Record<Rank, readonly string[]>> = {
  13: ["#.#.#", "#####", "#+#+#"],
  12: [".#.#.", "#####", "#+#+#"],
  11: ["..#..", ".###.", "#+#+#"],
};

const cache = new Map<string, PixelSprite>();

/** The face of a card. Cached per card, so `PixelIcon` reuses its image. */
export function cardSprite(card: Card): PixelSprite {
  const key = `${card.rank}-${card.suit}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const red = isRed(card.suit);
  const ink = red ? "r" : "1";
  const hi = red ? "q" : "5";
  const face = card.rank >= 11;
  const grid = blankCard("9");

  // A paper shade along the bottom and right edge: the card's thickness.
  for (let y = 2; y < CARD_HEIGHT - 1; y++) grid[y]![CARD_WIDTH - 2] = "8";
  for (let x = 2; x < CARD_WIDTH - 1; x++) grid[CARD_HEIGHT - 2]![x] = "8";

  const glyph = RANK_GLYPHS[card.rank];
  stamp(grid, glyph, 2, 2, ink);
  stamp(grid, SMALL_SUITS[card.suit], 1, 8, ink);
  const flipped = rotate180(glyph);
  stamp(grid, flipped, CARD_WIDTH - 2 - flipped[0]!.length, CARD_HEIGHT - 7, ink);

  if (face) {
    // A gold-framed court panel: crown, pip, and a robe in the suit's colour.
    for (let y = 3; y <= 19; y++) {
      for (let x = 6; x <= 14; x++) {
        const border = y === 3 || y === 19 || x === 6 || x === 14;
        grid[y]![x] = border ? "Y" : y >= 16 ? ((x + y) % 2 ? (red ? "R" : "B") : red ? "r" : "b") : "u";
      }
    }
    stamp(grid, CROWNS[card.rank]!, 8, 4, "Y", "y");
    stamp(grid, BIG_SUITS[card.suit], 7, 8, ink, hi);
  } else {
    stamp(grid, BIG_SUITS[card.suit], 6, 10, ink, hi);
  }

  const sprite: PixelSprite = { rows: grid.map((row) => row.join("")) };
  cache.set(key, sprite);
  return sprite;
}

/** The back of a card: a blue lattice inside a white border. */
export const CARD_BACK: PixelSprite = (() => {
  const grid = blankCard("9");
  for (let y = 3; y < CARD_HEIGHT - 3; y++) {
    for (let x = 3; x < CARD_WIDTH - 3; x++) {
      const border = y === 3 || y === CARD_HEIGHT - 4 || x === 3 || x === CARD_WIDTH - 4;
      const lattice = (x + y) % 4 === 0 || (x - y + 40) % 4 === 0;
      grid[y]![x] = border ? "B" : lattice ? "c" : "b";
    }
  }
  // A gold coin in the middle: the house's logo.
  const coin = [".yyy.", "yuYYy", "yYuYy", "yYYuy", ".yyy."];
  stamp(grid, coin.map((l) => l.replace(/[yYu]/g, "#")), 7, 11, "y");
  stamp(grid, coin.map((l) => l.replace(/[^u]/g, ".").replace(/u/g, "#")), 7, 11, "u");
  stamp(grid, coin.map((l) => l.replace(/[^Y]/g, ".").replace(/Y/g, "#")), 7, 11, "Y");
  return { rows: grid.map((row) => row.join("")) };
})();

/**
 * A betting chip seen from above, 12x12: a coloured ring with white edge
 * marks. `m` is the main colour, `M` its shade, `L` its light.
 */
const CHIP_ROWS = [
  "...000000...",
  "..0m99mm90..",
  ".0mmmmmmmm0.",
  "09mL8888LM90",
  "0mm8MMMM8mM0",
  "0mm8MLLM8mM0",
  "0mm8MLLM8mM0",
  "0mm8MMMM8mM0",
  "09mM8888MM90",
  ".0mMMMMMMM0.",
  "..0M99MM90..",
  "...000000...",
];

export type ChipColor = "red" | "blue" | "green" | "black" | "gold" | "violet";

const CHIP_LEGENDS: Record<ChipColor, { m: PaletteKey; M: PaletteKey; L: PaletteKey }> = {
  red: { m: "red2", M: "red1", L: "red3" },
  blue: { m: "blue2", M: "blue1", L: "blue3" },
  green: { m: "green2", M: "green1", L: "green3" },
  black: { m: "ink4", M: "ink3", L: "ink5" },
  gold: { m: "gold3", M: "gold2", L: "gold4" },
  violet: { m: "violet2", M: "violet1", L: "pink3" },
};

export const CHIPS: Record<ChipColor, PixelSprite> = Object.fromEntries(
  (Object.keys(CHIP_LEGENDS) as ChipColor[]).map((color) => [
    color,
    { rows: CHIP_ROWS, legend: CHIP_LEGENDS[color] } as PixelSprite,
  ]),
) as Record<ChipColor, PixelSprite>;

const STACK_ORDER: readonly ChipColor[] = ["red", "blue", "green", "black", "violet", "gold"];

/**
 * The chips in a stack showing `amount`: one chip per power of ten, up to
 * eight, each a different colour as the stack grows. Purely decorative.
 */
export function chipStack(amount: number): ChipColor[] {
  if (amount < 1) return [];
  const digits = Math.floor(Math.log10(amount)) + 1;
  const count = Math.min(8, Math.max(1, digits));
  return Array.from({ length: count }, (_, i) => STACK_ORDER[Math.min(STACK_ORDER.length - 1, Math.floor(i / 1.4))]!);
}
