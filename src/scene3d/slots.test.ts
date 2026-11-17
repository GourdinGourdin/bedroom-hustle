import { describe, expect, it } from "vitest";
import { distribute, hiddenCount } from "./slots";

describe("distribute", () => {
  it("shows everything when it fits, grouped", () => {
    expect(distribute([2, 0, 1], 15)).toEqual([0, 0, 2]);
  });

  it("never shows more than the cap, and every owned group at least once", () => {
    const slots = distribute([100, 3, 1, 0, 40], 15);
    expect(slots).toHaveLength(15);
    for (const g of [0, 1, 2, 4]) expect(slots).toContain(g);
    expect(slots).not.toContain(3);
  });

  it("shares slots in proportion to counts", () => {
    const slots = distribute([90, 10], 10);
    expect(slots.filter((g) => g === 0)).toHaveLength(9);
    expect(slots.filter((g) => g === 1)).toHaveLength(1);
  });

  it("counts what is not drawn", () => {
    expect(hiddenCount([10, 10], 15)).toBe(5);
    expect(hiddenCount([1, 2], 15)).toBe(0);
  });
});
