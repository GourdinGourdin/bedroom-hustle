// PROTOTYPE - the balance tuner. Fits one stage to its target length
// (targets.ts) for the keen simulated player (sim.ts), with even payback
// times, and prints the numbers to copy into the stage's balance.ts.
//
//   npx rolldown prototype/economy/tune.ts --file /tmp/tune.mjs --platform node
//   node /tmp/tune.mjs <stage id> [--write]
//
// --write puts the fitted numbers into src/stages/<stage id>/balance.ts.
//
// It starts from the stage's balance.ts as it is (its gigs' durations, the
// shape of its ladder, its speeds and boosts) and changes only prices, gig
// payouts and growth rates, in three steps:
//
// 1. Widen: the ladder is spread so that every gig after the second sits
//    `spread` times further up than the one before, prices and payouts
//    alike (ladder.ts). The opening (first automation, second gig) is never
//    touched, so every stage starts as fast as the first. A wider ladder
//    takes longer to climb; `spread` is chosen so the last new thing to buy
//    (gig, skill or equipment) comes at CONTENT_AT of the target length.
// 2. Equalize: an item that pays back much faster than something cheaper
//    bought before it is a bargain: its price is raised. An item never
//    bought is too dear: its price is lowered. Repeated until every payback
//    is within JUMP_LIMIT of the cheaper ones before it.
// 3. Pace: lifestyle items earn nothing, so they are priced as markers, at
//    IMPULSE seconds of the player's income at 1/5, 2/5, 3/5 and 4/5 of the
//    target length; the goal is priced so the stage takes the target length.

import { gameBalance } from "../../src/stages/gameBalance.ts";
import type { StageBalance } from "../../src/rules/rules.ts";
import { nice, widen } from "./ladder.ts";
import { writeBalance } from "./write.ts";
import { KEEN, TRACE_SECONDS, check, clock, money, playStage } from "./sim.ts";
import type { Purchase } from "./sim.ts";
import { AGENT_COST_GROWTH, CONTENT_AT, JUMP_LIMIT, targetMinutes } from "./targets.ts";

const NEVER = 1e300;

function withLifestyle(stage: StageBalance, prices: number[]): StageBalance {
  return { ...stage, lifestyle: stage.lifestyle.map((l, i) => ({ ...l, price: prices[i]! })) };
}

/** Bisection for the x in [lo, hi] where f crosses the target; f rising with x. */
function solve(f: (x: number) => number, target: number, lo: number, hi: number, steps: number, log = false): number {
  for (let i = 0; i < steps; i++) {
    const mid = log ? Math.sqrt(lo * hi) : (lo + hi) / 2;
    if (f(mid) < target) lo = mid;
    else hi = mid;
  }
  return hi;
}

type Item = { kind: "unlock" | "skill" | "equipment"; id: string };

function scaleItem(stage: StageBalance, item: Item, factor: number): StageBalance {
  if (item.kind === "unlock") {
    return {
      ...stage,
      gigs: stage.gigs.map((g) =>
        g.id === item.id ? { ...g, unlockPrice: nice(g.unlockPrice * factor), agentBaseCost: nice(g.agentBaseCost * factor) } : g,
      ),
    };
  }
  if (item.kind === "skill") {
    return { ...stage, skills: stage.skills.map((k) => (k.id === item.id ? { ...k, baseCost: nice(k.baseCost * factor) } : k)) };
  }
  return { ...stage, equipment: stage.equipment.map((e) => (e.id === item.id ? { ...e, price: nice(e.price * factor) } : e)) };
}

/** The worst earlier, cheaper payback over this purchase's payback. */
function jumpOf(purchases: Purchase[], p: Purchase): number {
  let worst = 1;
  for (const q of purchases) {
    if (q === p) break;
    if (q.payback !== null && p.payback !== null && q.price < p.price) worst = Math.max(worst, q.payback / p.payback);
  }
  return worst;
}

/**
 * Raises bargains and lowers what is never bought, until no purchase pays
 * back more than JUMP_LIMIT times faster than a cheaper one before it. Each
 * round raises the price of the earliest offending first purchase (gig
 * unlock, equipment, a skill's first level); later skill levels follow
 * skillGrowth (ladder.ts) and further automation the automation cost growth.
 * The opening (the first two gigs) keeps its prices. Probes with no
 * lifestyle, as if the goal were far away, so every item gets a chance.
 */
