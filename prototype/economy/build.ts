// PROTOTYPE - the balance builder. Builds one stage's prices and payouts by
// construction, so every purchase pays back in step with the rest and the
// stage takes its target length (targets.ts) for the keen simulated player
// (sim.ts). Prints the result, and with --write puts it into the stage's
// src/stages/<id>/balance.ts.
//
//   npx rolldown prototype/economy/build.ts --file /tmp/build.mjs --platform node
//   node /tmp/build.mjs <stage id> [--goal-only] [--write]
//
// --goal-only re-prices only the stage goal (see priceGoal).
//
// What it keeps from balance.ts: names, gig durations, equipment speeds,
// skill boosts and which gigs they affect, the opening (the first two gigs
// and their automation), the signature mechanic, and the order of the ladder
// (items sorted by their current price). Everything else is rebuilt, with
// the stage's settings from STAGE_SETTINGS in targets.ts:
//
// 1. The engine. Skills compound (each level multiplies payouts by
//    1 + boost) and a level costs (1 + boost)^exponent times the one before;
//    the exponent rises from `exponent` for the first skill on the ladder to
//    `lateExponent` for the last. Automation costs `agentCostGrowth` times
//    the one before; milestones (10, 25, 50, 100) double a gig's speed. The
//    exponents set how fast payback times rise through the stage.
// 2. The ladder. Every other gig, skill and equipment item gets a time in the
//    stage, in ladder order, evenly from FIRST_ITEM_AT to `lastItemAt` of the
//    target length. Playing the stage up to that time gives the player's
//    income I and the payback P he is accepting then (the median of his last
//    purchases), capped by a line rising from PAYBACK_CAP_START to
//    `paybackCapEnd`. The item is priced at P times the income it adds then.
//    A gig's payout is set so its first automation adds TIER_GAIN of the
//    income then.
// 3. The pace. Lifestyle items earn nothing: the four before the goal are
//    priced at IMPULSE seconds of income at 1/5 to 4/5 of the stage, so they
//    are bought then; the goal is priced so the stage takes its target length,
//    with the simulated player's signature-mechanic income included.

import { gameBalance } from "../../src/stages/gameBalance.ts";
import type { Action, GameState, StageBalance } from "../../src/rules/rules.ts";
import { KEEN, TRACE_SECONDS, check, clock, incomeOf, money, playStage, trialOf } from "./sim.ts";
import { FIRST_ITEM_AT, PAYBACK_CAP_START, STAGE_SETTINGS, TIER_GAIN, UNLOCK_SHARE, targetMinutes } from "./targets.ts";
import type { StageSettings } from "./targets.ts";
import { writeBalance } from "./write.ts";

/** Rounds a price to two significant figures, so the tables stay readable. */
export function nice(x: number): number {
  if (x <= 0) return x;
  const p = 10 ** (Math.floor(Math.log10(x)) - 1);
  return Math.round(x / p) * p;
}

const NEVER = 1e300;
/** A price that is as good as free but still a price (a gig priced 0 is open from the start). */
const FREE = 1e-9;

type Slot = { kind: "unlock" | "skill" | "equipment"; id: string };

/** The items placed on the ladder, in ladder order: everything but the opening and the lifestyle. */
function ladder(base: StageBalance): Slot[] {
  const items = [
    ...base.gigs.slice(2).map((g) => ({ kind: "unlock" as const, id: g.id, price: g.unlockPrice })),
    ...base.skills.map((k) => ({ kind: "skill" as const, id: k.id, price: k.baseCost })),
    ...base.equipment.map((e) => ({ kind: "equipment" as const, id: e.id, price: e.price })),
  ];
  const order = items.sort((a, b) => a.price - b.price).map(({ kind, id }) => ({ kind, id }) as Slot);
  // A skill earns nothing until a gig it raises is open: it comes after the
  // first such gig when all of them are on the ladder.
  const opening = base.gigs.slice(0, 2).map((g) => g.id);
  for (const skill of base.skills) {
    if (skill.affects.some((id) => opening.includes(id))) continue;
    const from = order.findIndex((x) => x.kind === "skill" && x.id === skill.id);
    const firstGig = order.findIndex((x) => x.kind === "unlock" && skill.affects.includes(x.id));
    if (firstGig > from) {
      const [moved] = order.splice(from, 1);
      order.splice(firstGig, 0, moved!);
    }
  }
  return order;
}

