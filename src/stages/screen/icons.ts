import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** The Screen stage's emblem: a laptop with Claude open. */
export const emblem: PixelSprite = {
  rows: [
    "................",
    "................",
    "..000000000000..",
    "..055555555550..",
    "..05nnnnnnnn50..",
    "..05nbbbbbbn50..",
    "..05nbyyubbn50..",
    "..05nbyyybbn50..",
    "..05nbyobbbn50..",
    "..05nnnnnnnn50..",
    "..055555555550..",
    ".00000000000000.",
    "0666666666666660",
    "0444444334444440",
    ".00000000000000.",
    "................",
  ],
};

/**
 * Claude's app icon: a warm speech bubble with a blinking-cursor face.
 * Original art in the game's style; Claude appears by name only.
 */
export const claudeAppIcon: PixelSprite = {
  rows: [
    "................",
    "...0000000000...",
    "..0uuuuuuuuuy0..",
    ".0uyyyyyyyyyyY0.",
    ".0uyyyyyyyyyyY0.",
    ".0uyy00yy00yyY0.",
    ".0uyy00yy00yyY0.",
    ".0uyyyyyyyyyyY0.",
    ".0uyyy0000yyyY0.",
    ".0yyyyyyyyyyyY0.",
    "..0YYYYYYYYYY0..",
    "...000YY00000...",
    ".....0Y0........",
    ".....00.........",
    "................",
    "................",
  ],
};

// --- Gigs: the five microtasks ---------------------------------------------

const pdf: PixelSprite = {
  rows: [
    "................",
    "...000000000....",
    "...0999999900...",
    "...09999999090..",
    "...099999990990.",
    "...0977779900000",
    "...0999999999990",
    "...0977777777990",
    ".000000000000090",
    ".0rrrrrrrrrrr090",
    ".0rqqrqrrqqqr090",
    ".0rqrrqqrqrrr090",
    ".0rrrrrrrrrrr090",
    ".000000000000090",
    "...0977777999990",
    "...0000000000000",
  ],
};

const email: PixelSprite = {
  rows: [
    "................",
    "............000.",
    "...........0rrq0",
    "..........0rrrr0",
    ".00000000000rr0.",
    ".0899999999800..",
    ".0789999998870..",
    ".0978999998790..",
    ".0997899987990..",
    ".0999788879990..",
    ".0999977799990..",
    ".0999999999990..",
    ".0888888888880..",
    ".00000000000000.",
    "................",
    "................",
  ],
};

const formula: PixelSprite = {
  rows: [
    "................",
    ".00000000000000.",
    ".0GgggGgggGggg0.",
    ".0G999799979990.",
    ".0G999799979990.",
    ".0G777777777770.",
    ".0G99979997rrr0.",
    ".0G99979997rqr0.",
    ".0G777777777770.",
    ".0G999799979990.",
    ".0G999799979990.",
    ".00000000000000.",
    "...........00...",
    "..........0990..",
    "..........09990.",
    "...........000..",
  ],
};

const products: PixelSprite = {
  rows: [
    "................",
    ".......00.......",
    "......0..0......",
    "......0..0......",
    "..000000000000..",
    "..0PPP0PP0PPP0..",
    "..0pppppppppp0..",
    "..0ppppuupppp0..",
    "..0pppuyyuppp0..",
    "..0ppppuupppp0..",
    "..0pppppppppp0..",
    "..0pppppppppp0..",
    "..0mmmmmmmmmm0..",
    "..000000000000..",
    "................",
    "................",
  ],
  legend: { m: "red1" },
};

const landing: PixelSprite = {
  rows: [
    "................",
    ".00000000000000.",
    ".0ryg5555555550.",
    ".00000000000000.",
    ".0cccccccccccc0.",
    ".0cc9999999ccc0.",
    ".0cc99999ccccc0.",
    ".0ccyyyycccccc0.",
    ".0cccccccccccc0.",
    ".09999999999990.",
    ".09vv99gg99yy90.",
    ".09vv99gg99yy90.",
    ".09999999999990.",
    ".00000000000000.",
    "................",
    "................",
  ],
};

// --- Skills: online courses ------------------------------------------------

const promptCourse: PixelSprite = {
  rows: [
    "................",
    "................",
    ".00000000000000.",
    ".0rrrrrrrrrrrr0.",
    ".0rrrrr9rrrrrr0.",
    ".0rrrrr99rrrrr0.",
    ".0rrrrr999rrrr0.",
    ".0rrrrr99rrrrr0.",
    ".0rrrrr9rrrrrr0.",
    ".0RRRRRRRRRRRR0.",
    ".00000000000000.",
    "................",
    ".00000000000000.",
    ".09999994466660.",
    ".00000000000000.",
    "................",
  ],
};

const hustleCourse: PixelSprite = {
  rows: [
    "................",
    "................",
    ".......00.......",
    ".....00vv00.....",
    "...00vvvvvv00...",
    ".00vvvvvvvvvv00.",
    "0vVVVVVVVVVVVVv0",
    ".00VVVVVVVVVV0y.",
    "...00VVVVVV00.y.",
    "...0VVVVVVVV0.y.",
    "...0VVVVVVVV0uyu",
    "....0VVVVVV0.yYy",
    ".....000000..0Y0",
    "................",
    "................",
    "................",
  ],
};

const excelCourse: PixelSprite = {
  rows: [
    "................",
    "...00000000000..",
    "..0GGGGGGGGGGG0.",
    "..0Ggggggggggg0.",
    "..0Gg9h9h9h9gg0.",
    "..0Gghhhhhhhgg0.",
    "..0Gg9h9h9h9gg0.",
    "..0Gghhhhhhhgg0.",
    "..0Gg9h9h9h9gg0.",
    "..0Ggggggggggg0.",
    "..0Gggg999gggg0.",
    "..0Ggggggggggg0.",
    "..0G99999999990.",
    "..0G88888888880.",
    "..0000000000000.",
    "................",
  ],
};

