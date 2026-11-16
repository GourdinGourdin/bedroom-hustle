// PROTOTYPE - throwaway. Plays all four stages of version two through the
// game's real rules module and balance tables (src/stages/gameBalance.ts)
// with a simulated player, and prints a timeline of milestones per stage.
// Passive income carried between stages comes from the rules themselves.
// The casino is ignored.
//
//   npx rolldown prototype/economy/play-game.ts --file /tmp/sim.mjs --platform node
//   node /tmp/sim.mjs [--log] [--quick] [--taps=2]
//
// (Node's own type stripping cannot load src/rules/rules.ts, hence the bundle.)
//
// The player works the best open gig by hand, taps `taps` times a second,
// waits at least ACTION_SECONDS between purchases, buys a lifestyle item as
// soon as it costs less than IMPULSE_SECONDS of income, and otherwise buys
// whatever pays itself back fastest, as long as it also gets him to the stage
// goal sooner. Otherwise he saves for the next lifestyle item.

import { gameBalance as b } from "../../src/stages/gameBalance.ts";
import { advance, applyAction, createGame, currentStage, readGame } from "../../src/rules/rules.ts";
import type { Action, GameState } from "../../src/rules/rules.ts";

const IMPULSE_SECONDS = 30;
const ACTION_SECONDS = 2;
const TICK = 0.5;
/** Give up after this much play: a stage far too slow would otherwise run for ever. */
const CAP_SECONDS = 3 * 60 * 60;

const args = process.argv.slice(2);
const showLog = args.includes("--log");
const quick = args.includes("--quick");
const tapsArg = args.find((a) => a.startsWith("--taps="));
const tapsPerSecond = tapsArg ? Number(tapsArg.split("=")[1]) : 2;

interface Option {
  label: string;
  actions: Action[];
  milestone?: boolean;
  firstAgent?: boolean;
}

/** Estimated money per second: automation, passive income and the best gig worked by hand. */
function income(s: GameState, taps: number): number {
  const v = readGame(b, s);
  const st = currentStage(b, s);
  let hand = 0;
  for (const g of v.gigs) {
    if (!g.unlocked) continue;
    hand = Math.max(hand, (g.payout * (1 + taps * st.tapSeconds)) / g.durationSeconds);
  }
  return v.incomePerSecond + hand;
}

function trial(s: GameState, actions: Action[]): { cost: number; after: GameState } {
  let st: GameState = { ...s, money: 2 ** 52 };
  for (const a of actions) st = applyAction(b, st, a);
  return { cost: 2 ** 52 - st.money, after: { ...st, money: s.money } };
}

function options(s: GameState): Option[] {
  const v = readGame(b, s);
  const one = v.stage.labels.automationOne;
  const list: Option[] = [];
  const locked = v.gigs.find((g) => !g.unlocked);
  for (const g of v.gigs) {
    if (g.unlocked) list.push({ label: `${one} #${g.agentCount + 1}: ${g.name}`, actions: [{ type: "buyAgent", gigId: g.id }], firstAgent: true });
  }
  for (const k of v.skills) list.push({ label: `${k.name} level ${k.level + 1}`, actions: [{ type: "levelSkill", skillId: k.id }] });
  const eq = v.equipment.find((e) => e.next);
  if (eq) list.push({ label: `${v.stage.labels.equipment}: ${eq.name}`, actions: [{ type: "buyEquipment", equipmentId: eq.id }], milestone: true });
  if (locked) {
    list.push({ label: `Unlock: ${locked.name}`, actions: [{ type: "unlockGig", gigId: locked.id }, { type: "buyAgent", gigId: locked.id }], milestone: true });
  }
  return list;
}

interface Purchase {
  t: number;
  gap: number;
  label: string;
  milestone: boolean;
  stage: number;
}

