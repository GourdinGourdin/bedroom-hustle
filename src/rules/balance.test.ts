import { describe, expect, it } from "vitest";
import { balance } from "./balance";

describe("the bedroom balance table", () => {
  it("has five gigs, each slower and better paid than the one before", () => {
    const gigs = balance.gigs;
    expect(gigs).toHaveLength(5);
    gigs.slice(1).forEach((gig, i) => {
      const previous = gigs[i]!;
      expect(gig.durationSeconds).toBeGreaterThan(previous.durationSeconds);
      expect(gig.payout).toBeGreaterThan(previous.payout);
      expect(gig.unlockPrice).toBeGreaterThan(previous.unlockPrice);
    });
  });

  it("leaves the first gig free so a new player can start earning", () => {
    expect(balance.gigs[0]?.unlockPrice).toBe(0);
  });
});
