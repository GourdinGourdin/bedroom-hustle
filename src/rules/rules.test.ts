import { describe, expect, it } from "vitest";
import { advance, advanceAway, applyAction, createGame, loadGame, readGame, saveGame } from "./rules";
import type { GameBalance, GameState, StageBalance, StageLabels } from "./rules";

// A small fixed two-stage balance with round numbers, independent of the real economy.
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

const first: StageBalance = {
  id: "first",
  name: "First",
  tagline: "The first test stage.",
  labels: LABELS,
  tapSeconds: 1,
  agentCostGrowth: 1.5,
  gigs: [
    { id: "post", name: "Test post", unlockPrice: 0, durationSeconds: 10, payout: 5, agentBaseCost: 10 },
    { id: "logo", name: "Test logo", unlockPrice: 20, durationSeconds: 20, payout: 50, agentBaseCost: 40 },
    { id: "app", name: "Test app", unlockPrice: 100, durationSeconds: 40, payout: 400, agentBaseCost: 500 },
  ],
  skills: [
    { id: "words", name: "Test words", baseCost: 10, costGrowth: 2, payoutBoostPerLevel: 0.5, affects: ["post"] },
    { id: "code", name: "Test code", baseCost: 20, costGrowth: 1.5, payoutBoostPerLevel: 1, affects: ["logo", "app"] },
    { id: "charm", name: "Test charm", baseCost: 40, costGrowth: 2, payoutBoostPerLevel: 0.1, affects: ["post", "logo", "app"] },
  ],
  equipment: [
    { id: "mouse", name: "Test mouse", price: 10, speedMultiplier: 2 },
    { id: "screen", name: "Test screen", price: 100, speedMultiplier: 5 },
    { id: "server", name: "Test server", price: 1000, speedMultiplier: 10 },
  ],
  lifestyle: [
    { id: "lamp", name: "Test lamp", price: 10 },
    { id: "sofa", name: "Test sofa", price: 20 },
    { id: "office", name: "Test office", price: 30 },
  ],
};

const second: StageBalance = {
  id: "second",
  name: "Second",
  tagline: "The second test stage.",
  labels: { ...LABELS, gigs: "Deals", automation: "Employees", automationOne: "employee" },
  tapSeconds: 2,
  agentCostGrowth: 2,
  gigs: [{ id: "deal", name: "Test deal", unlockPrice: 0, durationSeconds: 5, payout: 100, agentBaseCost: 100 }],
  skills: [{ id: "pitch", name: "Test pitch", baseCost: 100, costGrowth: 2, payoutBoostPerLevel: 1, affects: ["deal"] }],
  equipment: [{ id: "desk", name: "Test desk", price: 50, speedMultiplier: 2 }],
  lifestyle: [
    { id: "round", name: "Test round", price: 100 },
    { id: "ipo", name: "Test IPO", price: 1000 },
  ],
};

const balance: GameBalance = {
  offlineCapSeconds: 100,
  milestones: { counts: [10, 25, 50, 100], speedMultiplier: 2 },
  stages: [first, second],
};

const started = () => applyAction(balance, createGame(), { type: "startGig", gigId: "post" });

describe("the first gig", () => {
  it("pays its payout when its duration has passed", () => {
    const game = advance(balance, started(), 10);
    expect(readGame(balance, game).money).toBe(5);
  });

  it("pays nothing before its duration has passed", () => {
    const game = advance(balance, started(), 9);
    expect(readGame(balance, game).money).toBe(0);
  });

  it("restarts on its own after completing, and pays again", () => {
    let game = advance(balance, started(), 10);
    game = advance(balance, game, 10);
    expect(readGame(balance, game).money).toBe(10);
  });

  it("completes several times in one long stretch and keeps the leftover time", () => {
    let game = advance(balance, started(), 25);
    expect(readGame(balance, game).money).toBe(10);
    game = advance(balance, game, 5);
    expect(readGame(balance, game).money).toBe(15);
  });
});

describe("tapping", () => {
  it("speeds up the character's gig by the tap strength", () => {
    let game = advance(balance, started(), 8);
    game = applyAction(balance, game, { type: "tap" });
    game = applyAction(balance, game, { type: "tap" });
    expect(readGame(balance, game).money).toBe(5);
  });

  it("does nothing when the character has no gig", () => {
    const game = applyAction(balance, createGame(), { type: "tap" });
    expect(readGame(balance, advance(balance, game, 100)).money).toBe(0);
  });
});

describe("reading the game", () => {
  it("lists the first gig with its payout and duration, idle and open in a new game", () => {
    const view = readGame(balance, createGame());
    expect(view.gigs[0]).toEqual({
      id: "post",
      name: "Test post",
      payout: 5,
      durationSeconds: 10,
      unlockPrice: 0,
      agentBaseCost: 10,
      working: false,
      progress: 0,
      unlocked: true,
      canUnlock: false,
      agentCount: 0,
      agentPrice: 10,
      canBuyAgent: false,
      agentProgress: 0,
      agentIncomePerSecond: 0,
      milestone: { reached: 0, previous: 0, next: 10, progress: 0, speedMultiplier: 1, nextSpeedMultiplier: 2 },
    });
  });

  it("shows how far along the character's gig is", () => {
    const view = readGame(balance, advance(balance, started(), 4));
    expect(view.gigs[0]).toMatchObject({ working: true, progress: 0.4 });
  });

  it("keeps the progress when the gig already being worked is started again", () => {
    let game = advance(balance, started(), 4);
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    expect(readGame(balance, game).gigs[0]?.progress).toBe(0.4);
  });

  it("ignores starting a gig that does not exist", () => {
    const game = applyAction(balance, createGame(), { type: "startGig", gigId: "nope" });
    expect(readGame(balance, game).gigs[0]?.working).toBe(false);
  });
});

/** A game where the character has earned `money` from the first gig and is still working it. */
function withMoney(money: number) {
  const game = advance(balance, started(), (money / 5) * 10);
  expect(readGame(balance, game).money).toBe(money);
  return game;
}

describe("locked gigs", () => {
  it("lists every gig with its unlock price, locked except the free one", () => {
    const gigs = readGame(balance, createGame()).gigs;
    expect(gigs.map((gig) => [gig.id, gig.unlockPrice, gig.unlocked])).toEqual([
      ["post", 0, true],
      ["logo", 20, false],
      ["app", 100, false],
    ]);
  });

  it("cannot be started", () => {
    const game = applyAction(balance, createGame(), { type: "startGig", gigId: "logo" });
    const view = readGame(balance, advance(balance, game, 100));
    expect(view.gigs.some((gig) => gig.working)).toBe(false);
    expect(view.money).toBe(0);
  });

  it("does not stop the gig the character is working when he tries to start one", () => {
    let game = applyAction(balance, started(), { type: "startGig", gigId: "logo" });
    game = advance(balance, game, 10);
    expect(readGame(balance, game).money).toBe(5);
  });
});

