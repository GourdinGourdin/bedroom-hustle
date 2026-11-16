import { describe, expect, it } from "vitest";
import { SPAM_AFTER_SECONDS, SPAM_MIN_MONEY, spamPopupDue } from "./spam";

const at = (playedSeconds: number, money: number, spamPopupSeen = false) => ({
  spamPopupSeen,
  money,
  stats: { playedSeconds } as never,
});

describe("spamPopupDue", () => {
  it("is not due at the start of a game", () => {
    expect(spamPopupDue(at(0, 0))).toBe(false);
    expect(spamPopupDue(at(30, SPAM_MIN_MONEY * 10))).toBe(false);
  });

  it("waits for money worth losing", () => {
    expect(spamPopupDue(at(SPAM_AFTER_SECONDS * 2, SPAM_MIN_MONEY - 1))).toBe(false);
  });

  it("is due some minutes in with money in hand", () => {
    expect(spamPopupDue(at(SPAM_AFTER_SECONDS, SPAM_MIN_MONEY))).toBe(true);
  });

  it("is never due again once it has appeared", () => {
    expect(spamPopupDue(at(SPAM_AFTER_SECONDS * 10, SPAM_MIN_MONEY * 10, true))).toBe(false);
  });
});
