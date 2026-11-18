// Records the ad's gameplay shots from the deployed game, one clip per shot.
// Each shot starts the game from a crafted save (work/saves, built by
// build-saves.mjs), then plays it with real clicks: tapping gigs, buying,
// a casino spin, the stage signature mechanics, stage goals and the
// Universe zoom.
//
//   node capture/record.mjs [shot ...]      -> work/clips/<shot>.mp4 (+ .marks.json)
//   GAME_URL=http://localhost:5208/ node capture/record.mjs   (record a local build instead)
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { startRecording } from "./recorder.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const work = join(here, "..", "work");
const clips = join(work, "clips");
mkdirSync(clips, { recursive: true });
const GAME_URL = process.env.GAME_URL ?? "https://bedroom-hustle.vercel.app/";
const W = 1920;
const H = 1080;

const wait = (page, ms) => page.waitForTimeout(ms);

/** The stage view's centre, where a click taps the gig being worked. */
async function viewBox(page) {
  return page.locator("main.stage-area").boundingBox();
}

/** Taps the view `count` times, `gap` ms apart, around a point (fractions of the view). */
async function tapView(page, count, gap = 140, at = [0.5, 0.55]) {
  const box = await viewBox(page);
  for (let i = 0; i < count; i++) {
    const jx = (Math.sin(i * 1.7) * 0.03 + at[0]) * box.width + box.x;
    const jy = (Math.cos(i * 2.3) * 0.03 + at[1]) * box.height + box.y;
    await page.mouse.click(jx, jy);
    await wait(page, gap);
  }
}

async function tab(page, title) {
  await page.getByRole("tab", { name: new RegExp(title, "i") }).click();
}

/** Buys the stage goal from the lifestyle tab, then starts the next stage. */
async function buyGoal(page, rec, lifestyleTab, holdCardMs = 2600, afterMs = 4500) {
  await tab(page, lifestyleTab);
  await wait(page, 700);
  const goal = page.locator(".side-body button.btn-primary, .side-body button[data-variant=primary]").last();
  await goal.hover();
  await wait(page, 300);
  rec.mark("goal-click");
  await goal.click();
  await wait(page, holdCardMs);
  const start = page.getByRole("button", { name: /^Start the/ });
  if (await start.count()) {
    rec.mark("start-next");
    await start.click();
    await wait(page, afterMs);
  }
}

