// Builds the launch ad from the recorded clips, the voice-over and the music,
// following ad/edit.json. Writes out/ai-hustle-ad-16x9.mp4 and
// out/ai-hustle-ad-9x16.mp4.
//
//   node ad/build.mjs [h|v ...]      (both formats by default)
//
// Steps: draw every caption, headline, tag and the closing card as a
// transparent PNG in the game's font (ad/overlay.html in a browser); cut each
// shot from its clip and frame it for the format; join the shots; lay the
// overlays over the joined video at their times; mix the voice-over over the
// game's music, ducked under the voice; normalise loudness to -14 LUFS.
import { chromium } from "playwright";
import ffmpegPath from "ffmpeg-static";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const work = join(root, "work");
const outDir = join(root, "out");
mkdirSync(outDir, { recursive: true });
const edit = JSON.parse(readFileSync(join(root, "ad", "edit.json"), "utf8"));
const voice = JSON.parse(readFileSync(join(root, "ad", "voice.json"), "utf8"));
const FPS = 30;
const FORMATS = {
  h: { name: "16x9", w: 1920, h: 1080 },
  v: { name: "9x16", w: 1080, h: 1920 },
};

function ff(args, label) {
  const res = spawnSync(ffmpegPath, ["-y", "-hide_banner", "-loglevel", "error", ...args], { encoding: "utf8", maxBuffer: 1 << 26 });
  if (res.status !== 0) throw new Error(`ffmpeg failed (${label}):\n${res.stderr}`);
  return res.stderr;
}

const crop = (c) => (typeof c === "string" ? edit.crops[c] : c);
const cropF = ([x, y, w, h]) => `crop=${w}:${h}:${x}:${y}`;

// ---- timeline
let t = 0;
const shots = edit.shots.map((s) => {
  const shot = { ...s, start: t };
  t += s.dur;
  return shot;
});
const total = t;
const lines = Object.fromEntries(
  voice.lines.map((l) => [l.id, { ...l, ...JSON.parse(readFileSync(join(work, "audio", "vo", `${l.id}.json`), "utf8")) }]),
);
for (const s of shots) {
  if (s.vo && !lines[s.vo]) throw new Error(`no voice line ${s.vo}`);
}

