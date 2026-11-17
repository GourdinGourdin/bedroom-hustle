import { describe, expect, it } from "vitest";
import { advance, advanceAway, applyAction, createGame, loadGame, readGame, saveGame } from "./rules";
import type { Action, GameBalance, GameState, SignatureBalance, StageBalance, StageLabels } from "./rules";

// Small one- or two-stage balances with round numbers, one per signature mechanic.
const LABELS: StageLabels = {
  gigs: "Gigs",
  gig: "gig",
  automation: "Agents",
  automationOne: "agent",
  automationVerb: "Hire",
  upgrades: "Upgrades",
  skills: "Skills",
  equipment: "Equipment",
  lifestyle: "Lifestyle",
};

/** A stage with two free gigs (10 s, pays 100) and a locked third, cheap agents, and the given mechanic. */
function stageWith(id: string, signature?: SignatureBalance): StageBalance {
  return {
    id,
    name: id,
    tagline: "A test stage.",
    labels: LABELS,
    tapSeconds: 1,
    agentCostGrowth: 1,
    gigs: [
      { id: "a", name: "Market A", unlockPrice: 0, durationSeconds: 10, payout: 100, agentBaseCost: 10 },
      { id: "b", name: "Market B", unlockPrice: 0, durationSeconds: 10, payout: 100, agentBaseCost: 10 },
      { id: "c", name: "Market C", unlockPrice: 1_000_000, durationSeconds: 10, payout: 100, agentBaseCost: 10 },
    ],
    skills: [],
    equipment: [],
    lifestyle: [{ id: "goal", name: "Test goal", price: 1_000_000_000 }],
    ...(signature ? { signature } : {}),
  };
}

const balanceOf = (...stages: StageBalance[]): GameBalance => ({
  offlineCapSeconds: 100_000,
  milestones: { counts: [1000], speedMultiplier: 2 },
  stages,
});

const THREAD: SignatureBalance = { kind: "thread", durationSeconds: 30, cooldownSeconds: 60, incomeMultiplier: 2 };
const REVIEW: SignatureBalance = {
  kind: "review",
  intervalSeconds: 180,
  grades: [
    { name: "Needs improvement", handGigs: 0, bonusSeconds: 30 },
    { name: "Meets expectations", handGigs: 10, bonusSeconds: 60 },
    { name: "Exceeds expectations", handGigs: 20, bonusSeconds: 120 },
  ],
};
const FUNDING: SignatureBalance = {
  kind: "funding",
  intervalSeconds: 100,
  offerSeconds: 20,
  payoutSeconds: 60,
  roundNames: ["Pre-seed", "Seed", "Series A"],
};
const HEADLINE_BOOST: SignatureBalance = {
  kind: "headline",
  intervalSeconds: 100,
  boostSeconds: 20,
  boostMultiplier: 3,
  freezeSeconds: 40,
  freezeChance: 0,
  lobbyingPriceSeconds: 10,
};
const HEADLINE_FREEZE: SignatureBalance = { ...HEADLINE_BOOST, freezeChance: 1 };
const ANOMALY: SignatureBalance = { kind: "anomaly", intervalSeconds: 100, availableSeconds: 15, payoutSeconds: 300 };

function play(balance: GameBalance, state: GameState, ...actions: Action[]): GameState {
  return actions.reduce((game, action) => applyAction(balance, game, action), state);
}

/** A game with `money` given through the casino, so tests can buy agents. */
function withMoney(balance: GameBalance, money: number, seed = 0): GameState {
  return play(balance, createGame(seed), { type: "casinoResult", amount: money });
}

/** A game with `count` agents on gig a, and no money left. */
function withAgents(balance: GameBalance, count: number, seed = 0): GameState {
  let game = withMoney(balance, count * 10, seed);
  for (let i = 0; i < count; i++) game = play(balance, game, { type: "buyAgent", gigId: "a" });
  return game;
}

const money = (balance: GameBalance, state: GameState) => readGame(balance, state).money;
const signature = (balance: GameBalance, state: GameState) => readGame(balance, state).signature;