describe("unlocking a gig", () => {
  it("deducts the price and makes the gig startable", () => {
    let game = applyAction(balance, withMoney(25), { type: "unlockGig", gigId: "logo" });
    expect(readGame(balance, game).money).toBe(5);
    expect(readGame(balance, game).gigs[1]?.unlocked).toBe(true);
    game = applyAction(balance, game, { type: "startGig", gigId: "logo" });
    expect(readGame(balance, game).gigs[1]?.working).toBe(true);
  });

  it("deducts the price only once", () => {
    let game = applyAction(balance, withMoney(50), { type: "unlockGig", gigId: "logo" });
    game = applyAction(balance, game, { type: "unlockGig", gigId: "logo" });
    expect(readGame(balance, game).money).toBe(30);
  });

  it("does nothing for a gig that is free from the start", () => {
    const game = applyAction(balance, withMoney(10), { type: "unlockGig", gigId: "post" });
    expect(readGame(balance, game).money).toBe(10);
  });

  it("does nothing for a gig that does not exist", () => {
    const game = applyAction(balance, withMoney(10), { type: "unlockGig", gigId: "nope" });
    expect(readGame(balance, game).money).toBe(10);
  });
});

describe("affordability", () => {
  it("shows a locked gig as unaffordable when money is short of its price", () => {
    const view = readGame(balance, withMoney(15));
    expect(view.gigs[1]?.canUnlock).toBe(false);
  });

  it("shows a locked gig as affordable once money reaches its price", () => {
    const view = readGame(balance, withMoney(20));
    expect(view.gigs[1]?.canUnlock).toBe(true);
    expect(view.gigs[2]?.canUnlock).toBe(false);
  });

  it("refuses an unlock the player cannot afford and keeps the money", () => {
    const game = applyAction(balance, withMoney(15), { type: "unlockGig", gigId: "logo" });
    const view = readGame(balance, game);
    expect(view.money).toBe(15);
    expect(view.gigs[1]?.unlocked).toBe(false);
  });

  it("does not offer an unlock for a gig already owned", () => {
    const game = applyAction(balance, withMoney(40), { type: "unlockGig", gigId: "logo" });
    expect(readGame(balance, game).gigs[1]?.canUnlock).toBe(false);
  });
});

describe("one gig at a time", () => {
  const withLogo = () => applyAction(balance, withMoney(20), { type: "unlockGig", gigId: "logo" });

  it("switching stops the current gig and starts the chosen one", () => {
    let game = advance(balance, withLogo(), 5);
    game = applyAction(balance, game, { type: "startGig", gigId: "logo" });
    const view = readGame(balance, game);
    expect(view.gigs.filter((gig) => gig.working).map((gig) => gig.id)).toEqual(["logo"]);
    expect(view.gigs[0]?.progress).toBe(0);
    expect(view.gigs[1]?.progress).toBe(0);
  });

  it("only the chosen gig pays after switching", () => {
    let game = applyAction(balance, withLogo(), { type: "startGig", gigId: "logo" });
    game = advance(balance, game, 20);
    // 20 seconds: the logo pays 50 once; the old post gig would have paid 10.
    expect(readGame(balance, game).money).toBe(50);
  });

  it("can switch back to an earlier gig", () => {
    let game = applyAction(balance, withLogo(), { type: "startGig", gigId: "logo" });
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    game = advance(balance, game, 10);
    expect(readGame(balance, game).money).toBe(5);
  });
});

describe("saving and loading", () => {
  it("discards a version-one save for a new game", () => {
    const oldSave = { version: 1, state: { money: 42, currentGig: null, unlockedGigIds: ["logo"] } };
    expect(loadGame(balance, JSON.stringify(oldSave))).toEqual(createGame());
  });

  it("discards a save from the four-stage version (version three) for a new game", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    const oldSave = { version: 3, state: { ...save.state, money: 500 } };
    expect(loadGame(balance, JSON.stringify(oldSave))).toEqual(createGame());
  });

  it("discards a version-two save, which had passive income, for a new game", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    const oldSave = { version: 2, state: { ...save.state, stageIndex: 1, money: 500, passiveIncomePerSecond: 30 } };
    expect(loadGame(balance, JSON.stringify(oldSave))).toEqual(createGame());
  });

  it("keeps unlocked gigs across a save", () => {
    const unlocked = applyAction(balance, withMoney(25), { type: "unlockGig", gigId: "logo" });
    const game = loadGame(balance, saveGame(unlocked));
    expect(readGame(balance, game).gigs[1]?.unlocked).toBe(true);
    expect(readGame(balance, game).money).toBe(5);
  });

  it("restores money and the gig in progress from a save", () => {
    let game = advance(balance, started(), 14);
    game = loadGame(balance, saveGame(game));
    const view = readGame(balance, game);
    expect(view.money).toBe(5);
    expect(view.gigs[0]).toMatchObject({ working: true, progress: 0.4 });
  });

  it("keeps playing normally after loading", () => {
    const game = loadGame(balance, saveGame(advance(balance, started(), 14)));
    expect(readGame(balance, advance(balance, game, 6)).money).toBe(10);
  });

  it("saves every part of the game state, including parts added later", () => {
    const game = { ...advance(balance, started(), 14), futureFeature: ["a", "b"] };
    expect(loadGame(balance, saveGame(game))).toEqual(game);
  });

  it("starts a new game when the save is from another version", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    const game = loadGame(balance, JSON.stringify({ ...save, version: save.version + 1 }));
    expect(game).toEqual(createGame());
  });

  it("starts a new game when the save has no version", () => {
    const game = loadGame(balance, JSON.stringify({ money: 500, currentGig: null }));
    expect(game).toEqual(createGame());
  });

  it.each([
    ["nothing saved", null],
    ["an empty save", ""],
    ["text that is not a save", "{not json"],
    ["a save that is not an object", "42"],
    ["a save whose state is missing", JSON.stringify({ version: 2 })],
  ])("starts a new game from %s", (_label, text) => {
    expect(loadGame(balance, text)).toEqual(createGame());
  });

  it("starts a new game when a saved value has the wrong type", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    save.state.money = "lots";
    expect(loadGame(balance, JSON.stringify(save))).toEqual(createGame());
  });

  it("starts a new game when saved money is not a finite number", () => {
    const save = JSON.parse(saveGame(createGame()));
    const text = JSON.stringify(save).replace(/"money":0/, '"money":1e999');
    expect(loadGame(balance, text)).toEqual(createGame());
  });

  it("starts a new game when the saved gig in progress is malformed", () => {
    const save = JSON.parse(saveGame(createGame()));
    save.state.stage.currentGig = { gigId: 7 };
    expect(loadGame(balance, JSON.stringify(save))).toEqual(createGame());
  });

  it("fills in state a save does not have yet with new-game values", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    delete save.state.stage.currentGig;
    const game = loadGame(balance, JSON.stringify(save));
    expect(readGame(balance, game).money).toBe(5);
    expect(readGame(balance, game).gigs[0]?.working).toBe(false);
  });
});

