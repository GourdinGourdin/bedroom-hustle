import { describe, expect, it } from "vitest";
import { clampBet, liveStake, maxBet, quickBet } from "./bet";

describe("bets", () => {
  it("allows whole amounts from 1 up to the money in hand", () => {
    expect(maxBet(250.9)).toBe(250);
    expect(maxBet(0.7)).toBe(0);
    expect(clampBet(500, 250.9)).toBe(250);
    expect(clampBet(0, 250)).toBe(1);
    expect(clampBet(12.6, 250)).toBe(12);
    expect(clampBet(Number.NaN, 250)).toBe(1);
    expect(clampBet(10, 0.5)).toBe(0);
  });

  it("has quick bets for 10%, 50% and all in, never under 1", () => {
    expect(quickBet(0.1, 1234)).toBe(123);
    expect(quickBet(0.5, 1234)).toBe(617);
    expect(quickBet(1, 1234.8)).toBe(1234);
    expect(quickBet(0.1, 5)).toBe(1);
  });

  it("cuts the stake of a game in progress to the money left if the player spends it", () => {
    expect(liveStake(100, 500)).toBe(100);
    expect(liveStake(100, 60.5)).toBe(60);
    expect(liveStake(100, 0)).toBe(0);
  });
});