/** The payback the player accepts at the end of a run: the median of his last purchases. */
function acceptedPayback(paybacks: number[]): number {
  const last = paybacks.slice(-9).sort((a, b) => a - b);
  return last.length ? last[last.length >> 1]! : 30;
}

/** The cap on the payback the player should have to accept, at a time in the stage. */
export function paybackCap(t: number, target: number, end: number): number {
  return PAYBACK_CAP_START + ((end - PAYBACK_CAP_START) * Math.min(1, t / target));
}

function setSlot(stage: StageBalance, slot: Slot, price: number, payout?: number): StageBalance {
  if (slot.kind === "unlock") {
    return {
      ...stage,
      gigs: stage.gigs.map((g) =>
        g.id === slot.id
          ? {
              ...g,
              unlockPrice: price === NEVER ? NEVER : nice(price * UNLOCK_SHARE),
              agentBaseCost: price === NEVER ? NEVER : nice(price * (1 - UNLOCK_SHARE)),
              payout: payout ?? g.payout,
            }
          : g,
      ),
    };
  }
  if (slot.kind === "skill") return { ...stage, skills: stage.skills.map((k) => (k.id === slot.id ? { ...k, baseCost: nice(price) } : k)) };
  return { ...stage, equipment: stage.equipment.map((e) => (e.id === slot.id ? { ...e, price: nice(price) } : e)) };
}

function actionsFor(slot: Slot): Action[] {
  if (slot.kind === "unlock") return [{ type: "unlockGig", gigId: slot.id }, { type: "buyAgent", gigId: slot.id }];
  if (slot.kind === "skill") return [{ type: "levelSkill", skillId: slot.id }];
  return [{ type: "buyEquipment", equipmentId: slot.id }];
}

/** The income an item adds in this state. */
function gainOf(stage: StageBalance, state: GameState, slot: Slot): number {
  const free = setSlot(stage, slot, FREE);
  const { after } = trialOf(free, state, actionsFor(slot));
  return incomeOf(free, after) - incomeOf(free, state);
}

function owns(stage: StageBalance, state: GameState, slot: Slot): boolean {
  if (slot.kind === "unlock") return state.stage.unlockedGigIds.includes(slot.id);
  if (slot.kind === "skill") return (state.stage.skillLevels[slot.id] ?? 0) > 0;
  void stage;
  return state.stage.equipmentIds.includes(slot.id);
}

function withLifestyle(stage: StageBalance, prices: number[]): StageBalance {
  return { ...stage, lifestyle: stage.lifestyle.map((l, i) => ({ ...l, price: prices[i]! })) };
}

/**
 * Re-prices only the stage goal so the stage takes its target length, keeping
 * every other number: for a change that moves the pace a little (a signature
 * mechanic's numbers) without a full rebuild.
 */