export function equalize(stage: StageBalance, until: number): StageBalance {
  const items: Item[] = [
    ...stage.gigs.slice(2).map((g) => ({ kind: "unlock" as const, id: g.id })),
    ...stage.skills.map((k) => ({ kind: "skill" as const, id: k.id })),
    ...stage.equipment.map((e) => ({ kind: "equipment" as const, id: e.id })),
  ];
  let out = stage;
  for (let round = 0; round < 60; round++) {
    const run = playStage(withLifestyle(out, out.lifestyle.map(() => NEVER)), KEEN, { at: until });
    const never = items.filter((item) => !run.purchases.some((p) => p.kind === item.kind && p.id === item.id));
    for (const item of never) out = scaleItem(out, item, 0.85);
    const openingIds = out.gigs.slice(0, 2).map((g) => g.id);
    // Only first purchases are tuned here: later skill levels follow skillGrowth
    // and further automation follows the automation cost growth.
    const firsts = run.purchases.filter((p, i) => run.purchases.findIndex((q) => q.kind === p.kind && q.id === p.id) === i);
    const offender = firsts.find(
      (p) => p.kind !== "agent" && !(p.kind === "unlock" && openingIds.includes(p.id)) && jumpOf(run.purchases, p) > JUMP_LIMIT * 0.9,
    );
    if (!offender) {
      if (never.length === 0) break;
      continue;
    }
    const by = Math.min(4, jumpOf(run.purchases, offender) / (JUMP_LIMIT * 0.7));
    out = scaleItem(out, { kind: offender.kind as Item["kind"], id: offender.id }, by);
  }
  return out;
}

export function fit(base: StageBalance, depth: number) {
  const target = targetMinutes(depth) * 60;
  const n = base.lifestyle.length;
  const shaped = (spread: number) => equalize(widen(base, spread, AGENT_COST_GROWTH, target), target * 1.5);
  const contentDone = (spread: number) =>
    playStage(withLifestyle(shaped(spread), base.lifestyle.map(() => NEVER)), KEEN, { allBought: true, at: target * 3 }).seconds;
  const spread = solve(contentDone, target * CONTENT_AT, 0.5, 30, 14, true);
  let stage = shaped(spread);
  // The probe has no goal to save for; a real player near the goal skips
  // what no longer pays back in time. Make what he skips cheaper, then pace again.
  for (let round = 0; ; round++) {
    const paced = pace(stage, target, n);
    const skipped = playStage(paced).skipped;
    if (skipped.length === 0 || round === 12) return { spread, stage: paced };
    for (const label of skipped) {
      const [what, id] = label.split(" ");
      const kind = what === "skill" ? "skill" : what === "equipment" ? "equipment" : "unlock";
      stage = scaleItem(stage, { kind, id: id! }, 0.8);
    }
  }
}

/** Prices the lifestyle markers from the income curve and the goal so the stage takes `target` seconds. */
function pace(stage: StageBalance, target: number, n: number): StageBalance {
  const trace = playStage(withLifestyle(stage, stage.lifestyle.map(() => NEVER)), KEEN, { at: target }).trace;
  const incomeAt = (t: number) => trace[Math.min(trace.length - 1, Math.round(t / TRACE_SECONDS))]!;
  const markers = stage.lifestyle.slice(0, -1).map((_, i) => nice(KEEN.impulse * incomeAt(((i + 1) / n) * target)));
  const withGoal = (goal: number) => withLifestyle(stage, [...markers, nice(goal)]);
  const end = incomeAt(target);
  const goal = solve((g) => playStage(withGoal(g)).seconds, target, end, end * 1e4, 30, true);
  return withGoal(goal);
}

const id = process.argv[2];
if (id) {
  const depth = gameBalance.stages.findIndex((s) => s.id === id);
  const stage = gameBalance.stages[depth];
  if (!stage) throw new Error(`No stage ${id}`);
  const { spread, stage: out } = fit(stage, depth);
  const run = playStage(out);
  const c = check(run);
  console.log(`${stage.name}: spread ${spread.toFixed(3)}, ${clock(run.seconds)} (target ${clock(targetMinutes(depth) * 60)})`);
  console.log(`  worst jump ${c.worstJump.ratio.toFixed(2)}x (${c.worstJump.later?.label}), longest wait ${clock(c.longestWait.wait)} (${c.longestWait.label}), skipped ${run.skipped.join(", ") || "nothing"}`);
  console.log(`  first automation ${clock(c.firstAgent)}, second gig ${clock(c.secondGig)}`);
  console.log(
    JSON.stringify({
      agentCostGrowth: out.agentCostGrowth,
      gigs: out.gigs.map(({ id, unlockPrice, agentBaseCost, payout }) => ({ id, unlockPrice, agentBaseCost, payout })),
      skills: out.skills.map(({ id, baseCost, costGrowth }) => ({ id, baseCost, costGrowth })),
      equipment: out.equipment.map(({ id, price }) => ({ id, price })),
      lifestyle: out.lifestyle.map(({ id, price }) => ({ id, price, shown: money(price) })),
    }),
  );
  if (process.argv.includes("--write")) {
    writeBalance(`src/stages/${id}/balance.ts`, out);
    console.log(`  written to src/stages/${id}/balance.ts`);
  }
}

