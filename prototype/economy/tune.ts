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
 * Raises bargains and lowers what is never bought, until no first purchase
 * of an item pays back more than JUMP_LIMIT times faster than a cheaper one
 * before it. The opening (the first two gigs) is left alone. Probes with no
 * lifestyle, as if the goal were far away, so every item gets a chance.
 */
export function equalize(stage: StageBalance, until: number): StageBalance {
  const items: Item[] = [
    ...stage.gigs.slice(2).map((g) => ({ kind: "unlock" as const, id: g.id })),
    ...stage.skills.map((k) => ({ kind: "skill" as const, id: k.id })),
    ...stage.equipment.map((e) => ({ kind: "equipment" as const, id: e.id })),
  ];
  let out = stage;
  for (let round = 0; round < 40; round++) {
    const run = playStage(withLifestyle(out, out.lifestyle.map(() => NEVER)), KEEN, { at: until });
    let changed = false;
    for (const item of items) {
      const first = run.purchases.find((p) => p.kind === item.kind && p.id === item.id);
      if (!first) {
        out = scaleItem(out, item, 0.85);
        changed = true;
        continue;
      }
      const jump = jumpOf(run.purchases, first);
      if (jump > JUMP_LIMIT * 0.9) {
        out = scaleItem(out, item, Math.min(4, jump / (JUMP_LIMIT * 0.7)));
        changed = true;
        // Everything bought after this item depends on it: look again.
        break;
      }
    }
    if (!changed) break;
  }
  return out;
}

export function fit(base: StageBalance, depth: number) {
  const target = targetMinutes(depth) * 60;
  const n = base.lifestyle.length;
  const shaped = (spread: number) => equalize(widen(base, spread, AGENT_COST_GROWTH), target * 1.5);
  const contentDone = (spread: number) =>
    playStage(withLifestyle(shaped(spread), base.lifestyle.map(() => NEVER)), KEEN, { allBought: true, at: target * 3 }).seconds;
  const spread = solve(contentDone, target * CONTENT_AT, 0.5, 30, 14, true);
  const stage = shaped(spread);
  const trace = playStage(withLifestyle(stage, base.lifestyle.map(() => NEVER)), KEEN, { at: target }).trace;
  const incomeAt = (t: number) => trace[Math.min(trace.length - 1, Math.round(t / TRACE_SECONDS))]!;
  const markers = base.lifestyle.slice(0, -1).map((_, i) => nice(KEEN.impulse * incomeAt(((i + 1) / n) * target)));
  const withGoal = (goal: number) => withLifestyle(stage, [...markers, nice(goal)]);
  const end = incomeAt(target);
  const goal = solve((g) => playStage(withGoal(g)).seconds, target, end, end * 1e4, 30, true);
  return { spread, stage: withGoal(goal) };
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

/** Writes a number the way the balance files do: 1_500_000, 1.1, 25. */
function literal(x: number): string {
  if (!Number.isInteger(x)) return String(+x.toPrecision(6));
  return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, "_");
}

/** Rewrites the prices, payouts and growth rates of a stage's balance.ts in place, keeping everything else. */
export function writeBalance(path: string, stage: StageBalance): void {
  const fs = process.getBuiltinModule("node:fs");
  let text = fs.readFileSync(path, "utf8");
  const setIn = (id: string, key: string, value: number) => {
    const at = text.indexOf(`id: "${id}"`);
    if (at < 0) throw new Error(`${path}: no item ${id}`);
    const end = text.indexOf("}", at);
    const block = text.slice(at, end);
    const re = new RegExp(`${key}: [0-9_.]+`);
    if (!re.test(block)) throw new Error(`${path}: ${id} has no ${key}`);
    text = text.slice(0, at) + block.replace(re, `${key}: ${literal(value)}`) + text.slice(end);
  };
  text = text.replace(/agentCostGrowth: [0-9_.]+/, `agentCostGrowth: ${literal(stage.agentCostGrowth)}`);
  for (const g of stage.gigs) {
    setIn(g.id, "unlockPrice", g.unlockPrice);
    setIn(g.id, "payout", g.payout);
    setIn(g.id, "agentBaseCost", g.agentBaseCost);
  }
  for (const k of stage.skills) {
    setIn(k.id, "baseCost", k.baseCost);
    setIn(k.id, "costGrowth", k.costGrowth);
  }
  for (const e of stage.equipment) setIn(e.id, "price", e.price);
  for (const l of stage.lifestyle) setIn(l.id, "price", l.price);
  fs.writeFileSync(path, text);
}
