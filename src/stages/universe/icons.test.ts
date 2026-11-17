import { describe, expect, it } from "vitest";
import { DEFAULT_LEGEND } from "../../art/sprite";
import type { PixelSprite } from "../../art";
import { balance } from "./balance";
import { emblem, icons } from "./icons";

function checkSprite(name: string, sprite: PixelSprite) {
  expect(sprite.rows, name).toHaveLength(16);
  const legend = { ...DEFAULT_LEGEND, ...sprite.legend };
  for (const row of sprite.rows) {
    expect(row.length, `${name}: "${row}"`).toBe(16);
    for (const ch of row) expect(ch in legend, `${name}: unknown pixel "${ch}"`).toBe(true);
  }
}

describe("the Universe stage's content", () => {
  it("has a 16x16 icon for every colony, research, infrastructure and wonder", () => {
    const ids = [...balance.gigs, ...balance.skills, ...balance.equipment, ...balance.lifestyle].map((item) => item.id);
    expect(Object.keys(icons).sort()).toEqual([...ids].sort());
    for (const id of ids) checkSprite(id, icons[id]!);
    checkSprite("emblem", emblem);
  });

  it("founds seven colonies, Moon first, and ends on the simulation", () => {
    expect(balance.gigs.map((gig) => gig.id)).toEqual(["moon", "mars", "belt", "europa", "titan", "proxima", "trappist"]);
    expect(balance.lifestyle.at(-1)?.name).toBe("Simulate a guy learning AI in his bedroom");
  });
});
