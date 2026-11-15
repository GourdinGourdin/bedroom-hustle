import { describe, expect, it } from "vitest";
import { formatPlayTime } from "./formatPlayTime";

describe("formatPlayTime", () => {
  it.each([
    [0, "0s"],
    [45.9, "45s"],
    [60, "1m 00s"],
    [725, "12m 05s"],
    [3780, "1h 03m"],
    [-5, "0s"],
  ])("shows %s seconds as %s", (seconds, text) => {
    expect(formatPlayTime(seconds)).toBe(text);
  });
});
