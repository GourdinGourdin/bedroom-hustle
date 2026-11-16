import type { PixelSprite } from "../../art";

/**
 * Hand-drawn sprites for the bedroom. Upright things (the character, agents,
 * plant, lamp) are blitted straight onto the scene; posters and the neon sign
 * are painted onto the walls, sheared to lie flat on them.
 *
 * Legend: the shared one (`0` outline, `d`/`W`/`w` hair and wood, `s`/`S`/`k`
 * skin, `Y`/`o`/`y` the orange hoodie, `2`/`3` jeans).
 */

/**
 * The character at his desk, seen from behind: he faces the monitor up and
 * to the right. 16x20; row 18 sits on the chair's seat.
 */
export const CHARACTER_WORK: readonly PixelSprite[] = [
  {
    rows: [
      "................",
      ".....00000......",
      "....0dWWWd0.....",
      "...0dWWWWdd0....",
      "...0dWWdddd0....",
      "...0ddddddds0...",
      "...0dddddddsk0..",
      "....0ddddddk0...",
      ".....0dddd00....",
      "....0oSSSSo0....",
      "...0yYooooYY000.",
      "..0yYYYYYYYYYSs0",
      "..0yYYYYYYYoo00.",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0oYYYYYYYYo0..",
      "..0322222222220.",
      "..0222222222220.",
      "...00000000000..",
    ],
  },
  {
    rows: [
      ".....00000......",
      "....0dWWWd0.....",
      "...0dWWWWdd0....",
      "...0dWWdddd0....",
      "...0ddddddds0...",
      "...0dddddddsk0..",
      "....0ddddddk0...",
      ".....0dddd00....",
      "....0oSSSSo0....",
      "...0yYooooYY0...",
      "..0yYYYYYYYYY00.",
      "..0yYYYYYYYYYYs0",
      "..0yYYYYYYYoo00.",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0oYYYYYYYYo0..",
      "..0322222222220.",
      "..0222222222220.",
      "...00000000000..",
    ],
  },
];

/** Leaning back with his hands behind his head, waiting for something to do. */
export const CHARACTER_IDLE: readonly PixelSprite[] = [
  {
    rows: [
      "................",
      ".....00000......",
      "....0dWWWd0.....",
      "..000WWWWdd000..",
      ".0yY0WWdddd0Yo0.",
      ".0YYsddddddsYo0.",
      ".0oYsdddddddso0.",
      "..00o0ddddddk0..",
      "....00dddd000...",
      "....0oSSSSo0....",
      "...0yYooooYo0...",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0oYYYYYYYYo0..",
      "..0322222222220.",
      "..0222222222220.",
      "...00000000000..",
    ],
  },
  {
    rows: [
      "................",
      "................",
      ".....00000......",
      "....0dWWWd0.....",
      "..000WWWWdd000..",
      ".0yY0WWdddd0Yo0.",
      ".0YYsddddddsYo0.",
      ".0oYsdddddddso0.",
      "..00o0ddddddk0..",
      "....00dddd000...",
      "...0yoSSSSoo0...",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0yYYYYYYYYo0..",
      "..0oYYYYYYYYo0..",
      "..0322222222220.",
      "..0222222222220.",
      "...00000000000..",
    ],
  },
];

/**
 * An agent: a little terminal on legs. `e` is its screen colour (one per
 * gig), `E` the screen's dark tone; frame 1 has its arm raised mid-task.
 */
export const AGENT: readonly PixelSprite[] = [
  {
    rows: [
      "....0.....",
      "...0u0....",
      "....0.....",
      ".00000000.",
      "0899999970",
      "09EeeeeE70",
      "09e0ee0e70",
      "09eeeeee70",
      "09EeeeeE70",
      "0877777760",
      ".00000000.",
      "..05550...",
      ".0565650..",
      "..0...0...",
    ],
  },
  {
    rows: [
      "....0.....",
      "...0y0....",
      "....0.....",
      ".00000000.",
      "0899999970",
      "09EeeeeE70",
      "09eeeeee70",
      "09e0ee0e70",
      "09EeeeeE70",
      "08777777600",
      ".000000000.",
      "..0555050..",
      ".056565....",
      "..0...0....",
    ],
  },
];

