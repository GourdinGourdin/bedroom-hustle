// Builds the crafted saves the ad is recorded from, using the game's own rules
// module served by the local dev server (npm run dev). Each save is a real game
// state reached by real actions (unlock, buy, level up) applied by the rules,
// with money granted so the purchases go through.
//
//   node capture/build-saves.mjs [devServerUrl]   -> work/saves/<name>.json
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "work", "saves");
mkdirSync(out, { recursive: true });
const devUrl = process.argv[2] ?? "http://localhost:5208";

// What each save owns. `lifestyle` counts items bought; `agents` how many of
// each gig's automation; `money` what the player holds when the clip starts.
const PLANS = {
  // The very start: one gig, nothing bought.
  "screen-start": { stage: 0, gigs: 1, agents: 0, skills: 0, equipment: 0, lifestyle: 0, money: 0 },
  // Lightly bought: a few prompts saved, a course, money for a casino bet.
  "screen-light": { stage: 0, gigs: 3, agents: 4, skills: 3, equipment: 1, lifestyle: 1, money: 46_000 },
  // About to buy the stage goal (the real desk), to film the move to the Room.
  "screen-goal": { stage: 0, gigs: 5, agents: 12, skills: 12, equipment: 4, lifestyle: 4, money: 6_400_000 },
  // Later stages: everything but the stage goal, with the money to buy it,
  // and the stage's signature mechanic about to fire on camera.
  "room-near": { stage: 1, gigs: "all", agents: 30, skills: 15, equipment: "all", lifestyle: -1, money: "goal+0.01" },
  "ratrace-near": {
    stage: 2, gigs: "all", agents: 30, skills: 15, equipment: "all", lifestyle: -1, money: "goal+0.01",
    signature: { review: { elapsedSeconds: 174, handGigs: 85, pending: null } },
  },
  "office-near": {
    stage: 3, gigs: "all", agents: 30, skills: 15, equipment: "all", lifestyle: -1, money: "goal+0.01",
    signature: { funding: { elapsedSeconds: 1197.5, offered: 3, offer: null } },
  },
  "world-near": {
    stage: 4, gigs: "all", agents: 30, skills: 15, equipment: "all", lifestyle: -1, money: "goal+0.01",
    signature: { headline: { elapsedSeconds: 118, drawn: 0, active: null } },
  },
  // Everything except the very last wonder, which the clip buys.
  "universe-near": {
    stage: 5, gigs: "all", agents: 60, skills: 25, equipment: "all", lifestyle: -1, money: "goal+0.01",
    signature: { anomaly: { elapsedSeconds: 594, active: null } },
  },
  // The whole Universe built, end screen already dismissed.
  "universe-full": { stage: 5, gigs: "all", agents: 100, skills: 30, equipment: "all", lifestyle: "all", money: 3.1e29 },
};

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(devUrl);
const saves = await page.evaluate(async (plans) => {
  const rules = await import("/src/rules/rules.ts");
  const { gameBalance: balance } = await import("/src/stages/gameBalance.ts");
  const result = {};
  for (const [name, plan] of Object.entries(plans)) {
    const stage = balance.stages[plan.stage];
    let s = rules.createGame(1234 + plan.stage);
    s = { ...s, stageIndex: plan.stage, spamPopupSeen: true };
    const act = (action) => {
      s = { ...s, money: 1e40 };
      s = rules.applyAction(balance, s, action);
    };
    const gigCount = plan.gigs === "all" ? stage.gigs.length : plan.gigs;
    const gigs = stage.gigs.slice(0, gigCount);
    for (const gig of gigs) act({ type: "unlockGig", gigId: gig.id });
    for (const gig of gigs) for (let i = 0; i < plan.agents; i++) act({ type: "buyAgent", gigId: gig.id });
    for (const skill of stage.skills) for (let i = 0; i < plan.skills; i++) act({ type: "levelSkill", skillId: skill.id });
    const eqCount = plan.equipment === "all" ? stage.equipment.length : plan.equipment;
    for (const item of stage.equipment.slice(0, eqCount)) act({ type: "buyEquipment", equipmentId: item.id });
    const lifeCount =
      plan.lifestyle === "all" ? stage.lifestyle.length : plan.lifestyle < 0 ? stage.lifestyle.length + plan.lifestyle : plan.lifestyle;
    for (const item of stage.lifestyle.slice(0, lifeCount)) act({ type: "buyLifestyle", itemId: item.id });
    if (s.endScreenPending) s = rules.applyAction(balance, s, { type: "dismissEndScreen" });
    if (s.stageIndex !== plan.stage) throw new Error(`${name}: left stage ${plan.stage}`);
    // The character works the first gig by hand, so the view has something moving.
    s = rules.applyAction(balance, s, { type: "startGig", gigId: gigs[0].id });
    const goal = stage.lifestyle[stage.lifestyle.length - 1].price;
    let money = plan.money;
    if (money === "goal-0.6") money = goal * 0.4;
    else if (money === "goal+0.01") money = goal * 1.01;
    if (plan.signature) s = { ...s, stage: { ...s.stage, signature: { ...s.stage.signature, ...plan.signature } } };
    s = { ...s, money, moneyEarned: Math.max(s.moneyEarned, money * 3), playedSeconds: 3600 * (2 + plan.stage * 3) };
    // Sanity: the rules load it back unchanged.
    const text = rules.saveGame(s);
    const back = rules.loadGame(balance, text, 1);
    if (back.stageIndex !== plan.stage || back.money !== s.money) throw new Error(`${name}: did not load back`);
    const view = rules.readGame(balance, back);
    result[name] = { text, income: view.stats?.incomePerSecond ?? null, money: s.money };
  }
  return result;
}, PLANS);
for (const [name, save] of Object.entries(saves)) {
  writeFileSync(join(out, `${name}.json`), save.text);
  console.log(name, "money", save.money.toExponential(2));
}
await browser.close();
