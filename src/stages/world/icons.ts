import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** The World stage's emblem: a globe. */
export const emblem: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...00bbggbb00...",
    "..0bbggggbbbb0..",
    "..0bggggbbbggb0.",
    ".0bbbggbbbggggb0",
    ".0bbbbgbbbbgggB0",
    ".0bbbbbbbbbbggB0",
    ".0bggbbbbbbbbbB0",
    ".0bgggbbbbggbbB0",
    "..0bggbbbgggbB0.",
    "..0bbgbbbbggBB0.",
    "...00bbbbbBB00..",
    ".....000000.....",
    "................",
    "................",
  ],
};

/**
 * Icons for the World stage's items, by id. Placeholder: empty, so every
 * item shows the generic icon for its kind. The World stage ticket draws
 * them.
 */
export const icons: StageIcons = {};
