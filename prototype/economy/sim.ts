// PROTOTYPE - the economy simulator. Plays one stage from zero through the
// game's real rules module with a simulated keen player, and records every
// purchase with its payback time. Used by play-game.ts (the report) and
// tune.ts (the balance tuner).
//
// The keen player:
// - taps the gig he works by hand `taps` times a second, all the time, and
//   always works his best-paying open gig;
// - looks at the shop every `reaction` seconds and buys at once when the
//   best purchase is affordable;
// - judges every income purchase (automation, skill level, equipment, a gig
//   unlock together with its first automation) by its payback time: price
//   divided by the money per second it adds, his own tapping included. He
//   picks the one that pays back soonest counting the wait to afford it, and
//   only if it still gets him to the stage goal sooner (otherwise he saves);
// - buys the next lifestyle item as soon as it costs no more than `impulse`
//   seconds of income (lifestyle earns nothing: it is a progress marker), and
//   saves for it when nothing else would get him to the goal sooner;
// - plays the stage's signature mechanic with a simple policy: always posts a
//   thread, always accepts a funding round, always claims an anomaly, takes
//   headlines as they come (never lobbies, works another market while his
//   own is frozen), and gets a middling review grade (the middle grade's
//   bonus, whatever his tapping earned). The casino is not played.
//
// He judges purchases on his income without any mechanic in force (a thread
// or a headline would distort the paybacks); the money a mechanic brings is
// measured apart, as the mechanic's share of the stage's income.

import { advance, applyAction, createGame, readGame } from "../../src/rules/rules.ts";
import type { Action, GameBalance, GameState, StageBalance } from "../../src/rules/rules.ts";
import { gameBalance } from "../../src/stages/gameBalance.ts";

export interface Player {
  /** Taps a second on the gig worked by hand. */
  taps: number;
  /** Seconds between looks at the shop. */
  reaction: number;
  /** A lifestyle item is bought on impulse when it costs at most this many seconds of income. */
  impulse: number;
}

export const KEEN: Player = { taps: 4, reaction: 0.5, impulse: 30 };

export type Kind = "agent" | "unlock" | "skill" | "equipment" | "lifestyle" | "goal";

export interface Purchase {
  /** Seconds into the stage. */
  t: number;
  /** Seconds since the previous purchase. */
  wait: number;
  kind: Kind;
  /** The item's id (a gig id for agents and unlocks). */
  id: string;
  label: string;
  price: number;
  /** Income per second before the purchase, the player's own tapping included. */
  income: number;
  /** Money per second the purchase adds; 0 for lifestyle. */
  gain: number;
  /** price / gain in seconds; null for lifestyle. */
  payback: number | null;
  /** True for the automation that reaches a milestone (doubling its gig's speed). */
  milestone: boolean;
}

export interface StageRun {
  stage: StageBalance;
  finished: boolean;
  seconds: number;
  purchases: Purchase[];
  /** Items never bought before the stage goal: locked gigs, skills at level 0, equipment. */
  skipped: string[];
  /** Income per second (tapping included) sampled every TRACE_SECONDS from the start. */
  trace: number[];
  /** The game when the run stopped. */
  state: GameState;
  /** All money earned in the stage (gigs, taps and the mechanic). */
  earned: number;
  /** Money the signature mechanic brought: bonuses, plus extra (or lost) income while it was in force. */
  signatureEarned: number;
  /** How often the mechanic was used: threads posted, reviews, rounds accepted, headlines, anomalies claimed. */
  signatureUses: number;
}

/** For probe runs: stop early instead of at the stage goal. */
export interface Stop {
  /** Stop at this many seconds. */
  at?: number;
  /** Stop once every gig, skill and equipment item has been bought at least once. */
  allBought?: boolean;
}

export const TRACE_SECONDS = 5;

const TICK = 0.25;
/** Give up after this much play: a stage far too slow would otherwise run for ever. */
const CAP_SECONDS = 4 * 60 * 60;

interface Option {
  kind: Kind;
  id: string;
  label: string;
  actions: Action[];
}

/**
 * Money per second: automation plus the best open gig worked by hand at the
 * player's tap rate, with no signature mechanic in force.
 */
