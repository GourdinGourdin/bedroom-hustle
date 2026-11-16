import { expect, it } from "vitest";
import { formatDuration, formatIncome, formatMoney, formatPayout } from "./formatMoney";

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
  [4.2e18, "$4.2Qi"],
  [7e24, "$7Sp"],
  [1.5e33, "$1.5Dc"],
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

it.each([
  [1, "$1"],
  [1.05, "$1.05"],
  [1.1025, "$1.10"],
  [8.25, "$8.25"],
  [99.999, "$99.99"],
  [100.5, "$100"],
  [2625, "$2.6K"],
])("shows a payout of %d as %s", (amount, text) => {
  expect(formatPayout(amount)).toBe(text);
});

it.each([
  [2, "2s"],
  [1.6, "1.6s"],
  [40 / 3, "13.3s"],
  [0.25, "0.3s"],
])("shows a duration of %s seconds as %s", (seconds, text) => {
  expect(formatDuration(seconds)).toBe(text);
});
