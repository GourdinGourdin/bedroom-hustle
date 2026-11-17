import { describe, expect, it } from "vitest";
import { RateLimiter, soundEvents, type SoundSnapshot } from "./events";

const base: SoundSnapshot = {
  stageIndex: 1,
  handGigs: 10,
  gigs: 20,
  bought: 5,
  milestones: 0,
  casinoNet: 0,
  review: null,
  fresh: false,
};

describe("soundEvents", () => {
  it("hears nothing when nothing changed", () => {
    expect(soundEvents(base, base)).toEqual([]);
  });

  it("tells a hand gig from one paid by automation alone", () => {
    expect(soundEvents(base, { ...base, handGigs: 11, gigs: 22 })).toEqual(["gigPaid"]);
    expect(soundEvents(base, { ...base, gigs: 22 })).toEqual(["agentGigPaid"]);
  });

  it("plays a milestone instead of the purchase that reached it", () => {
    expect(soundEvents(base, { ...base, bought: 6 })).toEqual(["purchase"]);
    expect(soundEvents(base, { ...base, bought: 6, milestones: 1 })).toEqual(["milestone"]);
  });

  it("plays a new stage alone, and nothing when going back to the first stage", () => {
    expect(soundEvents(base, { ...base, stageIndex: 2, bought: 0, gigs: 21 })).toEqual(["stageChange"]);
    expect(soundEvents(base, { ...base, stageIndex: 0, fresh: true })).toEqual([]);
  });

  it("plays nothing on a reset that stays on the first stage", () => {
    const first = { ...base, stageIndex: 0 };
    expect(soundEvents(first, { ...first, handGigs: 0, gigs: 0, bought: 0, fresh: true })).toEqual([]);
  });

  it("hears casino wins and losses", () => {
    expect(soundEvents(base, { ...base, casinoNet: 50 })).toEqual(["casinoWin"]);
    expect(soundEvents(base, { ...base, casinoNet: -50 })).toEqual(["casinoLoss"]);
  });

  it("grades a review when it arrives, once", () => {
    expect(soundEvents(base, { ...base, review: 1 })).toEqual(["reviewGood"]);
    expect(soundEvents(base, { ...base, review: 0.5 })).toEqual(["reviewOkay"]);
    expect(soundEvents(base, { ...base, review: 0 })).toEqual(["reviewBad"]);
    expect(soundEvents({ ...base, review: 0 }, { ...base, review: 0 })).toEqual([]);
  });
});

describe("RateLimiter", () => {
  it("lets through at most the limit per window, spaced by the minimum gap", () => {
    const limiter = new RateLimiter(3, 1000, 100);
    expect(limiter.allow(0)).toBe(true);
    expect(limiter.allow(50)).toBe(false);
    expect(limiter.allow(100)).toBe(true);
    expect(limiter.allow(200)).toBe(true);
    expect(limiter.allow(300)).toBe(false);
    expect(limiter.allow(1000)).toBe(true);
  });
});