describe("the stage contract for signature mechanics", () => {
  it("shows no signature mechanic on a stage that declares none", () => {
    const balance = balanceOf(stageWith("plain"));
    expect(signature(balance, createGame())).toBeNull();
  });

  it("shows the casino on a stage that declares it, with nothing to trigger", () => {
    const balance = balanceOf(stageWith("screen", { kind: "casino" }));
    expect(signature(balance, createGame())).toEqual({ kind: "casino", trigger: null });
  });

  it("gives the action that triggers the mechanic now, and none when it cannot be triggered", () => {
    const balance = balanceOf(stageWith("room", THREAD));
    const game = createGame();
    expect(signature(balance, game)?.trigger).toEqual({ type: "postThread" });
    const posted = play(balance, game, { type: "postThread" });
    expect(signature(balance, posted)?.trigger).toBeNull();
  });
});

describe("the thread", () => {
  const balance = balanceOf(stageWith("room", THREAD), stageWith("next"));

  it("can be posted in a new game and shows its numbers", () => {
    expect(signature(balance, createGame())).toEqual({
      kind: "thread",
      active: false,
      activeRemainingSeconds: 0,
      cooldownRemainingSeconds: 0,
      canPost: true,
      durationSeconds: 30,
      cooldownSeconds: 60,
      incomeMultiplier: 2,
      trigger: { type: "postThread" },
    });
  });

  it("doubles what a finished gig pays while live, and pays the normal amount once it is over", () => {
    let game = play(balance, createGame(), { type: "postThread" }, { type: "startGig", gigId: "a" });
    game = advance(balance, game, 30);
    expect(money(balance, game)).toBe(600);
    game = advance(balance, game, 10);
    expect(money(balance, game)).toBe(700);
  });

  it("doubles what agents earn, and shows the doubled income per second", () => {
    let game = withAgents(balance, 2);
    game = play(balance, game, { type: "postThread" });
    expect(readGame(balance, game).incomePerSecond).toBe(40);
    game = advance(balance, game, 10);
    expect(money(balance, game)).toBe(400);
  });

  it("splits a long stretch of time at the end of the window", () => {
    let game = withAgents(balance, 1);
    game = play(balance, game, { type: "postThread" });
    game = advance(balance, game, 50);
    // 3 completions in the window at 200, then 2 at 100.
    expect(money(balance, game)).toBe(800);
  });

  it("counts down while live, then runs a cooldown before the next post", () => {
    let game = play(balance, createGame(), { type: "postThread" });
    game = advance(balance, game, 12);
    expect(signature(balance, game)).toMatchObject({ active: true, activeRemainingSeconds: 18, canPost: false });
    game = advance(balance, game, 18);
    expect(signature(balance, game)).toMatchObject({
      active: false,
      activeRemainingSeconds: 0,
      cooldownRemainingSeconds: 60,
      canPost: false,
    });
    game = advance(balance, game, 59);
    expect(signature(balance, game)).toMatchObject({ cooldownRemainingSeconds: 1, canPost: false });
    game = advance(balance, game, 1);
    expect(signature(balance, game)).toMatchObject({ cooldownRemainingSeconds: 0, canPost: true });
  });

  it("cannot be posted again while live or cooling down", () => {
    let game = play(balance, createGame(), { type: "postThread" });
    game = advance(balance, game, 10);
    expect(play(balance, game, { type: "postThread" })).toEqual(game);
    game = advance(balance, game, 40);
    expect(play(balance, game, { type: "postThread" })).toEqual(game);
  });

  it("does nothing outside its stage, and is gone once the stage is left", () => {
    let game = play(balance, withMoney(balance, 1_000_000_000), { type: "postThread" }, { type: "buyLifestyle", itemId: "goal" });
    expect(readGame(balance, game).stage.id).toBe("next");
    expect(signature(balance, game)).toBeNull();
    game = play(balance, withMoney(balance, 1_000_000_000), { type: "buyLifestyle", itemId: "goal" });
    const posted = play(balance, game, { type: "postThread" });
    expect(posted).toEqual(game);
  });

  it("is paused while the player is away, and does not double offline earnings", () => {
    let game = play(balance, withAgents(balance, 1), { type: "postThread" });
    game = advance(balance, game, 10);
    const before = money(balance, game);
    game = advanceAway(balance, game, 1000);
    expect(money(balance, game) - before).toBe(10_000);
    expect(signature(balance, game)).toMatchObject({ active: true, activeRemainingSeconds: 20 });
  });
});

