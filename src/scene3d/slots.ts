/**
 * Showing many things in a fixed number of places, tidily. Pure functions,
 * no Three.js: agents in a rack, GPUs in a server room, employees at desks.
 */

/**
 * Which group each of at most `cap` slots shows, given how many things each
 * group owns (`counts[g]`). Every owned group gets at least one slot while
 * there is room; the rest are shared out in proportion. Slots come back
 * sorted by group, so like things stand together.
 */
export function distribute(counts: readonly number[], cap: number): number[] {
  const total = counts.reduce((a, n) => a + Math.max(0, n), 0);
  if (total <= cap) return counts.flatMap((n, g) => Array<number>(Math.max(0, n)).fill(g));
  const shown = counts.map(() => 0);
  let left = cap;
  // One each first, in group order.
  counts.forEach((n, g) => {
    if (n > 0 && left > 0) {
      shown[g] = 1;
      left--;
    }
  });
  // Then by the largest share still owed.
  while (left > 0) {
    let best = -1;
    let bestGap = -Infinity;
    counts.forEach((n, g) => {
      if (shown[g]! >= n) return;
      const gap = (n / total) * cap - shown[g]!;
      if (gap > bestGap) {
        bestGap = gap;
        best = g;
      }
    });
    if (best < 0) break;
    shown[best]!++;
    left--;
  }
  return shown.flatMap((n, g) => Array<number>(n).fill(g));
}

/** How many things are not drawn when at most `cap` are. */
export function hiddenCount(counts: readonly number[], cap: number): number {
  const total = counts.reduce((a, n) => a + Math.max(0, n), 0);
  return Math.max(0, total - cap);
}