export function priceGoal(stage: StageBalance, target: number): StageBalance {
  const n = stage.lifestyle.length;
  const withGoal = (goal: number) => withLifestyle(stage, [...stage.lifestyle.slice(0, -1).map((l) => l.price), nice(goal)]);
  const now = stage.lifestyle[n - 1]!.price;
  return withGoal(solve((g) => playStage(withGoal(g)).seconds, target, now / 100, now * 100, 30, true));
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

export function build(base: StageBalance, target: number, settings: StageSettings): StageBalance {
  const { exponent, lateExponent, agentCostGrowth, lastItemAt, paybackCapEnd } = settings;
  const slots = ladder(base);
  // A skill's exponent rises with its place on the ladder, from `exponent`
  // to `lateExponent`: late in a long stage many skills and automations
  // raise the same gigs, so each skill's levels must get dearer faster.
  const exponentOf = (id: string) => {
    const i = slots.findIndex((x) => x.kind === "skill" && x.id === id);
    return exponent + ((lateExponent - exponent) * Math.max(0, i)) / Math.max(1, slots.length - 1);
  };
  // The engine alone: the opening and compounding skills; the rest not yet for sale.
  let stage: StageBalance = {
    ...base,
    agentCostGrowth,
    skills: base.skills.map((k) => ({ ...k, costGrowth: +((1 + k.payoutBoostPerLevel) ** exponentOf(k.id)).toFixed(4) })),
    lifestyle: base.lifestyle.map((l) => ({ ...l, price: NEVER })),
  };
  for (const slot of slots) stage = slot.kind === "skill" ? { ...stage, skills: stage.skills.map((k) => (k.id === slot.id ? { ...k, baseCost: NEVER } : k)) } : setSlot(stage, slot, NEVER);

  slots.forEach((slot, i) => {
    const at = target * (FIRST_ITEM_AT + ((lastItemAt - FIRST_ITEM_AT) * i) / Math.max(1, slots.length - 1));
    const run = playStage(stage, KEEN, { at });
    // The items before this one should be owned by now; any the player has
    // not got to yet are given to him, so this one is priced as it will be met.
    let state = run.state;
    for (const earlier of slots.slice(0, i)) {
      if (!owns(stage, state, earlier)) state = trialOf(setSlot(stage, earlier, FREE), state, actionsFor(earlier)).after;
    }
    const income = incomeOf(stage, state);
    // The payback the player accepts then, but never more than the cap: a
    // ladder item is a step up, not one more slow purchase.
    const payback = Math.min(paybackCap(at, target, paybackCapEnd), acceptedPayback(run.purchases.flatMap((p) => (p.payback === null ? [] : [p.payback]))));
    if (slot.kind === "unlock") {
      // Payout so the first automation adds TIER_GAIN of the income: the gain is
      // close to proportional to the payout, so two rounds settle it.
      let payout = 1;
      for (let round = 0; round < 3; round++) {
        const trialStage = setSlot(stage, slot, FREE, payout);
        const g = gainOf(trialStage, state, slot);
        payout = (payout * TIER_GAIN * income) / Math.max(g, 1e-12);
      }
      payout = nice(payout);
      const priced = setSlot(stage, slot, FREE, payout);
      stage = setSlot(stage, slot, payback * gainOf(priced, state, slot), payout);
    } else {
      stage = setSlot(stage, slot, payback * gainOf(stage, state, slot));
    }
    if (process.env.DEBUG) console.log(i, slot.kind, slot.id, clock(at), "income", income.toPrecision(3), "payback", payback.toFixed(1));
  });

  // Pace: lifestyle markers from the income curve, the goal for the target length.
  const n = base.lifestyle.length;
  const trace = playStage(stage, KEEN, { at: target }).trace;
  const incomeAt = (t: number) => trace[Math.min(trace.length - 1, Math.round(t / TRACE_SECONDS))]!;
  const markers = base.lifestyle.slice(0, -1).map((_, i) => nice(KEEN.impulse * incomeAt(((i + 1) / n) * target)));
  const withGoal = (goal: number) => withLifestyle(stage, [...markers, nice(goal)]);
  const end = incomeAt(target);
  const goal = solve((g) => playStage(withGoal(g)).seconds, target, end, end * 1e4, 30, true);
  return withGoal(goal);
}

// Only when run as the builder itself (build.mjs), not when bundled into another tool.
const id = /build\.m?[jt]s$/.test(process.argv[1] ?? "") ? process.argv[2] : undefined;
if (id) {
  const depth = gameBalance.stages.findIndex((s) => s.id === id);
  const base = gameBalance.stages[depth];
  if (!base) throw new Error(`No stage ${id}`);
  const settings = STAGE_SETTINGS[id]!;
  const target = targetMinutes(depth) * 60;
  const stage = process.argv.includes("--goal-only") ? priceGoal(base, target) : build(base, target, settings);
  const run = playStage(stage);
  const c = check(run);
  console.log(`${base.name}: skill exponent ${settings.exponent} to ${settings.lateExponent}, automation growth ${settings.agentCostGrowth}, ${clock(run.seconds)} (target ${clock(target)}), ${run.purchases.length} purchases`);
  console.log(
    `  worst jump ${c.worstJump.ratio.toFixed(2)}x (${c.worstJump.later?.label} after ${c.worstJump.earlier?.label}), longest wait ${clock(c.longestWait.wait)} (${c.longestWait.label}), skipped ${run.skipped.join(", ") || "nothing"}`,
  );
  console.log(`  first automation ${clock(c.firstAgent)}, second gig ${clock(c.secondGig)}`);
  for (const p of run.purchases) {
    if (p.kind !== "agent" && !(p.kind === "skill" && run.purchases.find((q) => q.kind === "skill" && q.id === p.id) !== p)) {
      console.log(`  ${clock(p.t)} ${p.payback === null ? "      " : clock(p.payback).padStart(6)} ${money(p.price).padEnd(9)} ${p.label}`);
    }
  }
  if (process.argv.includes("--write")) {
    writeBalance(`src/stages/${id}/balance.ts`, stage);
    console.log(`  written to src/stages/${id}/balance.ts`);
  }
}