describe("agents", () => {
  /** A game with `money` and no gig in progress, so only agents can earn. */
  const idleWith = (money: number) => ({ ...createGame(), money });
  const buyAgent = (game: ReturnType<typeof createGame>, gigId: string) =>
    applyAction(balance, game, { type: "buyAgent", gigId });

  it("can be bought for an unlocked gig, for its price", () => {
    const game = buyAgent(idleWith(25), "post");
    const view = readGame(balance, game);
    expect(view.money).toBe(15);
    expect(view.gigs[0]?.agentCount).toBe(1);
  });

  it("cannot be bought for a locked gig", () => {
    const game = buyAgent(idleWith(1000), "logo");
    const view = readGame(balance, game);
    expect(view.money).toBe(1000);
    expect(view.gigs[1]?.agentCount).toBe(0);
    expect(view.gigs[1]?.canBuyAgent).toBe(false);
  });

  it("can be bought once the gig is unlocked", () => {
    let game = applyAction(balance, idleWith(100), { type: "unlockGig", gigId: "logo" });
    game = buyAgent(game, "logo");
    const view = readGame(balance, game);
    expect(view.gigs[1]?.agentCount).toBe(1);
    expect(view.money).toBe(40);
  });

  it("cannot be bought without enough money", () => {
    const view = readGame(balance, buyAgent(idleWith(9), "post"));
    expect(view.money).toBe(9);
    expect(view.gigs[0]?.agentCount).toBe(0);
    expect(view.gigs[0]?.canBuyAgent).toBe(false);
  });

  it("is shown as affordable once money reaches its price", () => {
    expect(readGame(balance, idleWith(10)).gigs[0]?.canBuyAgent).toBe(true);
  });

  it("costs more with each purchase, rounded up to whole money", () => {
    let game = idleWith(1000);
    const prices: number[] = [];
    for (let i = 0; i < 3; i++) {
      prices.push(readGame(balance, game).gigs[0]!.agentPrice);
      game = buyAgent(game, "post");
    }
    // 10, then 10 x 1.5 = 15, then 10 x 1.5 x 1.5 = 22.5, rounded up to 23.
    expect(prices).toEqual([10, 15, 23]);
    expect(readGame(balance, game).money).toBe(1000 - 48);
    expect(readGame(balance, game).gigs[0]).toMatchObject({ agentCount: 3, agentPrice: 34 });
  });

  it("prices each gig's agents on their own", () => {
    let game = applyAction(balance, idleWith(1000), { type: "unlockGig", gigId: "logo" });
    game = buyAgent(game, "post");
    expect(readGame(balance, game).gigs[1]?.agentPrice).toBe(40);
  });

  it("earns money with no player action", () => {
    const game = advance(balance, buyAgent(idleWith(10), "post"), 10);
    expect(readGame(balance, game).money).toBe(5);
  });

  it("repeats its gig forever", () => {
    const game = advance(balance, buyAgent(idleWith(10), "post"), 1000);
    expect(readGame(balance, game).money).toBe(500);
  });

  it("shows how far along the agents' gig is", () => {
    const game = advance(balance, buyAgent(idleWith(10), "post"), 4);
    expect(readGame(balance, game).gigs[0]?.agentProgress).toBe(0.4);
  });

  it("adds output for each agent on the same gig", () => {
    let game = buyAgent(buyAgent(idleWith(25), "post"), "post");
    game = advance(balance, game, 10);
    expect(readGame(balance, game).money).toBe(10);
  });

  it("works alongside the character's own gig", () => {
    let game = applyAction(balance, idleWith(10), { type: "startGig", gigId: "post" });
    game = buyAgent(game, "post");
    game = advance(balance, game, 10);
    expect(readGame(balance, game).money).toBe(10);
  });

  it("is not sped up by tapping", () => {
    let game = buyAgent(idleWith(10), "post");
    for (let i = 0; i < 10; i++) game = applyAction(balance, game, { type: "tap" });
    expect(readGame(balance, game).money).toBe(0);
    expect(readGame(balance, game).gigs[0]?.agentProgress).toBe(0);
  });

  it("does not change tapping, which still speeds up only the character's gig", () => {
    let game = applyAction(balance, idleWith(10), { type: "startGig", gigId: "post" });
    game = buyAgent(game, "post");
    for (let i = 0; i < 10; i++) game = applyAction(balance, game, { type: "tap" });
    // Ten taps finish the character's gig once; the agent has done no work.
    expect(readGame(balance, game).money).toBe(5);
    expect(readGame(balance, game).gigs[0]?.agentProgress).toBe(0);
  });

  it("reports no income per second in a new game", () => {
    expect(readGame(balance, createGame()).agentIncomePerSecond).toBe(0);
  });

  it("reports income per second that matches what agents earn", () => {
    let game = applyAction(balance, idleWith(1000), { type: "unlockGig", gigId: "logo" });
    game = buyAgent(buyAgent(game, "post"), "post");
    game = buyAgent(game, "logo");
    const view = readGame(balance, game);
    // Two posts: 2 x 5 / 10 = 1 per second. One logo: 50 / 20 = 2.5 per second.
    expect(view.agentIncomePerSecond).toBe(3.5);
    const later = readGame(balance, advance(balance, game, 100));
    expect(later.money - view.money).toBe(view.agentIncomePerSecond * 100);
  });

  it("does not count the character's own gig in income per second", () => {
    const game = applyAction(balance, createGame(), { type: "startGig", gigId: "post" });
    expect(readGame(balance, game).agentIncomePerSecond).toBe(0);
  });

  it("ignores buying an agent for a gig that does not exist", () => {
    expect(readGame(balance, buyAgent(idleWith(100), "nope")).money).toBe(100);
  });

  it("are kept, with their progress, across a save and reload", () => {
    let game = buyAgent(buyAgent(idleWith(25), "post"), "post");
    game = advance(balance, game, 4);
    game = loadGame(balance, saveGame(game));
    const view = readGame(balance, game);
    expect(view.gigs[0]).toMatchObject({ agentCount: 2, agentPrice: 23, agentProgress: 0.4 });
    expect(view.agentIncomePerSecond).toBe(1);
    expect(readGame(balance, advance(balance, game, 6)).money).toBe(view.money + 10);
  });
});

