// PROTOTYPE - throwaway. Plays the bedroom stage through the game's real
// rules module and balance table (src/rules), with the same simulated player
// as play.mjs, so the 15-30 minute target is checked with every system in
// place: gigs paid in lumps on completion, agents, skills, equipment, lifestyle.
//
//   node --experimental-strip-types prototype/economy/play-real.ts [--log] [--taps=2]

import { balance as b } from "../../src/rules/balance.ts";
import { advance, applyAction, createGame, readGame } from "../../src/rules/rules.ts";
import type { Action, GameState } from "../../src/rules/rules.ts";

const IMPULSE_SECONDS = 30;
const ACTION_SECONDS = 2;
const TICK = 0.25;

const args = process.argv.slice(2);
const showLog = args.includes("--log");
const tapsArg = args.find((a) => a.startsWith("--taps="));
const tapsPerSecond = tapsArg ? Number(tapsArg.split("=")[1]) : 2;

interface Option {
  label: string;
  actions: Action[];
  milestone?: boolean;
  firstAgent?: boolean;
}

/** Estimated money per second: agents plus the best gig worked by hand with tapping. */
function income(s: GameState, taps: number): number {
  const v = readGame(b, s);
  let hand = 0;
  for (const g of v.gigs) {
    if (!g.unlocked) continue;
    hand = Math.max(hand, (g.payout * (1 + taps * b.tapSeconds)) / g.durationSeconds);
  }
  return v.agentIncomePerSecond + hand;
}

/** What a list of actions costs from this state, and the state after it (money aside). */
function trial(s: GameState, actions: Action[]): { cost: number; after: GameState } {
  let st: GameState = { ...s, money: 1e15 };
  for (const a of actions) st = applyAction(b, st, a);
  return { cost: 1e15 - st.money, after: { ...st, money: s.money } };
}

function options(s: GameState): Option[] {
  const v = readGame(b, s);
  const list: Option[] = [];
  const locked = v.gigs.find((g) => !g.unlocked);
  for (const g of v.gigs) {
    if (g.unlocked) list.push({ label: `Agent #${g.agentCount + 1} for ${g.name}`, actions: [{ type: "buyAgent", gigId: g.id }], firstAgent: true });
  }
  for (const k of v.skills) list.push({ label: `${k.name} level ${k.level + 1}`, actions: [{ type: "levelSkill", skillId: k.id }] });
  const eq = v.equipment.find((e) => e.next);
  if (eq) list.push({ label: `Equipment: ${eq.name}`, actions: [{ type: "buyEquipment", equipmentId: eq.id }], milestone: true });
  if (locked) {
    list.push({ label: `Unlock gig: ${locked.name}`, actions: [{ type: "unlockGig", gigId: locked.id }, { type: "buyAgent", gigId: locked.id }], milestone: true });
  }
  return list;
}

function lifestyleLeft(s: GameState): number {
  return b.lifestyle.slice(s.lifestyleOwned).reduce((sum, l) => sum + l.price, 0);
}

function play(taps: number) {
  let s = applyAction(b, createGame(), { type: "startGig", gigId: b.gigs[0]!.id });
  let t = 0;
  let last = 0;
  let firstAgent = false;
  let tapClock = 0;
  const purchases: { t: number; gap: number; label: string; milestone: boolean }[] = [];

  const workBestGig = () => {
    const v = readGame(b, s);
    let best = v.gigs[0]!;
    for (const g of v.gigs) if (g.unlocked && g.payout / g.durationSeconds > best.payout / best.durationSeconds) best = g;
    s = applyAction(b, s, { type: "startGig", gigId: best.id });
  };

  const buy = (label: string, actions: Action[], milestone: boolean) => {
    const { cost } = trial(s, actions);
    while (s.money < cost || (t > 0 && t - last < ACTION_SECONDS)) {
      s = advance(b, s, TICK);
      t += TICK;
      tapClock += taps * TICK;
      while (tapClock >= 1) {
        s = applyAction(b, s, { type: "tap" });
        tapClock -= 1;
      }
    }
    for (const a of actions) s = applyAction(b, s, a);
    workBestGig();
    purchases.push({ t, gap: t - last, label, milestone });
    last = t;
  };

  while (!s.stageComplete) {
    const rate = income(s, taps);
    const next = b.lifestyle[s.lifestyleOwned]!;
    const left = lifestyleLeft(s);
    const lifeOption: Action[] = [{ type: "buyLifestyle", itemId: next.id }];
    if (next.price <= rate * IMPULSE_SECONDS) {
      buy(`Lifestyle: ${next.name}`, lifeOption, true);
      continue;
    }
    const saving = Math.max(0, left - s.money) / rate;
    let best: Option | null = null;
    let bestScore = Infinity;
    for (const o of options(s)) {
      const { cost, after } = trial(s, o.actions);
      const wait = Math.max(0, cost - s.money) / rate;
      const moneyAfter = s.money + wait * rate - cost;
      const finish = wait + Math.max(0, left - moneyAfter) / income(after, taps);
      if (finish >= saving) continue;
      const score = wait + cost / (income(after, taps) - rate);
      if (score < bestScore) {
        best = o;
        bestScore = score;
      }
    }
    if (!best) {
      buy(`Lifestyle: ${next.name}`, lifeOption, true);
      continue;
    }
    const isFirst = !!best.firstAgent && !firstAgent;
    if (isFirst) firstAgent = true;
    buy(isFirst ? `First agent: ${best.label}` : best.label, best.actions, !!best.milestone || isFirst);
  }
  return { s, t, purchases };
}

const clock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

const run = play(tapsPerSecond);
console.log(`\nBEDROOM STAGE through the real rules (${tapsPerSecond} taps/s)\n`);
for (const p of run.purchases) {
  if (!showLog && !p.milestone) continue;
  console.log(`  ${clock(p.t)}  ${clock(p.gap).padStart(6)}  ${p.label}`);
}
const worst = run.purchases.reduce((a, p) => (p.gap > a.gap ? p : a));
const v = readGame(b, run.s);
console.log(`\n  ${clock(run.t)}  STAGE COMPLETE  (${run.purchases.length} purchases, longest wait ${clock(worst.gap)} before "${worst.label}")`);
console.log(`  agents: ${v.gigs.map((g) => `${g.id} ${g.agentCount}`).join(", ")}; skills: ${v.skills.map((k) => `${k.id} ${k.level}`).join(", ")}`);
for (const taps of [0, 1, 2, 4]) {
  const r = play(taps);
  const w = r.purchases.reduce((a, p) => (p.gap > a.gap ? p : a));
  console.log(`  ${taps} taps/s: ${clock(r.t)} total, longest wait ${clock(w.gap)}, ${r.purchases.length} purchases`);
}
console.log("");
