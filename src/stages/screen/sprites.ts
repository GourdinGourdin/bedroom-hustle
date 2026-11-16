import type { PixelSprite } from "../../art";

/*
 * Pixel art for the desktop itself: icons that are not items, widget art and
 * the taskbar's tray. Item icons live in icons.ts.
 */

/** The recycle bin, with a crumpled business plan sticking out. */
export const TRASH_ICON: PixelSprite = {
  rows: [
    "................",
    "......0000......",
    "...0000990000...",
    "..0888898888880.",
    "..0000000000000.",
    "...07575757570..",
    "...07575757570..",
    "...07575757570..",
    "...07575757570..",
    "...07575757570..",
    "...07575757570..",
    "...07575757570..",
    "....075757570...",
    "....000000000...",
    "................",
    "................",
  ],
};

/** A word-processor document: the CV, on its seventh final version. */
export const DOC_ICON: PixelSprite = {
  rows: [
    "................",
    "...000000000....",
    "...0999999900...",
    "...09999999090..",
    "...09bbbbb90990.",
    "...0999999900000",
    "...0977777799990",
    "...0999999999990",
    "...0977777777990",
    "...0999999999990",
    "...0977777779990",
    "...0999999999990",
    "...0977777999990",
    "...0999999999990",
    "...0000000000000",
    "................",
  ],
};

/** A folder of abandoned side projects. */
export const FOLDER_ICON: PixelSprite = {
  rows: [
    "................",
    "................",
    "..000000........",
    ".0uyyyyy0.......",
    ".0yyyyyyy0000000",
    ".0yYYYYYYYYYYYY0",
    ".0Y9999999999990",
    ".0Yuuuuuuuuuuuu0",
    ".0Yyyyyyyyyyyyy0",
    ".0Yyyyyyyyyyyyy0",
    ".0Yyyyyyyyyyyyy0",
    ".0Yyyyyyyyyyyyy0",
    ".0YYYYYYYYYYYYY0",
    ".0OOOOOOOOOOOOO0",
    ".000000000000000",
    "................",
  ],
};

/** A course certificate: paper, a few lines and a gold seal with a ribbon. */
export const CERT_ICON: PixelSprite = {
  rows: [
    "................",
    ".00000000000000.",
    ".09999999999990.",
    ".09777777777790.",
    ".09999999999990.",
    ".09977777777990.",
    ".09999999999990.",
    ".09977799000990.",
    ".09999990yuy090.",
    ".00000000yYy000.",
    ".........000....",
    "........0r0r0...",
    "........0r0r0...",
    "........00.00...",
    "................",
    "................",
  ],
};

/** The prize in the pop-up ad. */
export const GIFT_ICON: PixelSprite = {
  rows: [
    "................",
    "....00....00....",
    "...0yy0..0yy0...",
    "...0yyy00yyy0...",
    "....0yyyyyy0....",
    ".00000000000000.",
    ".0rrrrryyrrrrr0.",
    ".0RRRRRyyRRRRR0.",
    ".00000000000000.",
    "..0rrrryyrrrr0..",
    "..0rrrryyrrrr0..",
    "..0rrrryyrrrr0..",
    "..0rrrryyrrrr0..",
    "..0RRRRyyRRRR0..",
    "..000000000000..",
    "................",
  ],
};

/** A cassette: the music player's album art. */
export const CASSETTE_ICON: PixelSprite = {
  rows: [
    "................",
    "................",
    "................",
    ".00000000000000.",
    ".0pppppppppppp0.",
    ".0p0000000000p0.",
    ".0p0990000990p0.",
    ".0p0900990090p0.",
    ".0p0990000990p0.",
    ".0p0000000000p0.",
    ".0pppppppppppp0.",
    ".0PPP000000PPP0.",
    ".00000000000000.",
    "................",
    "................",
    "................",
  ],
};

/**
 * The character on his webcam, lit by the ring light: messy hair, a hoodie,
 * and two little catchlights from the ring in his eyes.
 */
export const WEBCAM_PORTRAIT: PixelSprite = {
  rows: [
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "nnnnnnnnnnnnnnnnnnnnnnnnnnnn",
    "nnnnnnnnnn00000000nnnnnnnnnn",
    "nnnnnnnn00dWdWWdWWd0nnnnnnnn",
    "nnnnnnn0dWWdWWWWdWWd0nnnnnnn",
    "nnnnnn0dWWWWWWWWWWWWd0nnnnnn",
    "nnnnnn0dWdssssssssWdd0nnnnnn",
    "nnnnnn0dWsssssssssssd0nnnnnn",
    "nnnnnn0dsssssssssssss0nnnnnn",
    "nnnnn0Ssss00ssss00sssS0nnnnn",
    "nnnnn0Sss0u0ssss0u0ssS0nnnnn",
    "nnnnnn0sss00ssss00sss0nnnnnn",
    "nnnnnn0ssssssSSssssss0nnnnnn",
    "nnnnnn0SssssssSsssssS0nnnnnn",
    "nnnnnnn0SsssRRRRsssS0nnnnnnn",
    "nnnnnnnn0SSssssssSS0nnnnnnnn",
    "nnnnnnnnn00SSSSSS00nnnnnnnnn",
    "nnnnnnnnnnn0SSSS0nnnnnnnnnnn",
    "nnnnnn0000044SS4400000nnnnnn",
    "nnnn004444445SS544444400nnnn",
    "nnn0444444444554444444440nnn",
    "nn044444444444444444444440nn",
    "n04444434444444444443444440n",
    "n04444434444444444443444440n",
  ],
};

/** Tray: the ad blocker's shield. 9x9. */
export const TRAY_SHIELD: PixelSprite = {
  rows: [
    ".0000000.",
    "0ccccccb0",
    "0cCCCCcb0",
    "0cCCgCcb0",
    "0cCgCgcb0",
    ".0cCCcb0.",
    ".0ccccb0.",
    "..0cbb0..",
    "...000...",
  ],
};

/** Tray: the battery, permanently low. 12x7. */
export const TRAY_BATTERY: PixelSprite = {
  rows: [
    "0000000000..",
    "0rr666666600",
    "0rr666666690",
    "0rr666666690",
    "0rr666666600",
    "0000000000..",
    "............",
  ],
};

/** Tray: a steaming CEO mug. 9x9. */
export const TRAY_MUG: PixelSprite = {
  rows: [
    "..8..8...",
    ".8..8....",
    "0000000..",
    "0999990..",
    "09r9r9000",
    "0999990.0",
    "09r9r9000",
    "0999990..",
    ".00000...",
  ],
};

/** Tray: headphones on. 9x9. */
export const TRAY_HEADPHONES: PixelSprite = {
  rows: [
    "..00000..",
    ".0555550.",
    "05.....50",
    "05.....50",
    "000...000",
    "0v0...0v0",
    "0v0...0v0",
    "000...000",
    ".........",
  ],
};

/** The start button's mark: a lightning bolt, because hustle. 7x9. */
export const START_BOLT: PixelSprite = {
  rows: [
    "...000.",
    "..0yy0.",
    ".0yy0..",
    "0yyyy00",
    "00yyyy0",
    "..0yy0.",
    ".0yy0..",
    ".0y0...",
    ".00....",
  ],
};