describe("skills", () => {
  const level = (game: ReturnType<typeof createGame>, skillId: string) =>
    applyAction(balance, game, { type: "levelSkill", skillId });
  const skill = (game: ReturnType<typeof createGame>, skillId: string) =>
    readGame(balance, game).skills.find((s) => s.id === skillId)!;
  const payouts = (game: ReturnType<typeof createGame>) =>
    readGame(balance, game).gigs.map((gig) => gig.payout);

  it("start at level 0 with their base price, unaffordable with no money", () => {
    expect(readGame(balance, createGame()).skills.map((s) => [s.id, s.level, s.nextPrice, s.canLevel])).toEqual([
      ["words", 0, 10, false],
      ["code", 0, 20, false],
      ["charm", 0, 40, false],
    ]);
  });

  it("raise what agents earn on the gigs they affect", () => {
    let game = level({ ...createGame(), money: 20 }, "words");
    game = applyAction(balance, game, { type: "buyAgent", gigId: "post" });
    expect(readGame(balance, game).money).toBe(0);
    expect(readGame(balance, game).agentIncomePerSecond).toBe(0.75);
    expect(readGame(balance, advance(balance, game, 10)).money).toBe(7.5);
  });

  it("level up, deducting the price, once the player can afford it", () => {
    const game = level(withMoney(15), "words");
    expect(readGame(balance, game).money).toBe(5);
    expect(skill(game, "words").level).toBe(1);
  });

  it("refuse a level the player cannot afford and keep the money", () => {
    const game = level(withMoney(5), "words");
    expect(readGame(balance, game).money).toBe(5);
    expect(skill(game, "words").level).toBe(0);
  });

  it("ignore a skill that does not exist", () => {
    const game = level(withMoney(15), "nope");
    expect(readGame(balance, game).money).toBe(15);
  });

  it("cost more at each level than the last", () => {
    let game = withMoney(100);
    const prices: number[] = [];
    for (let i = 0; i < 3; i++) {
      prices.push(skill(game, "words").nextPrice);
      game = level(game, "words");
    }
    expect(prices).toEqual([10, 20, 40]);
    expect(readGame(balance, game).money).toBe(30);
    expect(skill(game, "words")).toMatchObject({ level: 3, nextPrice: 80, canLevel: false });
  });

  it("raise the payout of their own gigs only", () => {
    expect(payouts(level(withMoney(10), "words"))).toEqual([7.5, 50, 400]);
    expect(payouts(level(withMoney(20), "code"))).toEqual([5, 100, 800]);
  });

  it("stack with each other on a gig both affect", () => {
    let game = level(withMoney(50), "words");
    game = level(game, "charm");
    // post: 5 * (1 + 0.5) * (1 + 0.1)
    expect(readGame(balance, game).gigs[0]?.payout).toBeCloseTo(8.25);
    expect(readGame(balance, game).gigs[1]?.payout).toBeCloseTo(55);
  });

  it("make the character's gig pay the raised payout", () => {
    const game = advance(balance, level(withMoney(10), "words"), 10);
    expect(readGame(balance, game).money).toBe(7.5);
  });

  it("make a gig worked by tapping pay the raised payout", () => {
    let game = level(withMoney(10), "words");
    for (let i = 0; i < 10; i++) game = applyAction(balance, game, { type: "tap" });
    expect(readGame(balance, game).money).toBe(7.5);
  });

  it("show which gigs they affect and what the next level does to each payout", () => {
    const game = level(withMoney(20), "code");
    expect(skill(game, "code")).toMatchObject({
      name: "Test code",
      payoutBoostPerLevel: 1,
      affects: [
        { gigId: "logo", name: "Test logo", payout: 100, nextPayout: 200 },
        { gigId: "app", name: "Test app", payout: 800, nextPayout: 1600 },
      ],
    });
  });

  it("compound: each level multiplies the payout again", () => {
    let game = level(withMoney(200), "words");
    game = level(game, "words");
    game = level(game, "words");
    // post: 5 * 1.5^3
    expect(readGame(balance, game).gigs[0]?.payout).toBeCloseTo(16.875);
  });

  it("keep their levels across a save and reload", () => {
    let game = level(withMoney(30), "words");
    game = level(game, "code");
    game = loadGame(balance, saveGame(game));
    expect(skill(game, "words").level).toBe(1);
    expect(skill(game, "code").level).toBe(1);
    expect(payouts(game)).toEqual([7.5, 100, 800]);
  });

  it("are all at level 0 when an older save has no skill levels", () => {
    const save = JSON.parse(saveGame(withMoney(10)));
    delete save.state.stage.skillLevels;
    const game = loadGame(balance, JSON.stringify(save));
    expect(readGame(balance, game).money).toBe(10);
    expect(readGame(balance, game).skills.every((s) => s.level === 0)).toBe(true);
  });
});

describe("equipment and stats together", () => {
  it("count a faster agent's earnings in the stats", () => {
    let game: ReturnType<typeof createGame> = { ...createGame(), money: 20 };
    game = applyAction(balance, game, { type: "buyEquipment", equipmentId: "mouse" });
    game = applyAction(balance, game, { type: "buyAgent", gigId: "post" });
    game = advance(balance, game, 10);
    const view = readGame(balance, game);
    expect(view.money).toBe(10);
    expect(view.stats.moneyEarned).toBe(10);
    expect(view.stats.gigsCompleted).toBe(2);
  });

  it("count a faster agent's offline earnings in the stats", () => {
    let game: ReturnType<typeof createGame> = { ...createGame(), money: 20 };
    game = applyAction(balance, game, { type: "buyEquipment", equipmentId: "mouse" });
    game = applyAction(balance, game, { type: "buyAgent", gigId: "post" });
    game = advanceAway(balance, game, 10);
    const view = readGame(balance, game);
    expect(view.money).toBe(10);
    expect(view.stats.moneyEarned).toBe(10);
    expect(view.stats.gigsCompleted).toBe(2);
  });
});

describe("equipment", () => {
  const withMoney = (money: number) => ({ ...createGame(), money });
  const buy = (game: ReturnType<typeof createGame>, equipmentId: string) =>
    applyAction(balance, game, { type: "buyEquipment", equipmentId });

  it("lists the ladder in order with only the first item buyable in a new game", () => {
    const view = readGame(balance, withMoney(10_000));
    expect(view.equipment.map((item) => [item.id, item.owned, item.next, item.canBuy])).toEqual([
      ["mouse", false, true, true],
      ["screen", false, false, false],
      ["server", false, false, false],
    ]);
    expect(view.speedMultiplier).toBe(1);
  });

  it("buys the next item for its price", () => {
    const view = readGame(balance, buy(withMoney(15), "mouse"));
    expect(view.money).toBe(5);
    expect(view.equipment[0]).toMatchObject({ owned: true, next: false, canBuy: false });
    expect(view.equipment[1]).toMatchObject({ owned: false, next: true });
  });

  it("refuses an item further up the ladder than the next one", () => {
    const game = buy(withMoney(10_000), "screen");
    const view = readGame(balance, game);
    expect(view.money).toBe(10_000);
    expect(view.equipment.every((item) => !item.owned)).toBe(true);
  });

  it("is bought one item at a time, in order", () => {
    let game = buy(withMoney(10_000), "mouse");
    game = buy(game, "server");
    game = buy(game, "screen");
    game = buy(game, "server");
    expect(readGame(balance, game).equipment.map((item) => item.owned)).toEqual([true, true, true]);
    expect(readGame(balance, game).money).toBe(10_000 - 1110);
  });

  it("refuses an item the player cannot afford and keeps the money", () => {
    const game = buy(withMoney(9), "mouse");
    const view = readGame(balance, game);
    expect(view.money).toBe(9);
    expect(view.equipment[0]).toMatchObject({ owned: false, canBuy: false });
  });

  it("cannot be bought twice, nor past the end of the ladder", () => {
    let game = buy(buy(buy(withMoney(10_000), "mouse"), "screen"), "server");
    game = buy(buy(game, "mouse"), "nope");
    const view = readGame(balance, game);
    expect(view.money).toBe(10_000 - 1110);
    expect(view.equipment.some((item) => item.next)).toBe(false);
  });

  it("shortens the character's gig", () => {
    let game = buy(withMoney(10), "mouse");
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    // Speed 2: the 10-second post now takes 5 seconds.
    expect(readGame(balance, advance(balance, game, 4)).money).toBe(0);
    expect(readGame(balance, advance(balance, game, 5)).money).toBe(5);
  });

  it("makes taps count for more of the shortened gig", () => {
    let game = buy(withMoney(10), "mouse");
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    for (let i = 0; i < 5; i++) game = applyAction(balance, game, { type: "tap" });
    expect(readGame(balance, game).money).toBe(5);
  });

  it("makes an agent finish its gig faster", () => {
    let game = applyAction(balance, withMoney(20), { type: "buyAgent", gigId: "post" });
    const before = advance(balance, game, 5);
    expect(readGame(balance, before).money).toBe(10);
    game = buy(game, "mouse");
    const after = advance(balance, game, 5);
    expect(readGame(balance, after).money).toBe(5);
  });

  it("uses the speed of the furthest item owned, not the items stacked", () => {
    const game = buy(buy(withMoney(110), "mouse"), "screen");
    const view = readGame(balance, game);
    expect(view.speedMultiplier).toBe(5);
    expect(view.gigs.map((gig) => gig.durationSeconds)).toEqual([2, 4, 8]);
  });

  it("updates displayed durations and agent income per second after a purchase", () => {
    let game = applyAction(balance, withMoney(20), { type: "buyAgent", gigId: "post" });
    const before = readGame(balance, game);
    expect(before.gigs[0]?.durationSeconds).toBe(10);
    expect(before.agentIncomePerSecond).toBe(0.5);
    game = buy(game, "mouse");
    const after = readGame(balance, game);
    expect(after.gigs[0]?.durationSeconds).toBe(5);
    expect(after.agentIncomePerSecond).toBe(1);
    expect(readGame(balance, advance(balance, game, 100)).money).toBe(after.money + 100);
  });

  it("pays a gig at once when a purchase leaves it already past its new end", () => {
    let game = applyAction(balance, withMoney(10), { type: "startGig", gigId: "post" });
    game = advance(balance, game, 8);
    game = buy(game, "mouse");
    expect(readGame(balance, game).gigs[0]?.progress).toBe(1);
    game = advance(balance, game, 0.01);
    expect(readGame(balance, game).money).toBe(5);
  });

  it("is kept across a save and reload", () => {
    const game = loadGame(balance, saveGame(buy(withMoney(15), "mouse")));
    const view = readGame(balance, game);
    expect(view.equipment[0]?.owned).toBe(true);
    expect(view.equipment[1]?.next).toBe(true);
    expect(view.speedMultiplier).toBe(2);
  });

  it("is all unowned when an older save has no equipment", () => {
    const save = JSON.parse(saveGame(withMoney(15)));
    delete save.state.stage.equipmentIds;
    const view = readGame(balance, loadGame(balance, JSON.stringify(save)));
    expect(view.money).toBe(15);
    expect(view.equipment.every((item) => !item.owned)).toBe(true);
    expect(view.speedMultiplier).toBe(1);
  });
});