export function incomeOf(stage: StageBalance, s: GameState, player: Player = KEEN): number {
  return liveIncomeOf({ ...stage, signature: undefined }, s, player);
}

/** The market a headline has frozen right now, if any. */
function frozenGig(stage: StageBalance, s: GameState): string | null {
  const active = s.stage.signature.headline.active;
  return stage.signature?.kind === "headline" && active?.kind === "freeze" ? active.gigId : null;
}

/** Money per second as incomeOf, but with the mechanic in force (a thread, a boost; a frozen market is not worked by hand). */
function liveIncomeOf(stage: StageBalance, s: GameState, player: Player = KEEN): number {
  const v = readGame({ offlineCapSeconds: 0, milestones: gameBalance.milestones, stages: [stage] }, s);
  const frozen = frozenGig(stage, s);
  let hand = 0;
  for (const g of v.gigs) {
    if (g.unlocked && g.id !== frozen) hand = Math.max(hand, (g.payout * (1 + player.taps * stage.tapSeconds)) / g.durationSeconds);
  }
  return v.incomePerSecond + hand;
}

/** What some actions would cost, and the state after them (money unchanged), whatever money is held. */
export function trialOf(stage: StageBalance, s: GameState, actions: Action[]): { cost: number; after: GameState } {
  const b: GameBalance = { offlineCapSeconds: 0, milestones: gameBalance.milestones, stages: [stage] };
  let st: GameState = { ...s, money: 1e300 };
  for (const a of actions) st = applyAction(b, st, a);
  return { cost: priceOf(stage, s, actions), after: { ...st, money: s.money } };
}

/** The total price of some actions bought in order from this state. */
function priceOf(stage: StageBalance, s: GameState, actions: Action[]): number {
  const b: GameBalance = { offlineCapSeconds: 0, milestones: gameBalance.milestones, stages: [stage] };
  let st = s;
  let total = 0;
  for (const a of actions) {
    const before = { ...st, money: 1e300 };
    const after = applyAction(b, before, a);
    // Spend relative to a huge sum loses precision; read the price from the view instead.
    total += spent(b, before, a, after);
    st = { ...after, money: s.money };
  }
  return total;
}

function spent(b: GameBalance, before: GameState, a: Action, after: GameState): number {
  if (after === before) return Infinity;
  const v = readGame(b, before);
  switch (a.type) {
    case "buyAgent":
      return v.gigs.find((g) => g.id === a.gigId)!.agentPrice;
    case "unlockGig":
      return v.gigs.find((g) => g.id === a.gigId)!.unlockPrice;
    case "levelSkill":
      return v.skills.find((k) => k.id === a.skillId)!.nextPrice;
    case "buyEquipment":
      return v.equipment.find((e) => e.id === a.equipmentId)!.price;
    case "buyLifestyle":
      return v.lifestyle.find((l) => l.id === a.itemId)!.price;
    default:
      return 0;
  }
}