/** A big leafy plant in a terracotta pot, still alive. Two frames sway. */
export const PLANT: readonly PixelSprite[] = [
  {
    rows: [
      "......000.......",
      ".....0hhG0..00..",
      "..00.0hgG00hhG0.",
      ".0hh00hgGG0hgG0.",
      ".0hgG0hgg0hgGG0.",
      "..0gGG0gG0gGG00.",
      ".00gGG0gG0GG0hh0",
      "0hhg0GG0G0G0hgG0",
      "0hgGG0GG0G0gGG0.",
      ".0gGGG0GGG0GG0..",
      "..0GGGG0G0GG0...",
      "...00HH0G0H0....",
      "....00HHHH0.....",
      "...00000000.....",
      "...0tTTTTo0.....",
      "...0TTTTTo0.....",
      "....0TTTo0......",
      "....0TTTo0......",
      ".....0000.......",
    ],
    legend: { T: "gold1", t: "gold2", o: "gold0" },
  },
  {
    rows: [
      ".......000......",
      "......0hhG0.00..",
      "...00.0hgG00hhG0",
      "..0hh00hgGG0hgG0",
      "..0hgG0hgg0hgGG0",
      "..0gGG0gG0gGG00.",
      ".00gGG0gG0GG0hh0",
      "0hhg0GG0G0G0hgG0",
      "0hgGG0GG0G0gGG0.",
      ".0gGGG0GGG0GG0..",
      "..0GGGG0G0GG0...",
      "...00HH0G0H0....",
      "....00HHHH0.....",
      "...00000000.....",
      "...0tTTTTo0.....",
      "...0TTTTTo0.....",
      "....0TTTo0......",
      "....0TTTo0......",
      ".....0000.......",
    ],
    legend: { T: "gold1", t: "gold2", o: "gold0" },
  },
];

/** A bedside lamp; `L` is the shade, lit or not. */
export const LAMP: PixelSprite = {
  rows: [
    "..0000..",
    ".0uLLL0.",
    "0uLLLLY0",
    "0LLLLLY0",
    "00000000",
    "...0o0..",
    "...0o0..",
    "..0ooo0.",
    "..00000.",
  ],
  legend: { L: "gold3" },
};

/** A mug of coffee. */
export const MUG: PixelSprite = {
  rows: [".0000.", "0999900", "08880.0", "08880.0", "077700.", ".0000.."],
};

/** Steam, two frames. */
export const STEAM: readonly PixelSprite[] = [
  { rows: [".8..", "..8.", ".8..", "8...", ".7.."] },
  { rows: ["..8.", ".8..", "..8.", "...8", "..7."] },
];

/** A poster of a rocket going to the moon, for the right-hand wall. */
export const ROCKET_POSTER: PixelSprite = {
  rows: [
    "00000000000000",
    "08888888888880",
    "08nnnnnnnnnu80",
    "08nnn9nnnnnn80",
    "08nnnnn0nnnn80",
    "08nnnn090nnn80",
    "08n9n09990nn80",
    "08nnn09c90nn80",
    "08nnn09990n980",
    "08nn0r999r0n80",
    "08nn0r999r0n80",
    "08nnnn0y0nnn80",
    "08nnnnyuynnn80",
    "08nnnnnynnnn80",
    "08nnnnnnnnnn80",
    "08y0y0yy0y0y80",
    "08888888888880",
    "00000000000000",
  ],
};

/** A poster of a line that only goes up, for the right-hand wall. */
export const CHART_POSTER: PixelSprite = {
  rows: [
    "000000000000",
    "099999999990",
    "09r0rr0r0r90",
    "099999999990",
    "09999999gg90",
    "0999999g9990",
    "099999g99990",
    "099g9g999990",
    "09g9g9999990",
    "0959999999990",
    "095555555590",
    "099999999990",
    "000000000000",
  ].map((row) => row.slice(0, 12)),
};

/** A pink neon "AI" sign; `N` is the tube, lit or dim. */
export const NEON_SIGN: PixelSprite = {
  rows: [
    "..NNN....NNN..",
    ".N...N....N...",
    ".N...N....N...",
    ".NNNNN....N...",
    ".N...N....N...",
    ".N...N...NNN..",
  ],
  legend: { N: "pink3" },
};

/** A small gold coin with a bitcoin-ish B, stuck on the GPU crate. */
export const COIN: PixelSprite = {
  rows: [".000.", "0yuy0", "0yOy0", "0YyY0", ".000."],
  legend: { O: "gold1" },
};
