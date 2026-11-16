import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** The Room stage's emblem: a bed. */
export const emblem: PixelSprite = {
  rows: [
    "................",
    "................",
    "................",
    ".00.............",
    ".0w0............",
    ".0w0.......000..",
    ".0w0000000099900",
    ".0wbbbbbbbb99990",
    ".0wbcccccccbbbw0",
    ".0wbbbbbbbbbbbw0",
    ".0wwwwwwwwwwwww0",
    ".0WWWWWWWWWWWWW0",
    ".0W00000000000W0",
    ".000..........00",
    "................",
    "................",
  ],
};

/**
 * Icons for the Room stage's items, by id. Placeholder: empty, so every item
 * shows the generic icon for its kind. The Room stage ticket draws them.
 */
export const icons: StageIcons = {};
