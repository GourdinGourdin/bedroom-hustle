// PROTOTYPE - widening a stage's money ladder. See tune.ts.
import type { StageBalance } from "../../src/rules/rules.ts";

/** Rounds a price to two significant figures, so the tables stay readable. */
export function nice(x: number): number {
  if (x <= 0) return x;
  const p = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / p) * p;
}

/**
 * Where a price sits on the stage's ladder, in tiers: 0 at the second gig's
 * unlock, 1 at the third's, and so on, interpolated on a log scale between
 * them and extended past the ends. Prices below the second gig's unlock sit
 * below 0 and are never raised.
 */
export function tierOf(stage: StageBalance, price: number): number {
  const steps = stage.gigs.slice(1).map((g) => Math.log(g.unlockPrice));
  const x = Math.log(price);
  if (x <= steps[0]!) return 0;
  for (let i = 1; i < steps.length; i++) {
    if (x <= steps[i]!) return i - 1 + (x - steps[i - 1]!) / (steps[i]! - steps[i - 1]!);
  }
  const last = steps.length - 1;
  return last + (x - steps[last]!) / (steps[last]! - steps[last - 1]!);
}

/**
 * Widens the ladder: everything at tier k (prices and gig payouts alike) is
 * multiplied by `spread`^k, so each gig is `spread` times further from the
 * one before but pays back in the same time; the automation and skill cost
 * growth become `growth`.
 */
export function widen(stage: StageBalance, spread: number, growth: number): StageBalance {
  const up = (x: number) => (x > 0 ? nice(x * spread ** tierOf(stage, x)) : x);
  return {
    ...stage,
    agentCostGrowth: growth,
    gigs: stage.gigs.map((g, i) => {
      const k = Math.max(0, i - 1);
      return {
        ...g,
        unlockPrice: up(g.unlockPrice),
        agentBaseCost: i < 2 ? g.agentBaseCost : nice(g.agentBaseCost * spread ** k),
        payout: i < 2 ? g.payout : nice(g.payout * spread ** k),
      };
    }),
    skills: stage.skills.map((k) => ({ ...k, baseCost: up(k.baseCost), costGrowth: growth })),
    equipment: stage.equipment.map((e) => ({ ...e, price: up(e.price) })),
    lifestyle: stage.lifestyle.map((l) => ({ ...l, price: up(l.price) })),
  };
}