// ---- captions: the voice-over in chunks of a few words, timed to the words
function captionChunks() {
  const chunks = [];
  for (const s of shots) {
    if (!s.vo) continue;
    const line = lines[s.vo];
    const at = s.start + (s.voAt ?? 0);
    const hl = new Set((line.highlight ?? []).map((w) => w.toLowerCase()));
    const words = line.words.map((w) => ({ ...w, hl: hl.has(w.text.toLowerCase().replace(/[^a-z0-9$']/g, "")) }));
    let cur = [];
    const flush = () => {
      if (cur.length) chunks.push({ words: cur, start: at + cur[0].start, end: at + cur[cur.length - 1].end });
      cur = [];
    };
    // Kokoro gives punctuation as its own tokens; put it back on the words.
    const spoken = [];
    const raw = line.text.split(/\s+/);
    let ri = 0;
    for (const w of words) {
      const textWord = raw[ri] ?? w.text;
      ri++;
      spoken.push({ ...w, text: textWord });
    }
    for (const w of spoken) {
      cur.push(w);
      const chars = cur.map((x) => x.text).join(" ").length;
      if (/[.,?!]$/.test(w.text) || cur.length >= 4 || chars >= 20) flush();
    }
    flush();
  }
  // Each chunk stays up until the next one starts (or a short beat after its last word).
  for (let i = 0; i < chunks.length; i++) {
    const next = chunks[i + 1];
    const hold = chunks[i].end + 0.35;
    chunks[i].end = next ? Math.min(Math.max(hold, chunks[i].end), next.start) : hold;
    if (next && next.start - chunks[i].end < 0.25) chunks[i].end = next.start;
  }
  return chunks;
}

function overlaysFor() {
  const items = [];
  for (const c of captionChunks()) {
    const words = c.words.map((w) => ({ text: w.text.replace(/^AI$/, "AI"), hl: w.hl }));
    items.push({ spec: { kind: "sub", words }, start: c.start, end: c.end });
  }
  for (const s of shots) {
    for (const kind of ["headline", "tag", "logo"]) {
      const o = s[kind];
      if (!o) continue;
      items.push({ spec: { kind, ...o }, start: s.start + (o.at ?? 0), end: s.start + (o.at ?? 0) + o.dur });
    }
    if (s.look === "card") items.push({ spec: { kind: "card", ...edit.card }, start: s.start + 0.15, end: s.start + s.dur, fadeIn: 0.35 });
  }
  return items;
}

async function drawOverlays(format, items) {
  const dir = join(work, "overlays", format.name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: format.w, height: format.h } });
  await page.goto(pathToFileURL(join(root, "ad", "overlay.html")).href);
  for (let i = 0; i < items.length; i++) {
    await page.evaluate((spec) => window.draw(spec), { ...items[i].spec, format: format === FORMATS.h ? "h" : "v", w: format.w, h: format.h });
    items[i].png = join(dir, `o${String(i).padStart(3, "0")}.png`);
    await page.screenshot({ path: items[i].png, omitBackground: true });
  }
  await browser.close();
}

// ---- shots
function shotFilter(format, s) {
  const look = s.look ?? "play";
  const W = format.w;
  const H = format.h;
  const tail = `fps=${FPS},format=yuv420p,setsar=1`;
  if (format === FORMATS.h) {
    if (look === "play") return `[0:v]${s.crop ? cropF(crop(s.crop)) + "," : ""}scale=${W}:${H}:flags=lanczos,${tail}[out]`;
    if (look === "hud") {
      const [, , hw, hh] = crop("hud");
      const sw = 1500;
      const sh = Math.round((hh * sw) / hw / 2) * 2;
      return `[0:v]split[a][b];[a]scale=${W}:${H},boxblur=24:2,eq=brightness=-0.3[bg];[b]${cropF(crop("hud"))},scale=${sw}:${sh}:flags=lanczos[hud];[bg][hud]overlay=(W-w)/2:(H-h)/2+90,${tail}[out]`;
    }
    if (look === "card") return `[0:v]scale=${W}:${H},boxblur=20:2,eq=brightness=-0.42:saturation=0.8,${tail}[out]`;
  }
  // 9:16: blurred backdrop, the HUD (stage and money) on top, the gameplay box below.
  const bg = `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=28:2,eq=brightness=-0.42:saturation=0.75`;
  if (look === "card") return `[0:v]${bg},${tail}[out]`;
  if (look === "hud") {
    const [, , hw, hh] = crop("hud");
    const sw = 1020;
    const sh = Math.round((hh * sw) / hw / 2) * 2;
    return `[0:v]split[a][b];[a]${bg}[bg];[b]${cropF(crop("hud"))},scale=${sw}:${sh}:flags=lanczos[hud];[bg][hud]overlay=(W-w)/2:(H-h)/2+40,${tail}[out]`;
  }
  const box = { x: 0, y: 330, w: W, h: 900 };
  const [, , cw, ch] = crop(s.vcrop ?? "view");
  const scale = Math.min(box.w / cw, box.h / ch);
  const fw = Math.round((cw * scale) / 2) * 2;
  const fh = Math.round((ch * scale) / 2) * 2;
  const fx = Math.round((W - fw) / 2);
  const fy = Math.round(box.y + (box.h - fh) / 2);
  const showHud = s.hud !== false;
  const [, , hw, hh] = crop("hud");
  const hudW = 1000;
  const hudH = Math.round((hh * hudW) / hw / 2) * 2;
  let g = `[0:v]split=3[a][b][c];[a]${bg}[bg];[b]${cropF(crop(s.vcrop ?? "view"))},scale=${fw}:${fh}:flags=lanczos[fg];`;
  g += showHud ? `[c]${cropF(crop("hud"))},scale=${hudW}:${hudH}:flags=lanczos[hud];` : `[c]nullsink;`;
  g += `[bg][fg]overlay=${fx}:${fy}[m]`;
  g += showHud ? `;[m][hud]overlay=${(W - hudW) / 2}:${fy - hudH - 24},${tail}[out]` : `;[m]${tail}[out]`;
  return g;
}

function renderShots(format) {
  const dir = join(work, "shots", format.name);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const files = [];
  for (const s of shots) {
    const file = join(dir, `${s.id}.mp4`);
    ff(
      // Read a little past the shot and keep exactly its frames, so the shots add up to the timeline.
      ["-ss", String(s.in), "-t", String(s.dur + 0.5), "-i", join(work, "clips", `${s.clip}.mp4`),
        "-filter_complex", shotFilter(format, s), "-map", "[out]", "-frames:v", String(Math.round(s.dur * FPS)),
        "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "12", file],
      s.id,
    );
    files.push(file);
  }
  const list = join(dir, "list.txt");
  writeFileSync(list, files.map((f) => `file '${f}'`).join("\n"));
  const joined = join(dir, "joined.mp4");
  ff(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", joined], "concat");
  // The picture must stay in step with the voice and captions: check the frame count.
  const probe = spawnSync(ffmpegPath, ["-hide_banner", "-i", joined, "-map", "0:v", "-c", "copy", "-f", "null", "-"], { encoding: "utf8" });
  const frames = Number([...probe.stderr.matchAll(/frame=\s*(\d+)/g)].pop()?.[1]);
  const expected = shots.reduce((n, s) => n + Math.round(s.dur * FPS), 0);
  if (frames !== expected) throw new Error(`joined video has ${frames} frames, the timeline ${expected}`);
  return joined;
}

// ---- audio
function mixAudio() {
  const dir = join(work, "audio");
  const inputs = [];
  const parts = [];
  let i = 0;
  for (const s of shots) {
    if (!s.vo) continue;
    inputs.push("-i", join(dir, "vo", `${s.vo}.wav`));
    const ms = Math.round((s.start + (s.voAt ?? 0)) * 1000);
    parts.push(`[${i}:a]aresample=48000,aformat=channel_layouts=mono,adelay=${ms}:all=1[v${i}]`);
    i++;
  }
  const voices = Array.from({ length: i }, (_, k) => `[v${k}]`).join("");
  const music = edit.music;
  inputs.push("-ss", String(music.from), "-i", join(root, music.file));
  const m = i;
  const g = [
    ...parts,
    `${voices}amix=inputs=${i}:normalize=0,pan=stereo|c0=c0|c1=c0,apad,atrim=0:${total}[vo]`,
    `[vo]asplit=3[vo1][vo2][vo3]`,
    `[${m}:a]aresample=48000,atrim=0:${total},afade=t=in:d=0.3,afade=t=out:st=${total - music.fadeOut}:d=${music.fadeOut},volume=${music.gainDb}dB[mu]`,
    // Duck the music under the voice.
    `[mu][vo1]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=500:makeup=1,asplit[duck][duck2]`,
    `[vo2][duck]amix=inputs=2:normalize=0,aformat=channel_layouts=stereo[mix]`,
  ].join(";");
  const raw = join(dir, "mix-raw.wav");
  // Stems too, to check the music sits well under the voice.
  ff([...inputs, "-filter_complex", g, "-map", "[mix]", "-ar", "48000", "-c:a", "pcm_s16le", raw,
    "-map", "[vo3]", "-c:a", "pcm_s16le", join(dir, "stem-voice.wav"),
    "-map", "[duck2]", "-c:a", "pcm_s16le", join(dir, "stem-music.wav")], "mix");
  // Two-pass loudness normalisation to -14 LUFS, true peak -1.5 dBTP.
  const target = "I=-14:TP=-1.5:LRA=11";
  const res = spawnSync(ffmpegPath, ["-hide_banner", "-i", raw, "-af", `loudnorm=${target}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" });
  const stats = JSON.parse(res.stderr.slice(res.stderr.lastIndexOf("{")));
  const final = join(dir, "mix.wav");
  ff(["-i", raw, "-af",
    `loudnorm=${target}:measured_I=${stats.input_i}:measured_TP=${stats.input_tp}:measured_LRA=${stats.input_lra}:measured_thresh=${stats.input_thresh}:offset=${stats.target_offset}:linear=true,aresample=48000,aformat=channel_layouts=stereo`,
    "-ar", "48000", "-c:a", "pcm_s16le", final], "loudnorm");
  return final;
}

// ---- overlays over the joined video, then the sound
function finish(format, joined, items, audio) {
  const args = ["-i", joined];
  for (const it of items) args.push("-loop", "1", "-t", String(total), "-i", it.png);
  args.push("-i", audio);
  let g = "";
  let last = "0:v";
  items.forEach((it, k) => {
    const n = k + 1;
    const a = it.start.toFixed(3);
    const b = it.end.toFixed(3);
    let src = `[${n}:v]`;
    if (it.fadeIn) {
      g += `[${n}:v]format=rgba,fade=t=in:st=${a}:d=${it.fadeIn}:alpha=1[f${n}];`;
      src = `[f${n}]`;
    }
    g += `[${last}]${src}overlay=0:0:enable='gte(t,${a})*lt(t,${b})'[o${n}];`;
    last = `o${n}`;
  });
  g += `[${last}]format=yuv420p[vout]`;
  const out = join(outDir, `ai-hustle-ad-${format.name}.mp4`);
  args.push(
    "-filter_complex", g, "-map", "[vout]", "-map", `${items.length + 1}:a`,
    "-t", String(total), "-r", String(FPS),
    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out,
  );
  ff(args, `finish ${format.name}`);
  return out;
}

const wanted = process.argv.slice(2);
console.log(`timeline ${total.toFixed(2)} s, ${shots.length} shots`);
const audio = mixAudio();
if (wanted.includes("audio")) process.exit(0); // node ad/build.mjs audio: the sound only
const formats = (wanted.length ? wanted : ["h", "v"]).map((k) => FORMATS[k]);
for (const format of formats) {
  const items = overlaysFor();
  await drawOverlays(format, items);
  const joined = renderShots(format);
  const out = finish(format, joined, items, audio);
  console.log("wrote", out, existsSync(out));
}
