/**
 * Single-zero roulette as pure functions. The randomness comes in as the
 * number the wheel lands on.
 *
 * Red/black and odd/even pay 1:1, a single number pays 35:1, and zero loses
 * every even-money bet.
 */

export type PocketColor = "red" | "black" | "green";

export type RouletteBet =
  | { kind: "red" }
  | { kind: "black" }
  | { kind: "odd" }
  | { kind: "even" }
  | { kind: "number"; number: number };

/** The pockets in order round a single-zero wheel, clockwise from zero. */
export const WHEEL_ORDER: readonly number[] = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18,
  29, 7, 28, 12, 35, 3, 26,
];

const RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);

export function pocketColor(number: number): PocketColor {
  if (number === 0) return "green";
  return RED.has(number) ? "red" : "black";
}

/** True when `bet` wins on `number`. */
export function betWins(bet: RouletteBet, number: number): boolean {
  switch (bet.kind) {
    case "number":
      return bet.number === number;
    case "red":
    case "black":
      return pocketColor(number) === bet.kind;
    case "odd":
      return number !== 0 && number % 2 === 1;
    case "even":
      return number !== 0 && number % 2 === 0;
  }
}

/** What a winning bet pays per unit staked. */
export function betOdds(bet: RouletteBet): number {
  return bet.kind === "number" ? 35 : 1;
}

/** The signed amount a spin landing on `number` moves for `bet` at `stake`. */
export function spinPayout(bet: RouletteBet, number: number, stake: number): number {
  return betWins(bet, number) ? stake * betOdds(bet) : -stake;
}
