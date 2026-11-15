import { describe, expect, it } from "vitest";
import { advance, applyAction, createGame, loadGame, readGame, saveGame } from "./rules";
import type { BalanceTable } from "./rules";

// A small fixed balance table with round numbers, independent of the real economy.
const balance: BalanceTable = {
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
  lifestyle: [
    { id: "lamp", name: "Test lamp", price: 10 },
    { id: "sofa", name: "Test sofa", price: 20 },
    { id: "office", name: "Test office", price: 30 },
  ],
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
  it("loads a save made before agents and skills existed", () => {
    const oldSave = { version: 1, state: { money: 42, currentGig: null, unlockedGigIds: ["logo"] } };
    const view = readGame(balance, loadGame(JSON.stringify(oldSave)));
    expect(view.money).toBe(42);
    expect(view.gigs[1]?.unlocked).toBe(true);
    expect(view.gigs.every((gig) => gig.agentCount === 0)).toBe(true);
    expect(view.skills.every((skill) => skill.level === 0)).toBe(true);
  });

  it("keeps unlocked gigs across a save", () => {
    const unlocked = applyAction(balance, withMoney(25), { type: "unlockGig", gigId: "logo" });
    const game = loadGame(saveGame(unlocked));
    expect(readGame(balance, game).gigs[1]?.unlocked).toBe(true);
    expect(readGame(balance, game).money).toBe(5);
  });

  it("restores money and the gig in progress from a save", () => {
    let game = advance(balance, started(), 14);
    game = loadGame(saveGame(game));
    const view = readGame(balance, game);
    expect(view.money).toBe(5);
    expect(view.gigs[0]).toMatchObject({ working: true, progress: 0.4 });
  });

  it("keeps playing normally after loading", () => {
    const game = loadGame(saveGame(advance(balance, started(), 14)));
    expect(readGame(balance, advance(balance, game, 6)).money).toBe(10);
  });

  it("saves every part of the game state, including parts added later", () => {
    const game = { ...advance(balance, started(), 14), futureFeature: ["a", "b"] };
    expect(loadGame(saveGame(game))).toEqual(game);
  });

  it("starts a new game when the save is from another version", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    const game = loadGame(JSON.stringify({ ...save, version: save.version + 1 }));
    expect(game).toEqual(createGame());
  });

  it("starts a new game when the save has no version", () => {
    const game = loadGame(JSON.stringify({ money: 500, currentGig: null }));
    expect(game).toEqual(createGame());
  });

  it.each([
    ["nothing saved", null],
    ["an empty save", ""],
    ["text that is not a save", "{not json"],
    ["a save that is not an object", "42"],
    ["a save whose state is missing", JSON.stringify({ version: 1 })],
  ])("starts a new game from %s", (_label, text) => {
    expect(loadGame(text)).toEqual(createGame());
  });

  it("starts a new game when a saved value has the wrong type", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    save.state.money = "lots";
    expect(loadGame(JSON.stringify(save))).toEqual(createGame());
  });

  it("starts a new game when saved money is not a finite number", () => {
    const save = JSON.parse(saveGame(createGame()));
    const text = JSON.stringify(save).replace(/"money":0/, '"money":1e999');
    expect(loadGame(text)).toEqual(createGame());
  });

  it("starts a new game when the saved gig in progress is malformed", () => {
    const save = JSON.parse(saveGame(createGame()));
    save.state.currentGig = { gigId: 7 };
    expect(loadGame(JSON.stringify(save))).toEqual(createGame());
  });

  it("fills in state a save does not have yet with new-game values", () => {
    const save = JSON.parse(saveGame(advance(balance, started(), 14)));
    delete save.state.currentGig;
    const game = loadGame(JSON.stringify(save));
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
    game = loadGame(saveGame(game));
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
        { gigId: "logo", name: "Test logo", payout: 100, nextPayout: 150 },
        { gigId: "app", name: "Test app", payout: 800, nextPayout: 1200 },
      ],
    });
  });

  it("keep their levels across a save and reload", () => {
    let game = level(withMoney(30), "words");
    game = level(game, "code");
    game = loadGame(saveGame(game));
    expect(skill(game, "words").level).toBe(1);
    expect(skill(game, "code").level).toBe(1);
    expect(payouts(game)).toEqual([7.5, 100, 800]);
  });

  it("are all at level 0 when an older save has no skill levels", () => {
    const save = JSON.parse(saveGame(withMoney(10)));
    delete save.state.skillLevels;
    const game = loadGame(JSON.stringify(save));
    expect(readGame(balance, game).money).toBe(10);
    expect(readGame(balance, game).skills.every((s) => s.level === 0)).toBe(true);
  });
});

describe("lifestyle", () => {
  const buy = (game: ReturnType<typeof createGame>, itemId: string) =>
    applyAction(balance, game, { type: "buyLifestyle", itemId });
  const buyAll = (game: ReturnType<typeof createGame>) => buy(buy(buy(game, "lamp"), "sofa"), "office");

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

  it("does not complete the stage before the last item", () => {
    const view = readGame(balance, buy(buy(withMoney(100), "lamp"), "sofa"));
    expect(view.stageComplete).toBe(false);
    expect(view.showEndScreen).toBe(false);
  });

  it("completes the stage and shows the end screen when the last item is bought", () => {
    const view = readGame(balance, buyAll(withMoney(100)));
    expect(view.lifestyle.every((item) => item.owned)).toBe(true);
    expect(view.stageComplete).toBe(true);
    expect(view.showEndScreen).toBe(true);
  });

  it("hides the end screen for good once dismissed, keeping everything else", () => {
    const complete = buyAll(withMoney(100));
    const dismissed = applyAction(balance, complete, { type: "dismissEndScreen" });
    const view = readGame(balance, dismissed);
    expect(view.showEndScreen).toBe(false);
    expect(view.stageComplete).toBe(true);
    expect(view.money).toBe(40);
    expect(view.lifestyle.every((item) => item.owned)).toBe(true);
    expect(readGame(balance, advance(balance, dismissed, 1000)).showEndScreen).toBe(false);
  });

  it("keeps playing after the stage is complete", () => {
    const dismissed = applyAction(balance, buyAll(withMoney(100)), { type: "dismissEndScreen" });
    expect(readGame(balance, advance(balance, dismissed, 10)).money).toBe(45);
  });

  it("keeps lifestyle and stage completion across a save, without showing the end screen again", () => {
    const owned = buy(withMoney(100), "lamp");
    expect(readGame(balance, loadGame(saveGame(owned))).lifestyle[0]?.owned).toBe(true);

    const dismissed = applyAction(balance, buyAll(withMoney(100)), { type: "dismissEndScreen" });
    const view = readGame(balance, loadGame(saveGame(dismissed)));
    expect(view.lifestyle.every((item) => item.owned)).toBe(true);
    expect(view.stageComplete).toBe(true);
    expect(view.showEndScreen).toBe(false);
  });

  it("loads a save made before lifestyle existed with nothing owned", () => {
    const oldSave = { version: 1, state: { money: 42, currentGig: null, unlockedGigIds: [] } };
    const view = readGame(balance, loadGame(JSON.stringify(oldSave)));
    expect(view.lifestyle.every((item) => !item.owned)).toBe(true);
    expect(view.stageComplete).toBe(false);
    expect(view.showEndScreen).toBe(false);
  });
});

describe("stats", () => {
  it("start at zero in a new game", () => {
    expect(readGame(balance, createGame()).stats).toEqual({
      playedSeconds: 0,
      moneyEarned: 0,
      gigsCompleted: 0,
      agentsOwned: 0,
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
