import { describe, expect, it } from "vitest";
import { landedPose, SPIN_MS, spinFrame } from "./Wheel";
import type { WheelPose } from "./Wheel";

const REST: WheelPose = { wheel: 0.4, ball: 0.4, ballRadius: 31.8, lit: -1, blink: false };

describe("spinFrame", () => {
  // Regression: the game re-renders every animation frame, and the wheel used
  // to restart its spin clock on each render, so the ball never landed.
  it("lands once SPIN_MS have passed since the throw, however often the spin is restarted", () => {
    const spin = { id: 1, number: 17, startedAt: 1000 };
    let landedAt: number | null = null;
    // A fresh evaluation every 16 ms frame, as when the animation restarts each render.
    for (let now = 1000; now <= 1000 + SPIN_MS * 2 && landedAt === null; now += 16) {
      if (spinFrame(REST, spin, now).landed) landedAt = now;
    }
    expect(landedAt).not.toBeNull();
    expect(landedAt! - spin.startedAt).toBeGreaterThanOrEqual(SPIN_MS);
    expect(landedAt! - spin.startedAt).toBeLessThan(SPIN_MS + 16);
  });

  it("is still spinning before SPIN_MS and ends in the landed pose on the winning pocket", () => {
    const spin = { id: 2, number: 0, startedAt: 0 };
    expect(spinFrame(REST, spin, SPIN_MS / 2).landed).toBe(false);
    const end = spinFrame(REST, spin, SPIN_MS + 5);
    expect(end.landed).toBe(true);
    expect(end.pose).toEqual(landedPose(REST, 0));
    expect(end.pose.lit).toBe(0);
  });

  it("treats a clock before the throw as the start", () => {
    const spin = { id: 3, number: 5, startedAt: 500 };
    expect(spinFrame(REST, spin, 0).landed).toBe(false);
  });
});