const SHOTS = {
  // $0, one gig, tapping the Claude window.
  async "screen-start"(page, rec) {
    await wait(page, 800);
    const gig = page.getByText("Summarise a PDF nobody read").last();
    await gig.click();
    rec.mark("taps");
    const win = page.locator(".screen-claude, [class*=claude-window], .claude-window").first();
    const box = (await win.count()) ? await win.boundingBox() : await viewBox(page);
    for (let i = 0; i < 55; i++) {
      await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.62);
      await wait(page, 120);
    }
    await wait(page, 600);
  },

  // A few prompts saved, then all in at the roulette table.
  async "screen-light"(page, rec) {
    await wait(page, 1000);
    await tab(page, "Prompts");
    await wait(page, 600);
    rec.mark("save-prompt");
    const buys = page.locator(".side-body button:not([disabled])").filter({ hasText: "$" });
    for (let i = 0; i < 3; i++) {
      if (await buys.count()) await buys.first().click();
      await wait(page, 450);
    }
    await wait(page, 600);
    rec.mark("casino-open");
    await page.locator(".screen-icon").filter({ hasText: "Casino" }).first().click();
    await wait(page, 1200);
    await page.getByRole("tab", { name: "Roulette" }).click();
    await wait(page, 800);
    await page.locator(".casino-cell-out[data-kind=red]").click();
    await wait(page, 400);
    await page.getByRole("button", { name: "All in" }).click();
    await wait(page, 500);
    rec.mark("spin");
    await page.getByRole("button", { name: /^Spin/ }).click();
    await wait(page, 7500);
    rec.mark("result");
    await wait(page, 2500);
  },

  // Buys the real desk: the stage card, then the Room arrives.
  async "screen-goal"(page, rec) {
    await wait(page, 1500);
    await buyGoal(page, rec, "Comforts", 2800, 5000);
  },

  async "room-near"(page, rec) {
    await wait(page, 800);
    rec.mark("taps");
    await tapView(page, 12, 130);
    rec.mark("thread");
    await page.locator(".room-thread-btn").click();
    await wait(page, 1200);
    await tapView(page, 14, 130);
    await buyGoal(page, rec, "Lifestyle", 2600, 5000);
  },

  async "ratrace-near"(page, rec) {
    await wait(page, 600);
    rec.mark("taps");
    await tapView(page, 16, 130);
    const card = page.locator(".rr-card");
    await card.waitFor({ timeout: 8000 }).catch(() => {});
    await wait(page, 1500);
    rec.mark("review");
    if (await card.count()) await card.click();
    await wait(page, 1500);
    await tapView(page, 8, 130);
    await buyGoal(page, rec, "Promotions", 2600, 5000);
  },

  async "office-near"(page, rec) {
    await wait(page, 600);
    rec.mark("taps");
    await tapView(page, 14, 130);
    const accept = page.locator(".office-offer-accept");
    await accept.waitFor({ timeout: 8000 }).catch(() => {});
    await wait(page, 1500);
    rec.mark("funding");
    if (await accept.count()) await accept.click();
    await wait(page, 1800);
    await buyGoal(page, rec, "Road to IPO", 2600, 5000);
  },

  async "world-near"(page, rec) {
    await wait(page, 600);
    rec.mark("drag");
    const box = await viewBox(page);
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx + 200, cy);
    await page.mouse.down();
    for (let i = 0; i <= 50; i++) {
      await page.mouse.move(cx + 200 - i * 9, cy + Math.sin(i / 8) * 20);
      await wait(page, 30);
    }
    await page.mouse.up();
    await wait(page, 800);
    rec.mark("taps");
    await tapView(page, 14, 130);
    await wait(page, 2000);
    await buyGoal(page, rec, "Landmarks", 2600, 6000);
  },

  async "universe-near"(page, rec) {
    await wait(page, 1500);
    const anomaly = page.locator(".uni-anomaly");
    await anomaly.waitFor({ state: "visible", timeout: 12000 }).catch(() => {});
    await wait(page, 1200);
    rec.mark("anomaly");
    if (await anomaly.isVisible()) {
      const b = await anomaly.boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 });
      await anomaly.dispatchEvent("click");
    }
    await wait(page, 2000);
    await buyGoal(page, rec, "Wonders", 6000, 0);
    rec.mark("end");
    await wait(page, 4000);
  },

  // The whole Universe: in close on Earth, then out to the stars.
  async "universe-full"(page, rec) {
    await wait(page, 1000);
    const box = await viewBox(page);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    for (let i = 0; i < 9; i++) {
      await page.mouse.wheel(0, -120);
      await wait(page, 40);
    }
    await wait(page, 1200);
    rec.mark("zoom-out");
    for (let i = 0; i < 110; i++) {
      await page.mouse.wheel(0, 14);
      await wait(page, 45);
    }
    await wait(page, 1500);
    rec.mark("turn");
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    for (let i = 0; i <= 60; i++) {
      await page.mouse.move(cx - i * 6, cy);
      await wait(page, 33);
    }
    await page.mouse.up();
    await wait(page, 1500);
  },
};

const wanted = process.argv.slice(2);
const names = wanted.length ? wanted : Object.keys(SHOTS);
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--force-device-scale-factor=1"],
});
for (const name of names) {
  const shot = SHOTS[name];
  if (!shot) throw new Error(`unknown shot ${name}`);
  const save = readFileSync(join(work, "saves", `${name}.json`), "utf8");
  const context = await browser.newContext({ viewport: { width: W, height: H } });
  await context.addInitScript((text) => {
    if (!sessionStorage.getItem("ad-seeded")) {
      localStorage.clear();
      localStorage.setItem("ai-game.save", text);
      sessionStorage.setItem("ad-seeded", "1");
    }
  }, save);
  const page = await context.newPage();
  await page.goto(GAME_URL, { waitUntil: "networkidle" });
  await wait(page, 2500); // fonts, 3D scene and arrival settle before the clip starts
  const rec = await startRecording(page, join(work, "frames", name), { width: W, height: H });
  await shot(page, rec);
  const info = await rec.stop(join(clips, `${name}.mp4`));
  console.log(name, `${info.seconds.toFixed(1)}s`, `${info.fps.toFixed(1)} fps`);
  await context.close();
}
await browser.close();