describe("lifestyle", () => {
  const buy = (game: ReturnType<typeof createGame>, itemId: string) =>
    applyAction(balance, game, { type: "buyLifestyle", itemId });

  it("lists the items in order, with only the first one buyable", () => {
    const view = readGame(balance, withMoney(100));
    expect(view.lifestyle.map((item) => [item.id, item.owned, item.next, item.canBuy])).toEqual([
      ["lamp", false, true, true],
      ["sofa", false, false, false],
      ["office", false, false, false],
    ]);
  });

  it("buys the next item for its price", () => {
    const game = buy(withMoney(100), "lamp");
    const view = readGame(balance, game);
    expect(view.money).toBe(90);
    expect(view.lifestyle[0]).toMatchObject({ owned: true, next: false });
    expect(view.lifestyle[1]).toMatchObject({ next: true, canBuy: true });
  });

  it("ignores an item bought out of order", () => {
    const game = buy(withMoney(100), "sofa");
    const view = readGame(balance, game);
    expect(view.money).toBe(100);
    expect(view.lifestyle.every((item) => !item.owned)).toBe(true);
  });

  it("ignores an item already owned", () => {
    const game = buy(buy(withMoney(100), "lamp"), "lamp");
    expect(readGame(balance, game).money).toBe(90);
  });

  it("cannot buy the next item without enough money", () => {
    const game = buy(withMoney(5), "lamp");
    const view = readGame(balance, game);
    expect(view.lifestyle[0]).toMatchObject({ owned: false, canBuy: false });
    expect(view.money).toBe(5);
  });

  it("does not leave the stage before the stage goal", () => {
    const view = readGame(balance, buy(buy(withMoney(100), "lamp"), "sofa"));
    expect(view.stage.id).toBe("first");
    expect(view.gameComplete).toBe(false);
    expect(view.showEndScreen).toBe(false);
  });

  it("marks the last item as the stage goal and shows how close the player is to it", () => {
    const view = readGame(balance, withMoney(15));
    expect(view.lifestyle.map((item) => item.goal)).toEqual([false, false, true]);
    expect(view.goal).toMatchObject({ id: "office", price: 30, progress: 0.5 });
    expect(readGame(balance, withMoney(100)).goal.progress).toBe(1);
  });

  it("loads a save with no lifestyle with nothing owned", () => {
    const save = JSON.parse(saveGame(withMoney(40)));
    delete save.state.stage.lifestyleOwned;
    const view = readGame(balance, loadGame(balance, JSON.stringify(save)));
    expect(view.money).toBe(40);
    expect(view.lifestyle.every((item) => !item.owned)).toBe(true);
  });
});

describe("stats", () => {
  it("start at zero in a new game", () => {
    expect(readGame(balance, createGame()).stats).toEqual({
      playedSeconds: 0,
      moneyEarned: 0,
      gigsCompleted: 0,
      handGigsCompleted: 0,
      agentsOwned: 0,
      stagesCompleted: 0,
      casinoNet: 0,
    });
  });

  it("count time played through advance", () => {
    const game = advance(balance, advance(balance, createGame(), 12.5), 30);
    expect(readGame(balance, game).stats.playedSeconds).toBe(42.5);
  });

  it("count money earned and gigs completed by the character, including by tapping", () => {
    let game = advance(balance, started(), 29);
    game = applyAction(balance, game, { type: "tap" });
    const { stats } = readGame(balance, game);
    expect(stats.moneyEarned).toBe(15);
    expect(stats.gigsCompleted).toBe(3);
  });

  it("count money earned and gigs completed by every agent", () => {
    // 20 money from the character, then one agent bought for 10.
    let game = applyAction(balance, withMoney(20), { type: "buyAgent", gigId: "post" });
    game = advance(balance, game, 20);
    // In 20 seconds the character completes 2 posts and the agent 2 more.
    const { stats } = readGame(balance, game);
    expect(stats.gigsCompleted).toBe(4 + 4);
    expect(stats.moneyEarned).toBe(40);
    expect(stats.agentsOwned).toBe(1);
  });

  it("are not lowered by spending", () => {
    const game = applyAction(balance, withMoney(100), { type: "buyLifestyle", itemId: "lamp" });
    expect(readGame(balance, game).stats.moneyEarned).toBe(100);
  });

  it("count agents owned across every gig", () => {
    let game = withMoney(100);
    game = applyAction(balance, game, { type: "unlockGig", gigId: "logo" });
    game = applyAction(balance, game, { type: "buyAgent", gigId: "post" });
    game = applyAction(balance, game, { type: "buyAgent", gigId: "post" });
    game = applyAction(balance, game, { type: "buyAgent", gigId: "logo" });
    expect(readGame(balance, game).stats.agentsOwned).toBe(3);
  });
});

