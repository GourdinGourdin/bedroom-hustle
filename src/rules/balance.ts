import type { BalanceTable } from "./rules";

/**
 * Every economy number in the game. Tune the game here, not in the rules.
 * Values come from the tuned economy prototype (prototype/economy/balance.mjs).
 */
export const balance: BalanceTable = {
  tapSeconds: 0.5,
  gigs: [{ id: "blog", name: "Write a blog post", durationSeconds: 2, payout: 1 }],
};
