import { describe, expect, it } from "vitest";
import { formatDuration } from "./formatDuration";

describe("formatDuration", () => {
  it("shows seconds under a minute", () => {
    expect(formatDuration(45.9)).toBe("45s");
  });

  it("shows minutes and seconds under an hour", () => {
    expect(formatDuration(192)).toBe("3m 12s");
  });

  it("shows hours and minutes beyond an hour, even past the offline cap", () => {
    expect(formatDuration(2 * 3600 + 5 * 60 + 30)).toBe("2h 5m");
    expect(formatDuration(26 * 3600)).toBe("26h 0m");
  });

  it("never shows negative time", () => {
    expect(formatDuration(-5)).toBe("0s");
  });
});
