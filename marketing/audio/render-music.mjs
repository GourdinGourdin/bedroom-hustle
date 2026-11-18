// Renders the game's own background music (src/sound: the same score and
// synth the game plays live) to a WAV file, offline and faster than real
// time, through the local dev server. No audio files, no licence question.
//
//   node audio/render-music.mjs [devServerUrl] [firstBar] [bars]  -> work/audio/music.wav
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "work", "audio");
mkdirSync(out, { recursive: true });
const [devUrl = "http://localhost:5208", firstBar = "0", bars = "40"] = process.argv.slice(2);
const RATE = 48000;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(devUrl);
const b64 = await page.evaluate(
  async ({ firstBar, bars, rate }) => {
    const { BAR, planBar } = await import("/src/sound/musicScore.ts");
    const { MusicSynth } = await import("/src/sound/musicSynth.ts");
    const { MUSIC_VOLUME } = await import("/src/sound/music.ts");
    const seconds = bars * BAR + 4; // a tail for the reverb and echo
    const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
    // The same master chain as the game (music.ts): volume, then a gentle limiter.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.knee.value = 12;
    limiter.ratio.value = 3;
    limiter.attack.value = 0.01;
    limiter.release.value = 0.3;
    const gain = ctx.createGain();
    gain.gain.value = MUSIC_VOLUME;
    gain.connect(limiter).connect(ctx.destination);
    const synth = new MusicSynth(ctx, gain);
    for (let i = 0; i < bars; i++) synth.scheduleBar(planBar(firstBar + i), 0.05 + i * BAR);
    const buffer = await ctx.startRendering();
    // 16-bit interleaved PCM, base64.
    const n = buffer.length;
    const l = buffer.getChannelData(0);
    const r = buffer.getChannelData(1);
    const pcm = new Int16Array(n * 2);
    for (let i = 0; i < n; i++) {
      pcm[2 * i] = Math.max(-1, Math.min(1, l[i])) * 32767;
      pcm[2 * i + 1] = Math.max(-1, Math.min(1, r[i])) * 32767;
    }
    const bytes = new Uint8Array(pcm.buffer);
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s);
  },
  { firstBar: +firstBar, bars: +bars, rate: RATE },
);
await browser.close();

const pcm = Buffer.from(b64, "base64");
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + pcm.length, 4);
header.write("WAVEfmt ", 8);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20);
header.writeUInt16LE(2, 22);
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 4, 28);
header.writeUInt16LE(4, 32);
header.writeUInt16LE(16, 34);
header.write("data", 36);
header.writeUInt32LE(pcm.length, 40);
writeFileSync(join(out, "music.wav"), Buffer.concat([header, pcm]));
console.log("music.wav", (pcm.length / 4 / RATE).toFixed(1), "s");
