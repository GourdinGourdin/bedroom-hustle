import { expect, it } from "vitest";
import { formatIncome, formatMoney } from "./formatMoney";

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

it.each([
  [0, "$0/s"],
  [0.5, "$0.5/s"],
  [3.56, "$3.5/s"],
  [12, "$12/s"],
  [3400, "$3.4K/s"],
])("shows income of %d per second as %s", (perSecond, text) => {
  expect(formatIncome(perSecond)).toBe(text);
});
