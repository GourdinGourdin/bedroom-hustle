import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** The Office stage's emblem: an office building. */
export const emblem: PixelSprite = {
  rows: [
    "................",
    "....00000000....",
    "....05555550....",
    "....05c5c5c0....",
    "....05555550....",
    "..000c5c5c5000..",
    "..0555555555550.",
    "..05c5c5c5c5c50.",
    "..0555555555550.",
    "..05c5c5c5c5c50.",
    "..0555555555550.",
    "..05c5c5ww5c5c50",
    "..055555ww555550",
    "..05555www555550",
    "..00000000000000",
    "................",
  ],
};

/**
 * Icons for the Office stage's items, by id. Placeholder: empty, so every
 * item shows the generic icon for its kind. The Office stage ticket draws
 * them.
 */
export const icons: StageIcons = {};
