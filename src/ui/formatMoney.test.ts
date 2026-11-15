import { expect, it } from "vitest";
import { formatMoney } from "./formatMoney";

it.each([
  [0, "$0"],
  [7, "$7"],
  [999, "$999"],
  [1000, "$1K"],
  [1234, "$1.2K"],
  [999_999, "$999.9K"],
  [3_400_000, "$3.4M"],
  [5_000_000_000, "$5B"],
  [2_500_000_000_000, "$2.5T"],
])("shows %d as %s", (amount, text) => {
  expect(formatMoney(amount)).toBe(text);
});