describe("the performance review", () => {
  const balance = balanceOf(stageWith("ratrace", REVIEW));

  it("counts down to the next review and shows how many hand-finished gigs each grade needs", () => {
    let game = createGame();
    game = advance(balance, game, 60);
    expect(signature(balance, game)).toEqual({
      kind: "review",
      nextInSeconds: 120,
      intervalSeconds: 180,
      handGigs: 0,
      grades: [
        { name: "Needs improvement", handGigs: 0, bonusSeconds: 30, bonus: 0 },
        { name: "Meets expectations", handGigs: 10, bonusSeconds: 60, bonus: 0 },
        { name: "Exceeds expectations", handGigs: 20, bonusSeconds: 120, bonus: 0 },
      ],
      pending: null,
      trigger: null,
    });
  });

  it("counts the gigs finished by hand since the last review, and prices each grade's bonus from current income", () => {
    let game = withAgents(balance, 1);
    game = play(balance, game, { type: "startGig", gigId: "a" });
    game = advance(balance, game, 30);
    const view = signature(balance, game);
    // Income now: 10 a second from the agent and 10 from the hand gig.
    expect(view).toMatchObject({ handGigs: 3 });
    expect(view?.kind === "review" && view.grades.map((grade) => grade.bonus)).toEqual([600, 1200, 2400]);
  });

  it("gives Meets expectations for 10 to 19 hand-finished gigs, with a bonus of 60 seconds of income", () => {
    let game = play(balance, createGame(), { type: "startGig", gigId: "a" });
    game = advance(balance, game, 180);
    expect(signature(balance, game)).toMatchObject({
      pending: { grade: "Meets expectations", handGigs: 18, bonus: 600 },
      trigger: { type: "acknowledgeReview" },
    });
  });

  it("gives Needs improvement with no hand-finished gigs, still paying 30 seconds of income", () => {
    let game = withAgents(balance, 2);
    game = advance(balance, game, 180);
    expect(signature(balance, game)).toMatchObject({ pending: { grade: "Needs improvement", handGigs: 0, bonus: 600 } });
  });

  it("gives Exceeds expectations when taps push the count over its threshold", () => {
    let game = play(balance, createGame(), { type: "startGig", gigId: "a" });
    for (let i = 0; i < 100; i++) game = play(balance, game, { type: "tap" });
    game = advance(balance, game, 180);
    expect(signature(balance, game)).toMatchObject({
      pending: { grade: "Exceeds expectations", handGigs: 28, bonus: 1200 },
    });
  });

  it("pays its bonus when acknowledged, then starts counting again from zero", () => {
    let game = play(balance, createGame(), { type: "startGig", gigId: "a" });
    game = advance(balance, game, 180);
    const before = money(balance, game);
    game = play(balance, game, { type: "acknowledgeReview" });
    expect(money(balance, game)).toBe(before + 600);
    expect(signature(balance, game)).toMatchObject({ pending: null, handGigs: 0, nextInSeconds: 180 });
    expect(play(balance, game, { type: "acknowledgeReview" })).toEqual(game);
  });

  it("never takes money away: with no income it pays nothing", () => {
    let game = withMoney(balance, 50);
    game = advance(balance, game, 180);
    expect(signature(balance, game)).toMatchObject({ pending: { bonus: 0 } });
    game = play(balance, game, { type: "acknowledgeReview" });
    expect(money(balance, game)).toBe(50);
  });

  it("waits to be acknowledged: no second review piles up meanwhile", () => {
    let game = play(balance, createGame(), { type: "startGig", gigId: "a" });
    game = advance(balance, game, 180);
    const pending = signature(balance, game);
    game = advance(balance, game, 1000);
    const later = signature(balance, game);
    expect(later?.kind === "review" && later.pending).toEqual(pending?.kind === "review" && pending.pending);
    expect(later).toMatchObject({ nextInSeconds: 180 });
  });

  it("does not progress while the player is away: no review comes due", () => {
    let game = withAgents(balance, 1);
    game = advance(balance, game, 100);
    game = advanceAway(balance, game, 10_000);
    expect(signature(balance, game)).toMatchObject({ pending: null, nextInSeconds: 80 });
  });

  it("keeps at most the one pending review across time away", () => {
    let game = withAgents(balance, 1);
    game = advance(balance, game, 180);
    game = advanceAway(balance, game, 10_000);
    game = play(balance, game, { type: "acknowledgeReview" });
    expect(signature(balance, game)).toMatchObject({ pending: null, nextInSeconds: 180 });
  });

  it("does nothing outside its stage", () => {
    const other = balanceOf(stageWith("plain"));
    let game = play(other, createGame(), { type: "startGig", gigId: "a" });
    game = advance(other, game, 180);
    expect(play(other, game, { type: "acknowledgeReview" })).toEqual(game);
  });
});

