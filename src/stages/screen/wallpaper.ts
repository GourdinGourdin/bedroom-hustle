import { Graphics } from "pixi.js";
import { paletteColor } from "../../art";
import type { SceneContext, SceneUpdate } from "../../art";

export const WALLPAPER_WIDTH = 192;
export const WALLPAPER_HEIGHT = 108;

/** Placeholder desktop wallpaper: banded night sky, a moon and pixel hills. */
export function setupWallpaper({ root }: SceneContext): SceneUpdate<null> {
  const g = new Graphics();
  const bands = ["blue0", "blue0", "blue1", "violet1", "ink4"] as const;
  const bandHeight = WALLPAPER_HEIGHT / bands.length;
  bands.forEach((color, i) => g.rect(0, Math.floor(i * bandHeight), WALLPAPER_WIDTH, Math.ceil(bandHeight)).fill(paletteColor(color)));
  // Stars.
  for (let i = 0; i < 40; i++) {
    const x = (i * 53) % WALLPAPER_WIDTH;
    const y = (i * 29) % 50;
    g.rect(x, y, 1, 1).fill(paletteColor(i % 3 === 0 ? "gold4" : "paper1"));
  }
  // Moon.
  g.rect(150, 14, 10, 10).fill(paletteColor("gold4"));
  g.rect(149, 16, 12, 6).fill(paletteColor("gold4"));
  g.rect(154, 15, 6, 6).fill(paletteColor("blue0"));
  // Hills.
  for (let x = 0; x < WALLPAPER_WIDTH; x++) {
    const far = 70 + Math.round(6 * Math.sin(x / 13) + 3 * Math.sin(x / 5));
    const near = 84 + Math.round(5 * Math.sin(x / 17 + 2));
    g.rect(x, far, 1, WALLPAPER_HEIGHT - far).fill(paletteColor("ink3"));
    g.rect(x, near, 1, WALLPAPER_HEIGHT - near).fill(paletteColor("ink2"));
  }
  root.addChild(g);
  return () => {};
}
