import { describe, expect, it } from "vitest";
import { pocketColor, spinPayout, WHEEL_ORDER } from "./roulette";

describe("roulette wheel", () => {
  it("has 37 pockets, 0 to 36, with one green zero and 18 red", () => {
    expect([...WHEEL_ORDER].sort((a, b) => a - b)).toEqual(Array.from({ length: 37 }, (_, i) => i));
    expect(pocketColor(0)).toBe("green");
    expect(WHEEL_ORDER.filter((n) => pocketColor(n) === "red")).toHaveLength(18);
    expect(pocketColor(1)).toBe("red");
    expect(pocketColor(2)).toBe("black");
    expect(pocketColor(36)).toBe("red");
  });
});

describe("roulette payouts", () => {
  it("pays red and black 1:1", () => {
    expect(spinPayout({ kind: "red" }, 1, 50)).toBe(50);
    expect(spinPayout({ kind: "red" }, 2, 50)).toBe(-50);
    expect(spinPayout({ kind: "black" }, 2, 50)).toBe(50);
    expect(spinPayout({ kind: "black" }, 1, 50)).toBe(-50);
  });

  it("pays odd and even 1:1", () => {
    expect(spinPayout({ kind: "odd" }, 7, 20)).toBe(20);
    expect(spinPayout({ kind: "odd" }, 8, 20)).toBe(-20);
    expect(spinPayout({ kind: "even" }, 8, 20)).toBe(20);
    expect(spinPayout({ kind: "even" }, 7, 20)).toBe(-20);
  });

  it("pays a single number 35:1", () => {
    expect(spinPayout({ kind: "number", number: 17 }, 17, 10)).toBe(350);
    expect(spinPayout({ kind: "number", number: 17 }, 18, 10)).toBe(-10);
    expect(spinPayout({ kind: "number", number: 0 }, 0, 10)).toBe(350);
  });

  it("loses every even-money bet on zero", () => {
    for (const kind of ["red", "black", "odd", "even"] as const) {
      expect(spinPayout({ kind }, 0, 30)).toBe(-30);
    }
  });
});
