// PROTOTYPE - widening a stage's money ladder. See tune.ts.
import type { StageBalance } from "../../src/rules/rules.ts";
import { PAYBACK_RISE_SECONDS } from "./targets.ts";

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
 * one before but pays back in the same time. Automation cost growth becomes
 * `growth`; each skill's cost growth comes from skillGrowth.
 */
export function widen(stage: StageBalance, spread: number, growth: number, targetSeconds: number): StageBalance {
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
    skills: stage.skills.map((k) => ({ ...k, baseCost: up(k.baseCost), costGrowth: skillGrowth(stage, k.payoutBoostPerLevel, targetSeconds) })),
    equipment: stage.equipment.map((e) => ({ ...e, price: up(e.price) })),
    lifestyle: stage.lifestyle.map((l) => ({ ...l, price: up(l.price) })),
  };
}

/**
 * A skill level's cost growth. Skills compound, and a player keeps the skills
 * he levels at about the same price, so income grows by
 * sum(ln(1 + boost) / ln(costGrowth)) e-folds for each e-fold of price.
 * Setting each skill's costGrowth to (1 + boost)^(S / (1 - kappa)), with S
 * the number of skills that raise the stage's top gig, makes that sum
 * 1 - kappa: paybacks rise as income^(kappa / (1 - kappa)), slowly. kappa
 * comes from the stage's target length: a longer stage climbs more orders of
 * magnitude, so its paybacks must rise more slowly to stay short at the end.
 */
export function skillGrowth(stage: StageBalance, boost: number, targetSeconds: number): number {
  const top = stage.gigs.at(-1)!.id;
  const s = Math.max(1, stage.skills.filter((k) => k.affects.includes(top)).length);
  const rise = PAYBACK_RISE_SECONDS / targetSeconds;
  const kappa = rise / (1 + rise);
  return +((1 + boost) ** (s / (1 - kappa))).toFixed(4);
}
