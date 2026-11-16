import type { PixelSprite } from "../../art";

/**
 * The World map's sprites, drawn at one art pixel per character with the
 * shared legend (see `DEFAULT_LEGEND` in `src/art/sprite.ts`).
 */

/** An office in a market: a small tower with lit windows. */
export const OFFICE: PixelSprite = {
  rows: [
    "000",
    "0u0",
    "0y0",
    "000",
  ],
};

/** The company's first base, where planes leave from, before the glass headquarters. */
export const HQ_PIN: PixelSprite = {
  rows: [
    "..0..",
    ".0y0.",
    "0yuy0",
    ".0y0.",
    "..0..",
  ],
};

/** A market not opened yet. */
export const LOCK: PixelSprite = {
  rows: [
    ".000.",
    "07.70",
    "07.70",
    "00000",
    "07770",
    "07070",
    "07770",
    "00000",
  ],
};

/** The plane flying to the market worked by hand, facing right. */
export const PLANE: PixelSprite = {
  rows: [
    "0......",
    "90..0..",
    "9999990",
    ".0.90..",
    "...0...",
  ],
  legend: { "0": "ink1" },
};

export const SHIP: PixelSprite = {
  rows: [
    "...0...",
    "..ryb..",
    "Q99999Q",
    ".QQQQQ.",
  ],
};

export const WHALE: PixelSprite = {
  rows: [
    "...9.9...",
    "....9....",
    "..3333...",
    ".333333.3",
  ],
};

export const WHALE_DIVING: PixelSprite = {
  rows: [
    ".........",
    ".........",
    ".......3.",
    "......3.3",
  ],
};

export const PENGUIN: PixelSprite = {
  rows: [
    ".00.",
    "0900",
    "0990",
    ".yy.",
  ],
};

/** Equipment: a data centre with blinking lights. */
export const DATA_CENTRE: PixelSprite = {
  rows: [
    "000000000",
    "066666660",
    "05g5r5g50",
    "066666660",
    "05r5g5g50",
    "066666660",
    "000000000",
  ],
};

export const DATA_CENTRE_BLINK: PixelSprite = {
  rows: [
    "000000000",
    "066666660",
    "05r5g5550",
    "066666660",
    "0555r5g50",
    "066666660",
    "000000000",
  ],
};

export const SATELLITE: PixelSprite = {
  rows: [
    "bB.0.Bb",
    "bb0y0bb",
    "bB.0.Bb",
  ],
};

/** Equipment: a cooling tower for the nuclear plant. */
export const REACTOR: PixelSprite = {
  rows: [
    ".0000000.",
    ".0899980.",
    "..08980..",
    "..08980..",
    ".0889880.",
    "0889y9880",
    "088yyy880",
    "000000000",
  ],
};

/** Lifestyle: the glass headquarters, a tower with an antenna. */
export const GLASS_TOWER: PixelSprite = {
  rows: [
    "...q...",
    "...0...",
    "..000..",
    ".0cC90.",
    ".0Cc90.",
    ".0cC90.",
    ".0Cc90.",
    ".0cC90.",
    ".0Cc90.",
    ".0cC90.",
    ".0Cc90.",
    "0000000",
  ],
};

/** Lifestyle: the campus, with a slide from the roof. */
export const CAMPUS: PixelSprite = {
  rows: [
    "0000000....",
    "0c9c9c0rr..",
    "0999990.rr.",
    "0c9c9c0..r.",
    "0999990..rr",
    "0c9c900...r",
    "00000000000",
  ],
};

/** Lifestyle: the superyacht, helipad on top. */
export const YACHT: PixelSprite = {
  rows: [
    ".....0.......",
    "...00990.....",
    "..099999900..",
    "009999999999.",
    ".0c9c9c9c9c0.",
    "..000000000..",
  ],
};

/** Lifestyle: a private island with a palm tree and the company flag. */
export const ISLAND: PixelSprite = {
  rows: [
    "..GgG.....r..",
    ".Gg.gG....rr.",
    "G...w.G...0..",
    "....w.....0..",
    "....w.....0..",
    "..yuyyyuyy0..",
    ".yuyyyyyyyyy.",
    "cYYYYYYYYYYYc",
  ],
};

/** Lifestyle: the final stage goal, too big to regulate. */
export const CROWN: PixelSprite = {
  rows: [
    "..0....0....0..",
    ".0u0..0u0..0u0.",
    ".0y0.0yyy0.0y0.",
    ".0yy0yyyyy0yy0.",
    ".0yyyyyyyyyyy0.",
    ".0yrryybbyyrr0.",
    ".0YYYYYYYYYYY0.",
    ".0OOOOOOOOOOO0.",
    "..00000000000..",
  ],
};

/** Digits 0-9 for the office count badges, three pixels wide. */
export const DIGITS: PixelSprite[] = [
  ["999", "9.9", "9.9", "9.9", "999"],
  [".9.", "99.", ".9.", ".9.", "999"],
  ["999", "..9", "999", "9..", "999"],
  ["999", "..9", ".99", "..9", "999"],
  ["9.9", "9.9", "999", "..9", "..9"],
  ["999", "9..", "999", "..9", "999"],
  ["999", "9..", "999", "9.9", "999"],
  ["999", "..9", "..9", ".9.", ".9."],
  ["999", "9.9", "999", "9.9", "999"],
  ["999", "9.9", "999", "..9", "999"],
].map((rows) => ({ rows }));

/** "+" for counts above what the badge shows. */
export const PLUS: PixelSprite = { rows: ["...", ".9.", "999", ".9.", "..."] };