export function playStage(stage: StageBalance, player: Player = KEEN, stop: Stop = {}): StageRun {
  const b: GameBalance = { offlineCapSeconds: 0, milestones: gameBalance.milestones, stages: [stage] };
  const labels = stage.labels;
  const income = (s: GameState) => incomeOf(stage, s, player);
  const trial = (s: GameState, actions: Action[]) => trialOf(stage, s, actions);

  const options = (s: GameState): Option[] => {
    const v = readGame(b, s);
    const list: Option[] = [];
    for (const g of v.gigs) {
      if (g.unlocked) {
        list.push({ kind: "agent", id: g.id, label: `${labels.automationOne} #${g.agentCount + 1}: ${g.name}`, actions: [{ type: "buyAgent", gigId: g.id }] });
      }
    }
    for (const k of v.skills) {
      list.push({ kind: "skill", id: k.id, label: `${labels.skills}: ${k.name} level ${k.level + 1}`, actions: [{ type: "levelSkill", skillId: k.id }] });
    }
    const eq = v.equipment.find((e) => e.next);
    if (eq) list.push({ kind: "equipment", id: eq.id, label: `${labels.equipment}: ${eq.name}`, actions: [{ type: "buyEquipment", equipmentId: eq.id }] });
    const locked = v.gigs.find((g) => !g.unlocked);
    if (locked) {
      list.push({
        kind: "unlock",
        id: locked.id,
        label: `Unlock: ${locked.name}`,
        actions: [{ type: "unlockGig", gigId: locked.id }, { type: "buyAgent", gigId: locked.id }],
      });
    }
    return list;
  };

  let s = createGame();
  let t = 0;
  let last = 0;
  let lastLook = -Infinity;
  let tapClock = 0;
  const purchases: Purchase[] = [];

  const workBestGig = () => {
    const v = readGame(b, s);
    const frozen = frozenGig(stage, s);
    let best: (typeof v.gigs)[number] | null = null;
    for (const g of v.gigs) {
      if (g.unlocked && g.id !== frozen && (!best || g.payout / g.durationSeconds > best.payout / best.durationSeconds)) best = g;
    }
    if (best && v.currentGig?.id !== best.id) s = applyAction(b, s, { type: "startGig", gigId: best.id });
  };

  const buy = (o: Option, rate: number) => {
    const { cost, after } = trial(s, o.actions);
    const gain = o.kind === "lifestyle" || o.kind === "goal" ? 0 : income(after) - rate;
    for (const a of o.actions) s = applyAction(b, s, a);
    const team = s.stage.agents.find((x) => x.gigId === o.id);
    const milestone = (o.kind === "agent" || o.kind === "unlock") && gameBalance.milestones.counts.includes(team?.count ?? 0);
    purchases.push({ t, wait: t - last, kind: o.kind, id: o.id, label: o.label, price: cost, income: rate, gain, payback: gain > 0 ? cost / gain : null, milestone });
    last = t;
    workBestGig();
  };

  /** Looks at the shop; returns true when something was bought. */
  const look = (): boolean => {
    const rate = income(s);
    const own = s.stage.lifestyleOwned;
    const next = stage.lifestyle[own]!;
    const isGoal = own === stage.lifestyle.length - 1;
    const life: Option = {
      kind: isGoal ? "goal" : "lifestyle",
      id: next.id,
      label: `${isGoal ? "GOAL" : labels.lifestyle}: ${next.name}`,
      actions: [{ type: "buyLifestyle", itemId: next.id }],
    };
    if (next.price <= rate * player.impulse) {
      if (s.money >= next.price) {
        buy(life, rate);
        return true;
      }
      return false;
    }
    const left = stage.lifestyle.slice(own).reduce((sum, l) => sum + l.price, 0);
    const saving = Math.max(0, left - s.money) / rate;
    let best: { o: Option; cost: number } | null = null;
    let bestScore = Infinity;
    for (const o of options(s)) {
      const { cost, after } = trial(s, o.actions);
      const rateAfter = income(after);
      if (!(rateAfter > rate)) continue;
      const wait = Math.max(0, cost - s.money) / rate;
      const moneyAfter = s.money + wait * rate - cost;
      const finish = wait + Math.max(0, left - moneyAfter) / rateAfter;
      if (finish >= saving) continue;
      const score = wait + cost / (rateAfter - rate);
      if (score < bestScore) {
        best = { o, cost };
        bestScore = score;
      }
    }
    if (!best) {
      if (s.money >= next.price) {
        buy(life, rate);
        return true;
      }
      return false;
    }
    if (s.money >= best.cost) {
      buy(best.o, rate);
      return true;
    }
    return false;
  };

  const trace: number[] = [];
  const unbought = () => {
    const v = readGame(b, s);
    return [
      ...v.gigs.filter((g) => !g.unlocked).map((g) => `${labels.gig} ${g.id}`),
      ...v.skills.filter((k) => k.level === 0).map((k) => `skill ${k.id}`),
      ...v.equipment.filter((e) => !e.owned).map((e) => `equipment ${e.id}`),
    ];
  };

  // The signature mechanic: its policy, and the money it brings.
  const mechanic = stage.signature;
  let signatureEarned = 0;
  let signatureUses = 0;
  /** The rules' review bonus is replaced by the middle grade's (money and money earned alike). */
  let reviewCorrection = 0;
  let lastFrozen: string | null = null;
  const bonus = (action: Action) => {
    const before = s.money;
    const next = applyAction(b, s, action);
    if (next === s) return;
    s = next;
    signatureUses++;
    signatureEarned += s.money - before;
  };
  const playMechanic = () => {
    switch (mechanic?.kind) {
      case "thread": {
        const next = applyAction(b, s, { type: "postThread" });
        if (next !== s) signatureUses++;
        s = next;
        break;
      }
      case "review": {
        if (!s.stage.signature.review.pending) break;
        const middle = mechanic.grades[Math.floor(mechanic.grades.length / 2)]!;
        const fair = middle.bonusSeconds * liveIncomeOf(stage, s, { ...player, taps: 0 });
        const before = s.money;
        s = applyAction(b, s, { type: "acknowledgeReview" });
        const paid = s.money - before;
        s = { ...s, money: before + fair };
        reviewCorrection += fair - paid;
        signatureUses++;
        signatureEarned += fair;
        break;
      }
      case "funding":
        if (s.stage.signature.funding.offer) bonus({ type: "acceptFunding" });
        break;
      case "anomaly":
        if (s.stage.signature.anomaly.active) bonus({ type: "claimAnomaly" });
        break;
      case "headline": {
        const frozen = frozenGig(stage, s);
        if (frozen !== lastFrozen) {
          lastFrozen = frozen;
          workBestGig();
        }
        break;
      }
      default:
        break;
    }
  };

  workBestGig();
  while (!s.gameComplete && t < Math.min(CAP_SECONDS, stop.at ?? Infinity)) {
    if (t >= trace.length * TRACE_SECONDS) trace.push(income(s));
    if (stop.allBought && unbought().length === 0) break;
    if (t - lastLook >= player.reaction - 1e-9) {
      lastLook = t;
      if (look()) continue;
    }
    playMechanic();
    if (mechanic && mechanic.kind !== "casino") signatureEarned += (liveIncomeOf(stage, s, player) - income(s)) * TICK;
    const headlinesBefore = s.stage.signature.headline.drawn;
    s = advance(b, s, TICK);
    if (s.stage.signature.headline.drawn > headlinesBefore) signatureUses++;
    t += TICK;
    tapClock += player.taps * TICK;
    while (tapClock >= 1) {
      s = applyAction(b, s, { type: "tap" });
      tapClock -= 1;
    }
  }

  return {
    stage,
    finished: s.gameComplete,
    seconds: t,
    purchases,
    skipped: unbought(),
    trace,
    state: s,
    earned: s.moneyEarned + reviewCorrection,
    signatureEarned,
    signatureUses,
  };
}