describe("the funding round", () => {
  const balance = balanceOf(stageWith("office", FUNDING));

  it("has no offer until its interval has passed, then shows one with its remaining time and payout", () => {
    let game = withAgents(balance, 1);
    game = advance(balance, game, 99);
    expect(signature(balance, game)).toMatchObject({ kind: "funding", nextInSeconds: 1, offer: null, trigger: null });
    game = advance(balance, game, 6);
    expect(signature(balance, game)).toEqual({
      kind: "funding",
      nextInSeconds: null,
      offer: { name: "Pre-seed", remainingSeconds: 15, durationSeconds: 20, payout: 600 },
      trigger: { type: "acceptFunding" },
    });
  });

  it("pays several minutes of current income when accepted", () => {
    let game = withAgents(balance, 2);
    game = advance(balance, game, 100);
    const before = money(balance, game);
    game = play(balance, game, { type: "acceptFunding" });
    expect(money(balance, game)).toBe(before + 1200);
    expect(signature(balance, game)).toMatchObject({ offer: null, nextInSeconds: 100 });
  });

  it("expires with no penalty when ignored, and the next one comes an interval later", () => {
    let game = withAgents(balance, 1);
    game = advance(balance, game, 120);
    expect(signature(balance, game)).toMatchObject({ offer: null, nextInSeconds: 100 });
    expect(money(balance, game)).toBe(120 * 10);
    expect(play(balance, game, { type: "acceptFunding" })).toEqual(game);
  });

  it("names each round in turn", () => {
    let game = createGame();
    const names: string[] = [];
    for (let i = 0; i < 4; i++) {
      game = advance(balance, game, 100);
      const view = signature(balance, game);
      names.push(view?.kind === "funding" ? (view.offer?.name ?? "") : "");
      game = play(balance, game, { type: "acceptFunding" });
    }
    expect(names).toEqual(["Pre-seed", "Seed", "Series A", "Series A"]);
  });

  it("does not progress while the player is away", () => {
    let game = advance(balance, createGame(), 50);
    game = advanceAway(balance, game, 10_000);
    expect(signature(balance, game)).toMatchObject({ offer: null, nextInSeconds: 50 });
    game = advance(balance, game, 55);
    game = advanceAway(balance, game, 10_000);
    expect(signature(balance, game)).toMatchObject({ offer: { remainingSeconds: 15 } });
  });

  it("does nothing outside its stage", () => {
    const other = balanceOf(stageWith("plain"));
    const game = advance(other, createGame(), 500);
    expect(play(other, game, { type: "acceptFunding" })).toEqual(game);
  });
});

