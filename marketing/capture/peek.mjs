// Quick look: loads a save into the game and screenshots it.
//   node capture/peek.mjs <save> <out.png> [url] [w] [h] [waitMs]
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const [save, outPng, url = "https://bedroom-hustle.vercel.app/", w = "1920", h = "1080", wait = "4000"] = process.argv.slice(2);
const text = readFileSync(new URL(`../work/saves/${save}.json`, import.meta.url), "utf8");
const browser = await chromium.launch({ channel: "chromium", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const dpr = Number(process.env.DPR ?? 1);
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: dpr, isMobile: dpr > 1, hasTouch: dpr > 1 });
await page.addInitScript((t) => {
  if (!sessionStorage.getItem("seeded")) {
    localStorage.clear();
    localStorage.setItem("ai-game.save", t);
    sessionStorage.setItem("seeded", "1");
  }
}, text);
await page.goto(url);
await page.waitForTimeout(+wait);
const fps = await page.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); }; requestAnimationFrame(f); }));
const gl = await page.evaluate(() => { const c = document.createElement("canvas").getContext("webgl2"); const d = c?.getExtension("WEBGL_debug_renderer_info"); return d ? c.getParameter(d.UNMASKED_RENDERER_WEBGL) : "?"; });
console.log(save, "fps", fps, gl);
await page.screenshot({ path: outPng });
await browser.close();
