const UNITS = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];

/** Money in short form: $999, $1.2K, $3.4M. Rounds down, so it never overstates. */
export function formatMoney(amount: number): string {
  let value = Math.max(0, Math.floor(amount));
  let unit = 0;
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000;
    unit += 1;
  }
  const rounded = Math.floor(value * 10) / 10;
  return `$${rounded}${UNITS[unit]}`;
}

/** Money per second: $0.5/s, $12/s, $3.4K/s. Keeps one decimal below $1,000. */
export function formatIncome(perSecond: number): string {
  if (perSecond >= 1000) return `${formatMoney(perSecond)}/s`;
  const rounded = Math.floor(Math.max(0, perSecond) * 10) / 10;
  return `$${rounded}/s`;
}

/**
 * A gig's payout, precise enough that small skill boosts show: cents below
 * $100 ($1.05), the short form above. Rounds down like formatMoney.
 */
export function formatPayout(amount: number): string {
  if (amount >= 100) return formatMoney(amount);
  const cents = Math.floor(Math.max(0, amount) * 100 + 1e-9);
  return `$${cents % 100 === 0 ? cents / 100 : (cents / 100).toFixed(2)}`;
}

/** A gig's duration in seconds, to one decimal at most: 2s, 1.6s, 13.3s. */
export function formatDuration(seconds: number): string {
  return `${Math.round(Math.max(0, seconds) * 10) / 10}s`;
}

/** A signed amount of money: +$1.2K, -$300, $0. For the casino net. */
export function formatSignedMoney(amount: number): string {
  if (amount > 0) return `+${formatMoney(amount)}`;
  if (amount < 0) return `-${formatMoney(-amount)}`;
  return "$0";
}
