import { describe, expect, it } from "vitest";
import { balance } from "./balance";
import { emblem, icons } from "./icons";

describe("Rat Race icons", () => {
  const ids = [...balance.gigs, ...balance.skills, ...balance.equipment, ...balance.lifestyle].map((item) => item.id);

  it("has an icon for every item and none for items the stage lacks", () => {
    expect(Object.keys(icons).sort()).toEqual([...ids].sort());
  });

  it.each([["emblem", emblem], ...Object.entries(icons)])("%s is a 16x16 icon", (_name, sprite) => {
    expect(sprite.rows).toHaveLength(16);
    for (const row of sprite.rows) expect(row).toHaveLength(16);
  });
});
