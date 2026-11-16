import { Graphics } from "pixi.js";
import { paletteColor } from "../../art";
import type { SceneContext, SceneUpdate } from "../../art";

export const MAP_WIDTH = 200;
export const MAP_HEIGHT = 100;
/** The most office markers drawn per market; the panel still shows the full count. */
const MARKERS_PER_MARKET = 8;

export interface MapMarket {
  unlocked: boolean;
  offices: number;
  working: boolean;
}

export interface WorldSceneData {
  /** One entry per market, in gig order. */
  markets: MapMarket[];
  reducedMotion: boolean;
}

/** Placeholder regions in gig order: rough blocks, one per market. */
const REGIONS: { x: number; y: number; w: number; h: number }[][] = [
  [{ x: 22, y: 14, w: 36, h: 18 }, { x: 34, y: 32, w: 18, h: 12 }],
  [{ x: 92, y: 14, w: 22, h: 18 }],
  [{ x: 118, y: 12, w: 52, h: 26 }, { x: 140, y: 38, w: 18, h: 10 }],
  [{ x: 50, y: 52, w: 18, h: 30 }],
  [{ x: 94, y: 40, w: 26, h: 36 }],
];

/**
 * Placeholder world map from the foundation ticket: an ocean and one block
 * per market, dim until opened, with a marker per office.
 */
export function setupWorld({ root }: SceneContext): SceneUpdate<WorldSceneData> {
  const ocean = new Graphics();
  ocean.rect(0, 0, MAP_WIDTH, MAP_HEIGHT).fill(paletteColor("blue1"));
  for (let y = 0; y < MAP_HEIGHT; y += 4) {
    for (let x = (y / 4) % 2 === 0 ? 0 : 2; x < MAP_WIDTH; x += 4) ocean.rect(x, y, 1, 1).fill(paletteColor("blue2"));
  }
  root.addChild(ocean);
  const land = new Graphics();
  root.addChild(land);
  let drawn = "";

  return (data, frame) => {
    const blink = !data.reducedMotion && Math.floor(frame.seconds * 3) % 2 === 0;
    const key = `${JSON.stringify(data.markets)}|${blink}`;
    if (key === drawn) return;
    drawn = key;
    land.clear();
    data.markets.forEach((market, i) => {
      const blocks = REGIONS[i] ?? [];
      for (const b of blocks) {
        land.rect(b.x - 1, b.y - 1, b.w + 2, b.h + 2).fill(paletteColor("ink0"));
        land.rect(b.x, b.y, b.w, b.h).fill(paletteColor(market.unlocked ? (market.working && blink ? "green3" : "green2") : "ink4"));
      }
      const first = blocks[0];
      if (!first) return;
      for (let m = 0; m < Math.min(market.offices, MARKERS_PER_MARKET); m++) {
        const x = first.x + 3 + (m % 4) * 5;
        const y = first.y + 3 + Math.floor(m / 4) * 5;
        land.rect(x - 1, y - 1, 5, 5).fill(paletteColor("ink0"));
        land.rect(x, y, 3, 3).fill(paletteColor("gold3"));
      }
    });
  };
}