export interface Checks {
  /** When the first automation was bought, in seconds. */
  firstAgent: number;
  /** When the second gig was unlocked, in seconds. */
  secondGig: number;
  longestWait: Purchase;
  /**
   * The worst case of a purchase paying back faster than a cheaper one bought
   * before it: the earlier payback divided by the later one. Automation that
   * reaches a milestone is left out: doubling a gig's speed is meant to be a
   * bargain.
   */
  worstJump: { ratio: number; earlier: Purchase | null; later: Purchase | null };
}

export function check(run: StageRun): Checks {
  const ps = run.purchases;
  const firstAgent = ps.find((p) => p.kind === "agent" || p.kind === "unlock")?.t ?? Infinity;
  const secondGig = ps.find((p) => p.kind === "unlock")?.t ?? Infinity;
  const longestWait = ps.reduce((a, p) => (p.wait > a.wait ? p : a));
  let worstJump: Checks["worstJump"] = { ratio: 1, earlier: null, later: null };
  ps.forEach((later, j) => {
    if (later.payback === null || later.milestone) return;
    for (const earlier of ps.slice(0, j)) {
      if (earlier.payback === null || earlier.milestone || earlier.price >= later.price) continue;
      const ratio = earlier.payback / later.payback;
      if (ratio > worstJump.ratio) worstJump = { ratio, earlier, later };
    }
  });
  return { firstAgent, secondGig, longestWait, worstJump };
}

export const clock = (sec: number) =>
  `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

export const money = (n: number) =>
  n >= 1e12
    ? `$${+(n / 1e12).toPrecision(3)}T`
    : n >= 1e9
      ? `$${+(n / 1e9).toPrecision(3)}B`
      : n >= 1e6
        ? `$${+(n / 1e6).toPrecision(3)}M`
        : n >= 1e3
          ? `$${+(n / 1e3).toPrecision(3)}K`
          : `$${+n.toPrecision(3)}`;
