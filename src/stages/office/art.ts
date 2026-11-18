/**
 * Flat artwork for the office: the founder's screen (Canvas 2D, redrawn as
 * the contract goes on), the employees' screens, and the walls, window view,
 * logo and signs (drawn once). Anything with words is drawn with Canvas 2D in
 * the game's font; SVG functions (no words, or one short word) return markup
 * in a local box of w x h room units.
 */
import { TEXTURE_FONT } from "../../scene3d";

const FONT = `font-family="Nunito, 'Helvetica Neue', Arial, sans-serif"`;

/** The startup's name, on the logo, the certificate and the founder's screen. */
export const COMPANY = "hustl.ai";

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, Math.max(0, h), Math.min(r, h / 2, w / 2));
  ctx.fill();
}

function fit(ctx: CanvasRenderingContext2D, text: string, max: number): string {
  if (ctx.measureText(text).width <= max) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(s + "…").width > max) s = s.slice(0, -1);
  return s.trimEnd() + "…";
}

/** Sets a font of `weight` at `size` px, shrunk until `text` fits in `max` px. Returns the size used. */
function fitFont(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, max: number): number {
  ctx.font = `${weight} ${size}px ${TEXTURE_FONT}`;
  while (ctx.measureText(text).width > max && size > 4) {
    size *= 0.96;
    ctx.font = `${weight} ${size}px ${TEXTURE_FONT}`;
  }
  return size;
}