describe("offline earnings", () => {
  /** A game with one post agent, working the post gig by hand 4 seconds in. */
  const awayGame = () => {
    let game = applyAction(balance, { ...createGame(), money: 10 }, { type: "buyAgent", gigId: "post" });
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    return advance(balance, game, 4);
  };

  it("pays agents for the time away", () => {
    const game = advanceAway(balance, awayGame(), 50);
    // 4s + 50s of agent work: five completions of the post gig.
    expect(readGame(balance, game).money).toBe(25);
  });

  it("pays nothing extra beyond the offline cap", () => {
    const atCap = readGame(balance, advanceAway(balance, awayGame(), 100)).money;
    const beyond = readGame(balance, advanceAway(balance, awayGame(), 100_000)).money;
    expect(atCap).toBe(50);
    expect(beyond).toBe(atCap);
  });

  it("leaves the character's own gig where it was left", () => {
    const before = readGame(balance, awayGame()).gigs[0]!;
    const after = readGame(balance, advanceAway(balance, awayGame(), 56)).gigs[0]!;
    expect(after.working).toBe(true);
    expect(after.progress).toBe(before.progress);
  });

  it("earns nothing without agents, even with a gig in progress", () => {
    const game = advanceAway(balance, advance(balance, started(), 4), 100);
    expect(readGame(balance, game).money).toBe(0);
    expect(readGame(balance, game).gigs[0]?.progress).toBe(0.4);
  });

  it("applies skill boosts to what agents earn while away", () => {
    let game = applyAction(balance, { ...createGame(), money: 20 }, { type: "levelSkill", skillId: "words" });
    game = applyAction(balance, game, { type: "buyAgent", gigId: "post" });
    game = advanceAway(balance, game, 20);
    // Two completions at 5 * 1.5 each.
    expect(readGame(balance, game).money).toBe(15);
  });

  it("ignores no time or negative time away", () => {
    const game = awayGame();
    expect(advanceAway(balance, game, 0)).toBe(game);
    expect(advanceAway(balance, game, -30)).toBe(game);
  });
});

/** A game on the second stage, reached through the first stage's goal with `agents` post agents and money to spare. */
const onSecondStage = (agents = 0) => {
  let game: GameState = { ...createGame(), money: 10_000 };
  for (let i = 0; i < agents; i++) game = applyAction(balance, game, { type: "buyAgent", gigId: "post" });
  for (const itemId of ["lamp", "sofa", "office"]) game = applyAction(balance, game, { type: "buyLifestyle", itemId });
  return game;
};

describe("stages", () => {
  const rich = (money: number): GameState => ({ ...createGame(), money });
  const buyAll = (game: GameState) =>
    ["lamp", "sofa", "office"].reduce(
      (g, itemId) => applyAction(balance, g, { type: "buyLifestyle", itemId }),
      game,
    );

  it("start a new game on the first stage", () => {
    const view = readGame(balance, createGame());
    expect(view.stage).toMatchObject({ id: "first", name: "First", index: 0, count: 2, last: false });
    expect(view.stage.labels.automation).toBe("Agents");
    expect(view.gigs.map((gig) => gig.id)).toEqual(["post", "logo", "app"]);
  });

  it("move the player to the next stage when the stage goal is bought, with no money left over", () => {
    const view = readGame(balance, buyAll(rich(100)));
    expect(view.stage).toMatchObject({ id: "second", index: 1, last: true });
    expect(view.stage.labels.automation).toBe("Employees");
    expect(view.money).toBe(0);
    expect(view.gameComplete).toBe(false);
    expect(view.showEndScreen).toBe(false);
  });

  it("start the next stage with nothing owned", () => {
    let game = rich(1000);
    game = applyAction(balance, game, { type: "unlockGig", gigId: "logo" });
    game = applyAction(balance, game, { type: "levelSkill", skillId: "words" });
    game = applyAction(balance, game, { type: "buyEquipment", equipmentId: "mouse" });
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    game = buyAll(game);
    const view = readGame(balance, game);
    expect(view.gigs.map((gig) => gig.id)).toEqual(["deal"]);
    expect(view.currentGig).toBeNull();
    expect(view.gigs[0]).toMatchObject({ working: false, agentCount: 0, unlocked: true });
    expect(view.skills[0]?.level).toBe(0);
    expect(view.equipment.every((item) => !item.owned)).toBe(true);
    expect(view.lifestyle.every((item) => !item.owned)).toBe(true);
    expect(view.speedMultiplier).toBe(1);
  });

  it("play the next stage with its own numbers", () => {
    let game = applyAction(balance, buyAll(rich(100)), { type: "startGig", gigId: "deal" });
    game = applyAction(balance, game, { type: "tap" });
    game = advance(balance, game, 3);
    // Tap strength 2 plus 3 seconds finishes the 5-second deal once.
    expect(readGame(balance, game).money).toBe(100);
  });

  it("leave the finished stage's agents behind: no income until the new stage earns some", () => {
    const game = onSecondStage(2);
    const view = readGame(balance, game);
    expect(view.money).toBe(0);
    expect(view.agentIncomePerSecond).toBe(0);
    expect(view.incomePerSecond).toBe(0);
    expect(view.stats.agentsOwned).toBe(0);
    expect(view.stats.stagesCompleted).toBe(1);
    expect(readGame(balance, advance(balance, game, 60)).money).toBe(0);
    expect(readGame(balance, advanceAway(balance, game, 60)).money).toBe(0);
  });

  it("count only the new stage's own automation as income", () => {
    let game = { ...onSecondStage(2), money: 100 };
    game = applyAction(balance, game, { type: "buyAgent", gigId: "deal" });
    const view = readGame(balance, game);
    // One deal employee: 100 / 5 = 20 per second, nothing from the first stage.
    expect(view.agentIncomePerSecond).toBe(20);
    expect(view.incomePerSecond).toBe(20);
    expect(view.gigs[0]?.agentIncomePerSecond).toBe(20);
  });

  it("end the game with the end screen when the last stage's goal is bought", () => {
    let game = { ...buyAll(rich(100)), money: 2000 };
    game = applyAction(balance, game, { type: "buyLifestyle", itemId: "round" });
    expect(readGame(balance, game).gameComplete).toBe(false);
    game = applyAction(balance, game, { type: "buyLifestyle", itemId: "ipo" });
    const view = readGame(balance, game);
    expect(view.stage.id).toBe("second");
    expect(view.money).toBe(900);
    expect(view.gameComplete).toBe(true);
    expect(view.showEndScreen).toBe(true);
    expect(view.goal).toMatchObject({ owned: true, progress: 1 });
    expect(view.stats.stagesCompleted).toBe(2);
  });

  it("keep playing after the end screen is dismissed, without showing it again", () => {
    let game = { ...buyAll(rich(100)), money: 2000 };
    game = applyAction(balance, game, { type: "buyLifestyle", itemId: "round" });
    game = applyAction(balance, game, { type: "buyLifestyle", itemId: "ipo" });
    game = applyAction(balance, game, { type: "dismissEndScreen" });
    game = applyAction(balance, game, { type: "startGig", gigId: "deal" });
    const view = readGame(balance, advance(balance, game, 5));
    expect(view.showEndScreen).toBe(false);
    expect(view.gameComplete).toBe(true);
    expect(view.money).toBe(1000);
    const reloaded = readGame(balance, loadGame(balance, saveGame(game)));
    expect(reloaded.gameComplete).toBe(true);
    expect(reloaded.showEndScreen).toBe(false);
  });

  it("round-trip through a save across a stage change", () => {
    let game = applyAction(balance, onSecondStage(2), { type: "startGig", gigId: "deal" });
    game = advance(balance, game, 2);
    const loaded = loadGame(balance, saveGame(game));
    expect(loaded).toEqual(game);
    const view = readGame(balance, loaded);
    expect(view.stage.id).toBe("second");
    expect(view.incomePerSecond).toBe(0);
    expect(view.currentGig).toMatchObject({ id: "deal", progress: 0.4 });
  });

  it("start a new game when a save is on a stage the game does not have", () => {
    const save = JSON.parse(saveGame(onSecondStage()));
    save.state.stageIndex = 7;
    expect(loadGame(balance, JSON.stringify(save))).toEqual(createGame());
  });

  it("count hand-worked gigs separately from all gigs", () => {
    let game = applyAction(balance, rich(10), { type: "buyAgent", gigId: "post" });
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    game = advance(balance, game, 20);
    const { stats } = readGame(balance, game);
    expect(stats.gigsCompleted).toBe(4);
    expect(stats.handGigsCompleted).toBe(2);
  });
});