// --- Equipment: software and connection ------------------------------------

const adblock: PixelSprite = {
  rows: [
    "................",
    "....00000000....",
    "..00ccccccbb00..",
    "..0cCCCCCCcbB0..",
    "..0cCrrCCrrbB0..",
    "..0cCCrrrrcbB0..",
    "..0cCCCrrCcbB0..",
    "..0cCCrrrrcbB0..",
    "..0cCrrCCrrbB0..",
    "...0cCCCCcbB0...",
    "...0ccCCcbbB0...",
    "....0ccbbbB0....",
    ".....0cbbB0.....",
    "......0BB0......",
    ".......00.......",
    "................",
  ],
};

const wifi: PixelSprite = {
  rows: [
    "................",
    "................",
    "....00000000....",
    "..00cccccccc00..",
    ".0cc00000000cc0.",
    "0cc0........0cc0",
    ".00..000000..00.",
    "....0cccccc0....",
    "...0cc0000cc0...",
    "....00....00....",
    "......0000......",
    ".....0cCCc0.....",
    ".....0cccc0.....",
    "......0000......",
    "................",
    "................",
  ],
};

const editor: PixelSprite = {
  rows: [
    "................",
    ".00000000000000.",
    ".0444444444ryg0.",
    ".00000000000000.",
    ".03222222222220.",
    ".032vvv2ccccc20.",
    ".03222hhh2yy220.",
    ".03222cccc22220.",
    ".032vv222222220.",
    ".03222hh2cccc20.",
    ".03222yyyy22220.",
    ".032vvv22222220.",
    ".03222222222220.",
    ".00000000000000.",
    "................",
    "................",
  ],
};

const proPlan: PixelSprite = {
  rows: [
    "................",
    ".......00.......",
    "......0uu0......",
    "......0uy0......",
    ".....0uyyY0.....",
    "00000uyyyyY00000",
    "0uuuyyyyyyyyYYY0",
    ".0uyyyyyyyyyyY0.",
    "..0yyyyyyyyyY0..",
    "...0yyyyyyyY0...",
    "...0yyyYYyyY0...",
    "..0yyyY00YyyY0..",
    "..0yyY0..0YyY0..",
    ".0yY00....00YY0.",
    ".000........000.",
    "................",
  ],
};

// --- Lifestyle: comforts around the laptop ---------------------------------

const wallpaper: PixelSprite = {
  rows: [
    "................",
    ".......00.......",
    "......0..0......",
    ".00000000000000.",
    ".0tttttttttttt0.",
    ".0tnnnnnnnuunw0.",
    ".0tnn8nnnnuunw0.",
    ".0tnnnnn8nnnnw0.",
    ".0tnnnnGGnnnnw0.",
    ".0tnnGGGGGGnnw0.",
    ".0tGGGGHHGGGGw0.",
    ".0tHHHHHHHHHHw0.",
    ".0wwwwwwwwwwww0.",
    ".00000000000000.",
    "................",
    "................",
  ],
};

const mug: PixelSprite = {
  rows: [
    "................",
    "....8...8.......",
    ".....8...8......",
    "....8...8.......",
    "..0000000000....",
    "..0999999998000.",
    "..09999999980880",
    "..09r9r9rr980..0",
    "..0r99r9r9980..0",
    "..09r9r9rr980..0",
    "..09999999980880",
    "..0999999998000.",
    "..0888888880....",
    "..0000000000....",
    "................",
    "................",
  ],
};

const headphones: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...0055555500...",
    "..055000000550..",
    ".050........050.",
    ".050........050.",
    ".050........050.",
    "0000........0000",
    "0vV0........0Vv0",
    "0vV50......05Vv0",
    "0vV50......05Vv0",
    "0vV50......05Vv0",
    "0vV0........0Vv0",
    "0000........0000",
    "................",
    "................",
  ],
};

const ringLight: PixelSprite = {
  rows: [
    "......0000......",
    "....00uuuu00....",
    "...0uu0000uu0...",
    "..0u0......0u0..",
    "..0u0......0u0..",
    "..0u0..00..0u0..",
    "..0u0..00..0u0..",
    "...0uu0000uu0...",
    "....00uuuu00....",
    "......0000......",
    ".......05.......",
    ".......05.......",
    ".......05.......",
    "......0550......",
    "....00555500....",
    "...0000000000...",
  ],
};

const realDesk: PixelSprite = {
  rows: [
    "................",
    "...0000000000...",
    "...0nnnnnnnn0...",
    "...0nbbbbbbn0.g.",
    "...0nbccbbbn0ggg",
    "...0nbbbbbbn0.G.",
    "...0000000000.G.",
    "......0550...0w0",
    "....00000000.0w0",
    "0000000000000000",
    "0tttttttttttttt0",
    "0wwwwwwwwwwwwww0",
    "0WW0WWWWWWWW0WW0",
    ".0d0........0d0.",
    ".0d0........0d0.",
    ".000........000.",
  ],
};

/** Every item of the Screen stage, by id. */
export const icons: StageIcons = {
  pdf,
  email,
  formula,
  products,
  landing,
  "prompt-course": promptCourse,
  "hustle-course": hustleCourse,
  "excel-course": excelCourse,
  adblock,
  wifi,
  editor,
  "pro-plan": proPlan,
  wallpaper,
  mug,
  headphones,
  "ring-light": ringLight,
  "real-desk": realDesk,
};