/** A tiny repeatable random number from a seed, so textures look the same every time. */
function rand(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

// ------------------------------------------------------------------ surfaces

/** Polished concrete in large slabs, for the floor (one texture covers it all). */
export function drawConcrete(ctx: CanvasRenderingContext2D, w: number, h: number, slabsU: number, slabsV: number) {
  ctx.fillStyle = "#b7b9bd";
  ctx.fillRect(0, 0, w, h);
  const r = rand(7);
  // Soft mottling.
  for (let i = 0; i < 140; i++) {
    const x = r() * w;
    const y = r() * h;
    const rad = 20 + r() * 70;
    const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() > 0.5;
    g.addColorStop(0, dark ? "rgba(90,92,98,0.035)" : "rgba(255,255,255,0.05)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  // Slab seams.
  ctx.strokeStyle = "rgba(80,82,90,0.35)";
  ctx.lineWidth = 2;
  for (let i = 1; i < slabsU; i++) {
    const x = (i / slabsU) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let j = 1; j < slabsV; j++) {
    const y = (j / slabsV) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
}

/** Exposed brick, painted a warm off-white, with a dark skirting band. */
export function drawBrick(ctx: CanvasRenderingContext2D, w: number, h: number, rows: number) {
  ctx.fillStyle = "#cfc6bc";
  ctx.fillRect(0, 0, w, h);
  const r = rand(11);
  const bh = h / rows;
  const bw = bh * 2.6;
  for (let row = 0; row < rows; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let x = -off; x < w; x += bw) {
      const k = r();
      const shade = 226 - Math.round(k * 22);
      ctx.fillStyle = `rgb(${shade + 8},${shade - 4},${shade - 16})`;
      if (k > 0.93) ctx.fillStyle = "#c79a84";
      roundRect(ctx, x + 2, row * bh + 2, bw - 4, bh - 4, 3);
    }
  }
}

/** The city through the big windows, at dusk, with lit office windows. */
export function skylineArt(w: number, h: number): string {
  const r = rand(23);
  let towers = "";
  let x = -1;
  while (x < w) {
    const tw = 2.2 + r() * 3.4;
    const th = h * (0.25 + r() * 0.55);
    const far = r() > 0.5;
    const c = far ? "#47557a" : "#2d3756";
    towers += `<rect x="${x.toFixed(2)}" y="${(h - th).toFixed(2)}" width="${tw.toFixed(2)}" height="${th.toFixed(2)}" fill="${c}"/>`;
    for (let wy = h - th + 0.8; wy < h - 0.6; wy += 1.1) {
      for (let wx = x + 0.45; wx < x + tw - 0.5; wx += 0.9) {
        if (r() > 0.62) towers += `<rect x="${wx.toFixed(2)}" y="${wy.toFixed(2)}" width="0.45" height="0.5" fill="${r() > 0.3 ? "#ffd98a" : "#9fd8ff"}" opacity="0.9"/>`;
      }
    }
    x += tw + 0.2 + r() * 0.8;
  }
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3b4f8f"/><stop offset="0.55" stop-color="#d77c86"/><stop offset="1" stop-color="#ffc58a"/>
    </linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#sky)"/>
    <circle cx="${w * 0.72}" cy="${h * 0.62}" r="${h * 0.09}" fill="#fff0c8" opacity="0.85"/>
    ${towers}`;
}

// ------------------------------------------------------------------ signs

/** The startup's brand colours: deep ink and an electric mint. */
export const BRAND = { ink: "#0e1424", panel: "#141b2e", mint: "#2fe0a0", mintDeep: "#10a87a", white: "#f4f7ff" } as const;

/**
 * The hustl.ai mark: a mint chat bubble with a command prompt in it ("›_"),
 * an AI that talks and gets things done. Nothing like the game's own logo (a
 * white star on a violet tile). Drawn in a `s`-unit square with its top-left
 * corner at (x, y).
 */
export function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, ink: string = BRAND.ink) {
  ctx.save();
  ctx.translate(x, y);
  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, BRAND.mint);
  grad.addColorStop(1, BRAND.mintDeep);
  ctx.fillStyle = grad;
  // The bubble and its tail, bottom left.
  ctx.beginPath();
  ctx.arc(s * 0.53, s * 0.46, s * 0.44, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(s * 0.16, s * 0.66);
  ctx.quadraticCurveTo(s * 0.14, s * 0.9, s * 0.02, s * 0.99);
  ctx.quadraticCurveTo(s * 0.3, s * 0.98, s * 0.46, s * 0.86);
  ctx.closePath();
  ctx.fill();
  // The prompt.
  ctx.strokeStyle = ink;
  ctx.lineWidth = s * 0.115;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(s * 0.33, s * 0.3);
  ctx.lineTo(s * 0.5, s * 0.46);
  ctx.lineTo(s * 0.33, s * 0.62);
  ctx.moveTo(s * 0.58, s * 0.62);
  ctx.lineTo(s * 0.76, s * 0.62);
  ctx.stroke();
  ctx.restore();
}

/** The wordmark: "hustl" in white and ".ai" in mint, from (x, baseline y), `size` px high. Returns its width. */
export function drawWordmark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, ink: string = BRAND.white, accent: string = BRAND.mint): number {
  ctx.save();
  ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  const track = -size * 0.02;
  let cx = x;
  const put = (text: string, color: string) => {
    ctx.fillStyle = color;
    for (const ch of text) {
      ctx.fillText(ch, cx, y);
      cx += ctx.measureText(ch).width + track;
    }
  };
  put("hustl", ink);
  put(".ai", accent);
  ctx.restore();
  return cx - track - x;
}

/** How wide the wordmark is at `size` px. */
function wordmarkWidth(ctx: CanvasRenderingContext2D, size: number): number {
  ctx.save();
  ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
  let width = 0;
  for (const ch of COMPANY) width += ctx.measureText(ch).width - size * 0.02;
  ctx.restore();
  return width + size * 0.02;
}

/** The company sign over the founder's desk: the mark and the wordmark, lit, on a dark panel. */
export function drawLogoSign(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#1a2238");
  g.addColorStop(1, BRAND.ink);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // A hairline inner border.
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = h * 0.012;
  ctx.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h * 0.9);
  const pad = h * 0.16;
  const mark = h * 0.6;
  const gapX = h * 0.17;
  // The wordmark fills what is left, as big as it can be.
  let size = h * 0.56;
  while (wordmarkWidth(ctx, size) > w - pad * 2 - mark - gapX && size > 4) size *= 0.97;
  const total = mark + gapX + wordmarkWidth(ctx, size);
  const x0 = (w - total) / 2;
  drawMark(ctx, x0, (h - mark) / 2, mark);
  drawWordmark(ctx, x0 + mark + gapX, h / 2 + size * 0.36, size, "#e9eef8");
}

/** Before the logo: a sheet of printer paper taped to the wall. */
export function drawPaperSign(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#f7f5ef";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(232,222,186,0.9)";
  ctx.save();
  ctx.translate(w / 2, h * 0.02);
  ctx.rotate(-0.05);
  ctx.fillRect(-w * 0.13, -h * 0.05, w * 0.26, h * 0.13);
  ctx.restore();
  ctx.textAlign = "center";
  ctx.fillStyle = "#1e2333";
  let size = h * 0.3;
  ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
  while (ctx.measureText(COMPANY).width > w * 0.86) {
    size *= 0.96;
    ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
  }
  ctx.fillText(COMPANY, w / 2, h * 0.56);
  ctx.fillStyle = "#6b7182";
  ctx.font = `700 ${h * 0.13}px ${TEXTURE_FONT}`;
  ctx.fillText("(working name)", w / 2, h * 0.8);
}

/** The certificate of incorporation, landscape, on cream paper with a gold seal. */
export function drawCertificate(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#fbf6e4";
  ctx.fillRect(0, 0, w, h);
  // A double border.
  ctx.strokeStyle = "#b89a55";
  ctx.lineWidth = h * 0.018;
  ctx.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
  ctx.lineWidth = h * 0.006;
  ctx.strokeRect(h * 0.085, h * 0.085, w - h * 0.17, h - h * 0.17);
  ctx.textAlign = "center";
  ctx.fillStyle = "#2b2f3d";
  fitFont(ctx, "CERTIFICATE", 900, h * 0.17, w * 0.8);
  ctx.fillText("CERTIFICATE", w / 2, h * 0.3);
  ctx.fillStyle = "#7a6a45";
  fitFont(ctx, "OF INCORPORATION", 800, h * 0.08, w * 0.7);
  ctx.fillText("OF INCORPORATION", w / 2, h * 0.42);
  // The company, in its own wordmark.
  const size = h * 0.15;
  ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
  const inc = ctx.measureText(" Inc.").width;
  const x = (w - wordmarkWidth(ctx, size) - inc) / 2;
  const end = drawWordmark(ctx, x, h * 0.64, size, "#1e2333", BRAND.mintDeep);
  ctx.fillStyle = "#1e2333";
  ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
  ctx.textAlign = "left";
  ctx.fillText(" Inc.", x + end, h * 0.64);
  // A signature line and the gold seal.
  ctx.fillStyle = "#b8ab88";
  ctx.fillRect(w * 0.14, h * 0.8, w * 0.38, h * 0.012);
  ctx.fillStyle = "#7a6a45";
  ctx.textAlign = "center";
  ctx.font = `700 ${h * 0.06}px ${TEXTURE_FONT}`;
  ctx.fillText("Mum, first shareholder", w * 0.33, h * 0.88);
  const sx = w * 0.76;
  const sy = h * 0.79;
  const sr = h * 0.11;
  ctx.fillStyle = "#c79a2e";
  ctx.beginPath();
  for (let k = 0; k < 24; k++) {
    const a = (k / 24) * Math.PI * 2;
    const rr = k % 2 ? sr : sr * 1.15;
    ctx.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr);
  }
  ctx.fill();
  ctx.fillStyle = "#e7c35a";
  ctx.beginPath();
  ctx.arc(sx, sy, sr * 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#c0392b";
  ctx.beginPath();
  ctx.moveTo(sx - sr * 0.5, sy + sr * 0.6);
  ctx.lineTo(sx - sr * 0.8, sy + sr * 1.7);
  ctx.lineTo(sx - sr * 0.2, sy + sr * 1.3);
  ctx.moveTo(sx + sr * 0.5, sy + sr * 0.6);
  ctx.lineTo(sx + sr * 0.8, sy + sr * 1.7);
  ctx.lineTo(sx + sr * 0.2, sy + sr * 1.3);
  ctx.fill();
}

/** The neon sign: DISRUPT in pink tubes on a smoked acrylic panel (transparent around it). */
export function drawNeon(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "rgba(16,12,24,0.78)";
  ctx.beginPath();
  ctx.roundRect(h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08, h * 0.12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,180,230,0.25)";
  ctx.lineWidth = h * 0.012;
  ctx.stroke();
  const text = "DISRUPT";
  let size = h * 0.56;
  const font = () => `900 ${size}px ${TEXTURE_FONT}`;
  ctx.font = font();
  ctx.letterSpacing = `${size * 0.06}px`;
  while (ctx.measureText(text).width > w * 0.84 && size > 4) {
    size *= 0.97;
    ctx.font = font();
    ctx.letterSpacing = `${size * 0.06}px`;
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const x = w / 2 + size * 0.03;
  const y = h * 0.53;
  ctx.lineJoin = "round";
  // Glow, then the tube, then its hot core.
  ctx.shadowColor = "#ff3fb8";
  ctx.shadowBlur = h * 0.14;
  ctx.strokeStyle = "#ff4fc3";
  ctx.lineWidth = size * 0.13;
  ctx.strokeText(text, x, y);
  ctx.shadowBlur = h * 0.05;
  ctx.strokeText(text, x, y);
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#ffd6f3";
  ctx.lineWidth = size * 0.05;
  ctx.strokeText(text, x, y);
  ctx.letterSpacing = "0px";
}

/** The whiteboard: a hockey-stick chart and big plans. */
export function drawWhiteboard(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#fbfcfe";
  ctx.fillRect(0, 0, w, h);
  // Faint ghosts of old meetings.
  ctx.strokeStyle = "rgba(120,130,160,0.08)";
  ctx.lineWidth = h * 0.02;
  ctx.beginPath();
  ctx.moveTo(w * 0.6, h * 0.86);
  ctx.bezierCurveTo(w * 0.7, h * 0.8, w * 0.8, h * 0.93, w * 0.93, h * 0.84);
  ctx.stroke();
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2a2f40";
  ctx.lineWidth = h * 0.02;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.24);
  ctx.lineTo(w * 0.08, h * 0.86);
  ctx.lineTo(w * 0.52, h * 0.86);
  ctx.stroke();
  ctx.strokeStyle = "#20b47c";
  ctx.lineWidth = h * 0.035;
  ctx.beginPath();
  ctx.moveTo(w * 0.1, h * 0.8);
  ctx.bezierCurveTo(w * 0.3, h * 0.8, w * 0.4, h * 0.75, w * 0.5, h * 0.24);
  ctx.stroke();
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "center";
  ctx.fillStyle = "#e2405a";
  ctx.font = `900 ${h * 0.11}px ${TEXTURE_FONT}`;
  ctx.fillText("TO THE MOON", w * 0.3, h * 0.17);
  ctx.textAlign = "left";
  // One size for the list, as big as its longest line allows.
  const size = fitFont(ctx, "TAM = everyone", 900, h * 0.1, w * 0.4);
  const line = (text: string, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
    ctx.fillText(text, w * 0.57, y);
  };
  line("TAM = everyone", h * 0.3, "#2457b8");
  line("1. AI", h * 0.47, "#2a2f40");
  line("2. ???", h * 0.63, "#2a2f40");
  line("3. IPO", h * 0.79, "#2a2f40");
  // The IPO, circled twice for emphasis.
  const lead = ctx.measureText("3. ").width;
  const ipo = ctx.measureText("IPO").width;
  ctx.strokeStyle = "#e2405a";
  ctx.lineWidth = h * 0.02;
  ctx.beginPath();
  ctx.ellipse(w * 0.57 + lead + ipo / 2, h * 0.79 - size * 0.36, ipo * 0.72, size * 0.72, -0.08, 0, Math.PI * 2);
  ctx.stroke();
}

/** A label on a moving box from the bedroom. */
export function boxLabelArt(w: number, h: number): string {
  return `<rect width="${w}" height="${h}" fill="#c99a62"/>
    <text x="${w / 2}" y="${h * 0.72}" text-anchor="middle" ${FONT} font-weight="900" font-size="${h * 0.6}" fill="#3a2a1a">BEDROOM</text>`;
}

/** The meeting room's door sign. */
export function bookedArt(w: number, h: number): string {
  return `<rect width="${w}" height="${h}" rx="${h * 0.2}" fill="#e2405a"/>
    <text x="${w / 2}" y="${h * 0.66}" text-anchor="middle" ${FONT} font-weight="900" font-size="${h * 0.46}" fill="#ffffff">BOOKED</text>`;
}

/** The meeting room's TV: the eternal quarterly slide. */
export function drawSlide(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = "#f4f6fb";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#1f2840";
  ctx.fillRect(0, 0, w, h * 0.22);
  drawMark(ctx, w * 0.035, h * 0.04, h * 0.14);
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  fitFont(ctx, "Q3 SYNERGY ALIGNMENT", 900, h * 0.11, w * 0.88 - h * 0.16);
  ctx.fillText("Q3 SYNERGY ALIGNMENT", w * 0.06 + h * 0.16, h * 0.115);
  [0.3, 0.5, 0.7, 0.42, 0.85].forEach((v, i) => {
    ctx.fillStyle = i === 4 ? BRAND.mintDeep : "#9aa3b5";
    roundRect(ctx, w * (0.12 + i * 0.16), h * (0.92 - v * 0.62), w * 0.1, h * v * 0.62, w * 0.01);
  });
}

// ------------------------------------------------------------------ screens

export interface FounderScreen {
  t: number;
  working: boolean;
  progress: number;
  /** The contract worked by hand. */
  contract: string;
  /** What it pays, formatted. */
  payout: string;
}

/**
 * The founder's monitor: a deal tracker. The big green bar is the
 * contract's progress, readable even when the screen is small.
 */
export function drawFounderScreen(ctx: CanvasRenderingContext2D, w: number, h: number, s: FounderScreen) {
  const pad = w * 0.045;
  const bar = h * 0.14;
  ctx.fillStyle = "#11182a";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#1b2440";
  ctx.fillRect(0, 0, w, bar);
  drawMark(ctx, pad, bar * 0.18, bar * 0.64);
  ctx.fillStyle = "#e8ecff";
  ctx.font = `900 ${bar * 0.5}px ${TEXTURE_FONT}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText(`${COMPANY} · deals`, pad + bar * 0.7, bar * 0.54);
  ctx.textAlign = "center";
  if (!s.working) {
    ctx.fillStyle = "#8f9bd0";
    ctx.font = `800 ${h * 0.1}px ${TEXTURE_FONT}`;
    ctx.fillText("Pick a contract to close", w / 2, h * 0.5);
    if (Math.floor(s.t * 2) % 2 === 0) {
      ctx.fillStyle = "#c9d3ff";
      ctx.fillRect(w / 2 - h * 0.15, h * 0.62, h * 0.3, h * 0.025);
    }
    return;
  }
  ctx.textAlign = "left";
  ctx.fillStyle = "#e8ecff";
  ctx.font = `800 ${h * 0.085}px ${TEXTURE_FONT}`;
  ctx.fillText(fit(ctx, s.contract, w - pad * 2), pad, bar + h * 0.11);
  // Pipeline stages, lit as the contract advances.
  const stages = ["Lead", "Demo", "Legal", "Signed"];
  const sw = (w - pad * 2) / stages.length;
  stages.forEach((name, i) => {
    const lit = s.progress >= i / stages.length;
    ctx.fillStyle = lit ? "#2f6b5a" : "#1e2742";
    roundRect(ctx, pad + i * sw + 2, bar + h * 0.2, sw - 4, h * 0.14, h * 0.03);
    ctx.fillStyle = lit ? "#c8f7e2" : "#5d6890";
    ctx.font = `800 ${h * 0.065}px ${TEXTURE_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText(name, pad + i * sw + sw / 2, bar + h * 0.275);
  });
  // The progress bar and what it pays.
  const py = h - pad - h * 0.13;
  ctx.fillStyle = "#1e2742";
  roundRect(ctx, pad, py, w - pad * 2, h * 0.13, h * 0.065);
  ctx.fillStyle = "#3ecf8e";
  roundRect(ctx, pad, py, (w - pad * 2) * Math.max(0.04, s.progress), h * 0.13, h * 0.065);
  ctx.fillStyle = "#f5b83d";
  ctx.font = `900 ${h * 0.13}px ${TEXTURE_FONT}`;
  ctx.textAlign = "right";
  ctx.fillText(s.payout, w - pad, py - h * 0.09);
}

/** An employee's screen: code or a spreadsheet in the team's colour (drawn once per team). */
export function drawEmployeeScreen(ctx: CanvasRenderingContext2D, w: number, h: number, color: string, seed: number) {
  const r = rand(seed + 3);
  ctx.fillStyle = "#151b2c";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, w, h * 0.12);
  for (let i = 0; i < 7; i++) {
    const y = h * 0.2 + i * h * 0.11;
    const indent = (Math.floor(r() * 3) * w) / 12;
    ctx.fillStyle = i % 3 === 0 ? color : "#8892b8";
    ctx.globalAlpha = i % 3 === 0 ? 0.95 : 0.7;
    roundRect(ctx, w * 0.08 + indent, y, w * (0.25 + r() * 0.5), h * 0.055, h * 0.025);
  }
  ctx.globalAlpha = 1;
}