describe("casino results", () => {
  const rich = (money: number): GameState => ({ ...createGame(), money });
  const casino = (game: GameState, amount: number) => applyAction(balance, game, { type: "casinoResult", amount });

  it("add winnings to money, counted as casino net and not as money earned", () => {
    const view = readGame(balance, casino(rich(100), 50));
    expect(view.money).toBe(150);
    expect(view.stats.casinoNet).toBe(50);
    expect(view.stats.moneyEarned).toBe(0);
  });

  it("take losses from money, counted as casino net", () => {
    const view = readGame(balance, casino(casino(rich(100), 50), -120));
    expect(view.money).toBe(30);
    expect(view.stats.casinoNet).toBe(-70);
  });

  it("never take money below zero, and count only what was really lost", () => {
    const view = readGame(balance, casino(rich(40), -100));
    expect(view.money).toBe(0);
    expect(view.stats.casinoNet).toBe(-40);
  });

  it("ignore an amount that is not a finite number", () => {
    const game = rich(40);
    expect(casino(game, Number.NaN)).toBe(game);
    expect(casino(game, Number.POSITIVE_INFINITY)).toBe(game);
  });

  it("keep casino net across a save", () => {
    const game = loadGame(balance, saveGame(casino(rich(100), -30)));
    expect(readGame(balance, game).stats.casinoNet).toBe(-30);
  });
});

describe("The spam pop-up", () => {
  const holding = (money: number): GameState => ({ ...createGame(), money, moneyEarned: money });
  const shown = (state: GameState) => applyAction(balance, state, { type: "spamPopupShown" });
  const scam = (state: GameState) => applyAction(balance, state, { type: "spamPopupScam" });

  it("has not appeared in a new game", () => {
    expect(createGame().spamPopupSeen).toBe(false);
    expect(readGame(balance, createGame()).spamPopupSeen).toBe(false);
  });

  it("is remembered once it has appeared, and nothing else changes", () => {
    const before = holding(500);
    const after = shown(before);
    expect(readGame(balance, after).spamPopupSeen).toBe(true);
    expect(after).toEqual({ ...before, spamPopupSeen: true });
  });

  it("takes all the money in hand when clicked through, not as a casino loss or as spending earned money", () => {
    const after = scam(shown(holding(500)));
    expect(after.money).toBe(0);
    expect(after.casinoNet).toBe(0);
    expect(after.moneyEarned).toBe(500);
  });

  it("takes nothing if it never appeared", () => {
    const before = holding(500);
    expect(scam(before)).toBe(before);
  });

  it("costs nothing when only shown and closed", () => {
    expect(shown(holding(500)).money).toBe(500);
  });

  it("stays seen across a save, and an older save without the field loads as not seen", () => {
    expect(loadGame(balance, saveGame(shown(holding(10)))).spamPopupSeen).toBe(true);
    const { spamPopupSeen: _, ...older } = holding(10);
    expect(loadGame(balance, JSON.stringify({ version: 2, state: older })).spamPopupSeen).toBe(false);
  });
});

/** A game holding `money` on the first stage with `count` automation of the "post" gig already owned. */
const withPostAgents = (count: number, money = 0): GameState => ({
  ...createGame(),
  money,
  stage: { ...createGame().stage, agents: [{ gigId: "post", count, elapsedSeconds: 0 }] },
});

describe("milestones", () => {
  it("double a gig's speed once 10 of its automation are owned", () => {
    // 9 agents of the 10-second post: one round in 10 seconds pays 9 x 5.
    expect(readGame(balance, advance(balance, withPostAgents(9), 10)).money).toBe(45);
    // The tenth agent halves the duration: two rounds in 10 seconds pay 2 x 10 x 5.
    expect(readGame(balance, advance(balance, withPostAgents(10), 10)).money).toBe(100);
  });

  it("double it again at 25, 50 and 100", () => {
    const duration = (count: number) => readGame(balance, withPostAgents(count)).gigs[0]?.durationSeconds;
    expect([duration(0), duration(10), duration(24), duration(25), duration(50), duration(100), duration(500)]).toEqual([
      10, 5, 5, 2.5, 1.25, 0.625, 0.625,
    ]);
  });

  it("speed up the gig worked by hand too", () => {
    let game = applyAction(balance, withPostAgents(10), { type: "startGig", gigId: "post" });
    game = advance(balance, game, 5);
    // 10 agents x 5 plus one hand completion of 5.
    expect(readGame(balance, game).money).toBe(55);
    expect(readGame(balance, game).stats.handGigsCompleted).toBe(1);
  });

  it("count each gig's automation on its own", () => {
    const game: GameState = {
      ...withPostAgents(10),
      stage: { ...withPostAgents(10).stage, unlockedGigIds: ["logo"] },
    };
    const gigs = readGame(balance, game).gigs;
    expect(gigs.map((gig) => gig.durationSeconds)).toEqual([5, 20, 40]);
  });

  it("stack with equipment speed", () => {
    const game: GameState = { ...withPostAgents(10), stage: { ...withPostAgents(10).stage, equipmentIds: ["mouse"] } };
    expect(readGame(balance, game).gigs[0]?.durationSeconds).toBe(2.5);
  });

  it("are counted in income per second", () => {
    // 10 agents x 5 money every 5 seconds.
    const view = readGame(balance, withPostAgents(10));
    expect(view.incomePerSecond).toBe(10);
    expect(view.gigs[0]?.agentIncomePerSecond).toBe(10);
  });

  it("take effect the moment the automation that reaches them is bought", () => {
    let game = applyAction(balance, withPostAgents(9, 1_000_000), { type: "buyAgent", gigId: "post" });
    game = { ...game, money: 0 };
    expect(readGame(balance, advance(balance, game, 5)).money).toBe(50);
  });

  it("show the next milestone and the progress to it", () => {
    const milestone = (count: number) => readGame(balance, withPostAgents(count)).gigs[0]?.milestone;
    expect(milestone(0)).toEqual({ reached: 0, previous: 0, next: 10, progress: 0, speedMultiplier: 1, nextSpeedMultiplier: 2 });
    expect(milestone(5)).toEqual({ reached: 0, previous: 0, next: 10, progress: 0.5, speedMultiplier: 1, nextSpeedMultiplier: 2 });
    expect(milestone(10)).toEqual({ reached: 1, previous: 10, next: 25, progress: 0, speedMultiplier: 2, nextSpeedMultiplier: 4 });
    expect(milestone(40)).toEqual({ reached: 2, previous: 25, next: 50, progress: 0.6, speedMultiplier: 4, nextSpeedMultiplier: 8 });
    expect(milestone(120)).toEqual({ reached: 4, previous: 100, next: null, progress: 1, speedMultiplier: 16, nextSpeedMultiplier: null });
  });

  it("follow the thresholds and multiplier of the balance table", () => {
    const tripling: GameBalance = { ...balance, milestones: { counts: [2], speedMultiplier: 3 } };
    const view = readGame(tripling, withPostAgents(2));
    expect(view.gigs[0]?.durationSeconds).toBeCloseTo(10 / 3);
    expect(view.gigs[0]?.milestone).toMatchObject({ reached: 1, next: null, speedMultiplier: 3 });
  });

  it("work in every stage", () => {
    const game: GameState = {
      ...onSecondStage(),
      stage: { ...onSecondStage().stage, agents: [{ gigId: "deal", count: 10, elapsedSeconds: 0 }] },
    };
    expect(readGame(balance, game).gigs[0]?.durationSeconds).toBe(2.5);
  });

  it("pay while the player is away too", () => {
    expect(readGame(balance, advanceAway(balance, withPostAgents(10), 10)).money).toBe(100);
  });
});