describe("the headline", () => {
  const boosts = balanceOf(stageWith("world", HEADLINE_BOOST));
  const freezes = balanceOf(stageWith("world", HEADLINE_FREEZE));
  const mixed = balanceOf(stageWith("world", { ...HEADLINE_BOOST, boostSeconds: 40, freezeChance: 0.5 }));

  const headline = (balance: GameBalance, state: GameState) => {
    const view = signature(balance, state);
    return view?.kind === "headline" ? view.active : undefined;
  };

  it("has none until its interval has passed, then hits one entered market", () => {
    let game = advance(boosts, createGame(), 99);
    expect(signature(boosts, game)).toMatchObject({ kind: "headline", nextInSeconds: 1, active: null, trigger: null });
    game = advance(boosts, game, 1);
    expect(headline(boosts, game)).toMatchObject({ kind: "boost", remainingSeconds: 20, durationSeconds: 20 });
    expect(["a", "b"]).toContain(headline(boosts, game)?.gigId);
  });

  it("never hits a market the player has not entered", () => {
    for (let seed = 0; seed < 20; seed++) {
      const game = advance(boosts, createGame(seed), 100);
      expect(headline(boosts, game)?.gigId).not.toBe("c");
    }
  });

  it("shows the market's name", () => {
    const game = advance(boosts, createGame(), 100);
    const active = headline(boosts, game);
    expect(active?.marketName).toBe(active?.gigId === "a" ? "Market A" : "Market B");
  });

  it("boosts the market's income for a short time", () => {
    let game = withMoney(boosts, 20);
    game = play(boosts, game, { type: "buyAgent", gigId: "a" }, { type: "buyAgent", gigId: "b" });
    game = advance(boosts, game, 100);
    const hit = headline(boosts, game)!.gigId;
    expect(readGame(boosts, game).gigs.find((gig) => gig.id === hit)?.agentIncomePerSecond).toBe(30);
    expect(readGame(boosts, game).incomePerSecond).toBe(40);
    const before = money(boosts, game);
    game = advance(boosts, game, 20);
    expect(money(boosts, game) - before).toBe(2 * 300 + 2 * 100);
    expect(headline(boosts, game)).toBeNull();
    expect(readGame(boosts, game).incomePerSecond).toBe(20);
  });

  it("freezes the market for a short time: it earns nothing, by hand or automated, while the others carry on", () => {
    let game = withMoney(freezes, 20);
    game = play(freezes, game, { type: "buyAgent", gigId: "a" }, { type: "buyAgent", gigId: "b" });
    game = advance(freezes, game, 100);
    const hit = headline(freezes, game)!.gigId;
    game = play(freezes, game, { type: "startGig", gigId: hit });
    expect(readGame(freezes, game).incomePerSecond).toBe(10);
    const before = money(freezes, game);
    for (let i = 0; i < 20; i++) game = play(freezes, game, { type: "tap" });
    game = advance(freezes, game, 40);
    expect(money(freezes, game) - before).toBe(400);
    expect(headline(freezes, game)).toBeNull();
  });

  it("shows the lobbying price before paying, and paying it ends the freeze", () => {
    let game = withAgents(freezes, 2);
    game = play(freezes, game, { type: "casinoResult", amount: 1000 });
    game = advance(freezes, game, 100);
    // Income before the freeze: 20 a second; the price is 10 seconds of it.
    expect(headline(freezes, game)).toMatchObject({ kind: "freeze", lobbyingPrice: 200, canLobby: true });
    expect(signature(freezes, game)?.trigger).toEqual({ type: "lobby" });
    const before = money(freezes, game);
    game = play(freezes, game, { type: "lobby" });
    expect(money(freezes, game)).toBe(before - 200);
    expect(headline(freezes, game)).toBeNull();
    expect(signature(freezes, game)).toMatchObject({ nextInSeconds: 100 });
  });

  it("cannot be lobbied away without the money, nor when it is a boost", () => {
    let game = withAgents(freezes, 2);
    game = advance(freezes, game, 100);
    game = play(freezes, game, { type: "casinoResult", amount: -money(freezes, game) });
    expect(headline(freezes, game)).toMatchObject({ canLobby: false });
    expect(signature(freezes, game)?.trigger).toBeNull();
    expect(play(freezes, game, { type: "lobby" })).toEqual(game);

    const boosted = advance(boosts, withMoney(boosts, 1000), 100);
    expect(headline(boosts, boosted)).toMatchObject({ kind: "boost", canLobby: false });
    expect(play(boosts, boosted, { type: "lobby" })).toEqual(boosted);
  });

  it("comes from the seed: the same seed and actions give the same headlines", () => {
    const run = (seed: number) => {
      let game = createGame(seed);
      const seen: string[] = [];
      for (let i = 0; i < 12; i++) {
        game = advance(mixed, game, 100);
        const active = headline(mixed, game);
        seen.push(`${active?.kind}:${active?.gigId}`);
        game = advance(mixed, game, 40);
      }
      return { seen, game };
    };
    expect(run(7)).toEqual(run(7));
    expect(new Set(run(7).seen).size).toBeGreaterThan(1);
    expect(run(7).seen).not.toEqual(run(8).seen);
  });

  it("keeps its draws across a save, so a reloaded game sees the same headlines", () => {
    let game = advance(mixed, createGame(3), 250);
    const reloaded = loadGame(mixed, saveGame(game));
    game = advance(mixed, game, 300);
    expect(advance(mixed, reloaded, 300)).toEqual(game);
  });

  it("does not progress while the player is away, and does not change offline earnings", () => {
    let game = withAgents(freezes, 1);
    game = advance(freezes, game, 100);
    game = play(freezes, game, { type: "startGig", gigId: "b" });
    const active = headline(freezes, game);
    const before = money(freezes, game);
    game = advanceAway(freezes, game, 1000);
    expect(money(freezes, game) - before).toBe(10_000);
    expect(headline(freezes, game)).toEqual(active);
  });

  it("does nothing outside its stage", () => {
    const other = balanceOf(stageWith("plain"));
    const game = advance(other, withMoney(other, 1000), 500);
    expect(play(other, game, { type: "lobby" })).toEqual(game);
  });
});

