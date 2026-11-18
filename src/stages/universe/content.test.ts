import { describe, expect, it } from "vitest";
import { balance } from "./balance";
import { UPGRADE_DESIGN_R, frameWith, upgradeRegion } from "./layout";

describe("the Universe stage's content", () => {
  it("founds seven colonies, Moon first, and ends on the simulation", () => {
    expect(balance.gigs.map((gig) => gig.id)).toEqual(["moon", "mars", "belt", "europa", "titan", "proxima", "trappist"]);
    expect(balance.lifestyle.at(-1)?.name).toBe("Simulate a guy learning AI in his bedroom");
  });

  it("keeps the rebalanced prices and item counts of its upgrades", () => {
    expect(balance.equipment.map((item) => item.price)).toEqual([310_000_000_000_000_000, 40_000_000_000_000_000_000, 1e26, 1.8e28]);
    expect(balance.lifestyle.map((item) => item.price)).toEqual([6_600_000_000_000_000, 2_300_000_000_000_000_000, 3.9e21, 6.5e25, 2.3e29]);
  });
});

describe("where the upgrades are built", () => {
  const items = [...balance.equipment, ...balance.lifestyle];

  it("places every upgrade", () => {
    for (const item of items) {
      expect(UPGRADE_DESIGN_R[item.id], item.id).toBeDefined();
      expect(upgradeRegion(item.id, 100), item.id).not.toBeNull();
    }
  });

  it("puts each upgrade inside the camera's frame at the colony count it is usually bought at", () => {
    const unlockAt = (price: number) => Math.max(1, balance.gigs.filter((gig) => gig.unlockPrice <= price).length);
    for (const item of items) {
      const founded = unlockAt(item.price);
      const frame = frameWith(founded, []);
      const region = upgradeRegion(item.id, frame.r)!;
      const reach = Math.hypot(region.u - frame.u, region.v - frame.v) + region.r;
      expect(reach, item.id).toBeLessThanOrEqual(frame.r * 1.001);
    }
  });

  it("widens the frame to hold an upgrade bought early", () => {
    const early = frameWith(1, ["orbital-hq"]);
    expect(early.r).toBeGreaterThan(frameWith(1, []).r);
  });
});
