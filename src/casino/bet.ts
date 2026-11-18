/**
 * Bet sizing: whole amounts from 1 up to the money in hand.
 *
 * The stake is not taken from the money when a game starts: the game reports
 * one signed amount when it ends. If the player spends money while a game is
 * in progress, the stake shrinks to what is left (`liveStake`), so the casino
 * never settles a bet larger than the money in hand. Wins and losses shrink
 * alike, so spending mid-hand is no way to dodge a loss.
 */

/** The largest bet the player can place. 0 when they have less than 1. */
export function maxBet(money: number): number {
  return Math.max(0, Math.floor(money));
}

/** A bet the player asked for, made whole and kept between 1 and their money. */
export function clampBet(bet: number, money: number): number {
  const max = maxBet(money);
  if (max < 1) return 0;
  const whole = Number.isFinite(bet) ? Math.floor(bet) : 1;
  return Math.min(max, Math.max(1, whole));
}

/** A quick bet: a share of the money (0.1, 0.5, 1 for all in), at least 1. */
export function quickBet(share: number, money: number): number {
  return clampBet(money * share, money);
}

/**
 * The stake of a game in progress, cut to the money left if the player spent
 * some. `units` is how many stakes are on the table (a blackjack double or
 * split adds one): together they never come to more than the money.
 */
export function liveStake(stake: number, money: number, units = 1): number {
  return Math.min(stake, Math.floor(maxBet(money) / Math.max(1, units)));
}

/** True when the money in hand covers one more stake on top of the `units` already on the table. */
export function canAddStake(stake: number, units: number, money: number): boolean {
  return stake >= 1 && (units + 1) * stake <= maxBet(money);
}