describe("the anomaly", () => {
  const balance = balanceOf(stageWith("universe", ANOMALY));

  it("appears once its interval has passed, for a short time, worth a large multiple of current income", () => {
    let game = withAgents(balance, 1);
    game = advance(balance, game, 99);
    expect(signature(balance, game)).toMatchObject({ kind: "anomaly", nextInSeconds: 1, active: null, trigger: null });
    game = advance(balance, game, 5);
    expect(signature(balance, game)).toEqual({
      kind: "anomaly",
      nextInSeconds: null,
      active: { remainingSeconds: 11, durationSeconds: 15, payout: 3000 },
      trigger: { type: "claimAnomaly" },
    });
  });

  it("pays when claimed in time", () => {
    let game = withAgents(balance, 1);
    game = advance(balance, game, 110);
    const before = money(balance, game);
    game = play(balance, game, { type: "claimAnomaly" });
    expect(money(balance, game)).toBe(before + 3000);
    expect(signature(balance, game)).toMatchObject({ active: null, nextInSeconds: 100 });
    expect(play(balance, game, { type: "claimAnomaly" })).toEqual(game);
  });

  it("vanishes with no penalty when missed", () => {
    let game = withAgents(balance, 1);
    game = advance(balance, game, 115);
    expect(signature(balance, game)).toMatchObject({ active: null, nextInSeconds: 100 });
    expect(money(balance, game)).toBe(1100);
    expect(play(balance, game, { type: "claimAnomaly" })).toEqual(game);
  });

  it("does not progress while the player is away", () => {
    let game = advance(balance, createGame(), 105);
    game = advanceAway(balance, game, 10_000);
    expect(signature(balance, game)).toMatchObject({ active: { remainingSeconds: 10 } });
  });

  it("does nothing outside its stage", () => {
    const other = balanceOf(stageWith("plain"));
    const game = advance(other, createGame(), 500);
    expect(play(other, game, { type: "claimAnomaly" })).toEqual(game);
  });
});

describe("signature mechanics and saves", () => {
  it("keep their state across a save", () => {
    const balance = balanceOf(stageWith("room", THREAD));
    const game = advance(balance, play(balance, createGame(), { type: "postThread" }), 12);
    expect(loadGame(balance, saveGame(game))).toEqual(game);
  });

  it("start fresh when a save has no signature state yet", () => {
    const balance = balanceOf(stageWith("office", FUNDING));
    const game = advance(balance, createGame(), 50);
    const saved = JSON.parse(saveGame(game)) as { state: { stage: Record<string, unknown> } };
    delete saved.state.stage.signature;
    const loaded = loadGame(balance, JSON.stringify(saved));
    expect(loaded.money).toBe(game.money);
    expect(signature(balance, loaded)).toMatchObject({ offer: null, nextInSeconds: 100 });
  });
});
