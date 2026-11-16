import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** The Screen stage's emblem: a monitor. */
export const emblem: PixelSprite = {
  rows: [
    "................",
    ".00000000000000.",
    ".04444444444440.",
    ".04bbbbbbbbbb40.",
    ".04bccbbbbbbb40.",
    ".04bcbbbbbbbb40.",
    ".04bbbbbbbbbb40.",
    ".04bbbbbbbbbb40.",
    ".04bbbbbbbbbB40.",
    ".04444444444440.",
    ".00000000000000.",
    "......0550......",
    "......0440......",
    "....00000000....",
    "....04444440....",
    "....00000000....",
  ],
};

/** The Claude app's icon: a speech bubble. Original art, not the real product's logo. */
export const claudeAppIcon: PixelSprite = {
  rows: [
    "................",
    "................",
    "..000000000000..",
    ".0uuuuuuuuuuuy0.",
    ".0uyyyyyyyyyyY0.",
    ".0uyyyyyyyyyyY0.",
    ".0uy00y00y00yY0.",
    ".0uy00y00y00yY0.",
    ".0uyyyyyyyyyyY0.",
    ".0yYYYYYYYYYYY0.",
    "..0000YY0000000.",
    ".....0Y0........",
    ".....00.........",
    "................",
    "................",
    "................",
  ],
};

/**
 * Icons for the Screen stage's items, by id. Placeholder: empty, so every
 * item shows the generic icon for its kind. The Screen stage ticket draws
 * them.
 */
export const icons: StageIcons = {};
