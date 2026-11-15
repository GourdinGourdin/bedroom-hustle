const UNITS = ["", "K", "M", "B", "T"];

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
