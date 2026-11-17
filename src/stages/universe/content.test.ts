import { describe, expect, it } from "vitest";
import { balance } from "./balance";

describe("the Universe stage's content", () => {
  it("founds seven colonies, Moon first, and ends on the simulation", () => {
    expect(balance.gigs.map((gig) => gig.id)).toEqual(["moon", "mars", "belt", "europa", "titan", "proxima", "trappist"]);
    expect(balance.lifestyle.at(-1)?.name).toBe("Simulate a guy learning AI in his bedroom");
  });
});