function play(taps: number) {
  let s = createGame();
  let t = 0;
  let last = 0;
  let firstAgentStage = -1;
  let tapClock = 0;
  const purchases: Purchase[] = [];
  const stageEnds: { t: number; passive: number; money: number }[] = [];

  const workBestGig = () => {
    const v = readGame(b, s);
    let best = v.gigs[0]!;
    for (const g of v.gigs) if (g.unlocked && g.payout / g.durationSeconds > best.payout / best.durationSeconds) best = g;
    if (!v.currentGig || v.currentGig.id !== best.id) s = applyAction(b, s, { type: "startGig", gigId: best.id });
  };
  workBestGig();

  const buy = (label: string, actions: Action[], milestone: boolean) => {
    const { cost } = trial(s, actions);
    while ((s.money < cost || (t > 0 && t - last < ACTION_SECONDS)) && t < CAP_SECONDS) {
      s = advance(b, s, TICK);
      t += TICK;
      tapClock += taps * TICK;
      while (tapClock >= 1) {
        s = applyAction(b, s, { type: "tap" });
        tapClock -= 1;
      }
    }
    if (s.money < cost) return;
    const stage = s.stageIndex;
    for (const a of actions) s = applyAction(b, s, a);
    purchases.push({ t, gap: t - last, label, milestone, stage });
    last = t;
    if (s.stageIndex !== stage || s.gameComplete) stageEnds.push({ t, passive: s.passiveIncomePerSecond, money: s.money });
    workBestGig();
  };

  while (!s.gameComplete && t < CAP_SECONDS) {
    const st = currentStage(b, s);
    const rate = income(s, taps);
    const next = st.lifestyle[s.stage.lifestyleOwned]!;
    const left = st.lifestyle.slice(s.stage.lifestyleOwned).reduce((sum, l) => sum + l.price, 0);
    const lifeOption: Action[] = [{ type: "buyLifestyle", itemId: next.id }];
    const isGoal = s.stage.lifestyleOwned === st.lifestyle.length - 1;
    const lifeLabel = isGoal ? `GOAL: ${next.name}` : `${st.labels.lifestyle}: ${next.name}`;
    if (next.price <= rate * IMPULSE_SECONDS) {
      buy(lifeLabel, lifeOption, true);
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
      buy(lifeLabel, lifeOption, true);
      continue;
    }
    const isFirst = !!best.firstAgent && firstAgentStage !== s.stageIndex;
    if (isFirst) firstAgentStage = s.stageIndex;
    buy(isFirst ? `First ${best.label}` : best.label, best.actions, !!best.milestone || isFirst);
  }
  return { s, t, purchases, stageEnds };
}

const clock = (sec: number) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
const money = (n: number) =>
  n >= 1e9 ? `$${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(1)}K` : `$${n.toFixed(0)}`;

const run = play(tapsPerSecond);
console.log(`\nFOUR STAGES through the real rules (${tapsPerSecond} taps/s)`);
let start = 0;
b.stages.forEach((stage, i) => {
  const ps = run.purchases.filter((p) => p.stage === i);
  const end = run.stageEnds[i];
  if (!end || ps.length === 0) {
    console.log(`\n${stage.name.toUpperCase()} not finished within ${clock(CAP_SECONDS)}`);
    return;
  }
  console.log(`\n${stage.name.toUpperCase()} (starts ${clock(start)})`);
  for (const p of ps) if (showLog || p.milestone) console.log(`  ${clock(p.t)}  ${clock(p.gap).padStart(6)}  ${p.label}`);
  const worst = ps.reduce((a, p) => (p.gap > a.gap ? p : a));
  console.log(
    `  -> ${clock(end.t - start)} in stage, ${ps.length} purchases, longest wait ${clock(worst.gap)} ("${worst.label}"); leaves ${money(end.money)} and ${money(end.passive)}/s passive`,
  );
  start = end.t;
});
console.log(`\n  ${clock(run.t)}  GAME COMPLETE\n`);
for (const taps of quick ? [] : [0, 1, 4]) {
  const r = play(taps);
  const w = r.purchases.reduce((a, p) => (p.gap > a.gap ? p : a));
  const per = r.stageEnds.map((e, i) => clock(e.t - (i ? r.stageEnds[i - 1]!.t : 0))).join(" / ");
  console.log(`  ${taps} taps/s: ${clock(r.t)} total (${per}), longest wait ${clock(w.gap)}`);
}
console.log("");