describe("a stage with seven gigs", () => {
  const sevenGigs: StageBalance = {
    ...second,
    id: "seven",
    gigs: [1, 2, 3, 4, 5, 6, 7].map((n) => ({
      id: `g${n}`,
      name: `Test gig ${n}`,
      unlockPrice: n === 1 ? 0 : n * 100,
      durationSeconds: n * 10,
      payout: n * 100,
      agentBaseCost: n * 100,
    })),
    skills: [{ id: "all", name: "Test all", baseCost: 100, costGrowth: 2, payoutBoostPerLevel: 1, affects: ["g6", "g7"] }],
  };
  const seven: GameBalance = { ...balance, stages: [sevenGigs] };

  it("lists, unlocks, works and automates its seventh gig", () => {
    let game: GameState = { ...createGame(), money: 2000 };
    expect(readGame(seven, game).gigs).toHaveLength(7);
    game = applyAction(seven, game, { type: "unlockGig", gigId: "g7" });
    game = applyAction(seven, game, { type: "buyAgent", gigId: "g7" });
    game = applyAction(seven, game, { type: "levelSkill", skillId: "all" });
    game = applyAction(seven, game, { type: "startGig", gigId: "g7" });
    // Unlock 700, automation 700, skill 100: 500 left. One round of 70 seconds pays 2 x 1400.
    game = advance(seven, game, 70);
    const view = readGame(seven, game);
    expect(view.gigs[6]).toMatchObject({ unlocked: true, agentCount: 1, working: true, payout: 1400 });
    expect(view.money).toBe(500 + 2 * 1400);
  });
});

/** A finished run: both stages' goals bought, end screen showing. */
const finishedRun = (): GameState => {
  let game: GameState = { ...onSecondStage(), money: 2000 };
  game = applyAction(balance, game, { type: "buyLifestyle", itemId: "round" });
  return applyAction(balance, game, { type: "buyLifestyle", itemId: "ipo" });
};

describe("runs", () => {
  it("start at zero runs finished", () => {
    expect(readGame(balance, createGame()).runsCompleted).toBe(0);
  });

  it("show the end screen once when the last stage's goal is bought", () => {
    const game = finishedRun();
    expect(readGame(balance, game).showEndScreen).toBe(true);
    const dismissed = applyAction(balance, game, { type: "dismissEndScreen" });
    expect(readGame(balance, dismissed).showEndScreen).toBe(false);
    expect(readGame(balance, advance(balance, dismissed, 60)).showEndScreen).toBe(false);
  });

  it("start again from nothing when the player runs the simulation again, counting the run", () => {
    let game = applyAction(balance, finishedRun(), { type: "runAgain", seed: 7 });
    const view = readGame(balance, game);
    expect(view.runsCompleted).toBe(1);
    expect(view.stage.index).toBe(0);
    expect(view.money).toBe(0);
    expect(view.gameComplete).toBe(false);
    expect(view.showEndScreen).toBe(false);
    expect(view.stats).toMatchObject({ playedSeconds: 0, moneyEarned: 0, gigsCompleted: 0, stagesCompleted: 0 });
    expect(game).toEqual({ ...createGame(7), runsCompleted: 1 });
    game = applyAction(balance, finishedRunFrom(game), { type: "runAgain", seed: 8 });
    expect(readGame(balance, game).runsCompleted).toBe(2);
  });

  it("can run the simulation again after the end screen was dismissed", () => {
    const dismissed = applyAction(balance, finishedRun(), { type: "dismissEndScreen" });
    expect(readGame(balance, applyAction(balance, dismissed, { type: "runAgain", seed: 1 })).runsCompleted).toBe(1);
  });

  it("cannot be started again before the run is finished", () => {
    const game = { ...onSecondStage(), money: 50 };
    expect(applyAction(balance, game, { type: "runAgain", seed: 1 })).toBe(game);
  });

  it("keep the run counter across a save", () => {
    const game = applyAction(balance, finishedRun(), { type: "runAgain", seed: 7 });
    expect(readGame(balance, loadGame(balance, saveGame(game))).runsCompleted).toBe(1);
  });
});

/** Plays an existing game to the end of its run, keeping its run counter. */
function finishedRunFrom(game: GameState): GameState {
  return { ...finishedRun(), runsCompleted: game.runsCompleted, seed: game.seed };
}

describe("the seed", () => {
  it("is the one supplied when the game is created", () => {
    expect(createGame(1234).seed).toBe(1234);
    expect(createGame().seed).toBe(0);
  });

  it("is kept across a save", () => {
    expect(loadGame(balance, saveGame(createGame(99))).seed).toBe(99);
  });

  it("starts a fresh game with the seed given when the save is unusable", () => {
    expect(loadGame(balance, null, 5)).toEqual(createGame(5));
  });

  it("gives the same state for the same seed and actions", () => {
    const play = (seed: number) => {
      let game = applyAction(balance, { ...createGame(seed), money: 100 }, { type: "buyAgent", gigId: "post" });
      game = applyAction(balance, game, { type: "startGig", gigId: "post" });
      game = advance(balance, game, 33);
      game = applyAction(balance, game, { type: "tap" });
      return advanceAway(balance, game, 40);
    };
    expect(play(42)).toEqual(play(42));
  });
});
