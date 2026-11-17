/**
 * Flat artwork for the bedroom: what the screens show (Canvas 2D, redrawn
 * as the gig goes on) and the posters, window view and rug (SVG, drawn once).
 * SVG functions return markup in a local box of w x h room units.
 */
import { TEXTURE_FONT } from "../../scene3d";

const FONT = `font-family="Nunito, 'Helvetica Neue', Arial, sans-serif"`;

export interface ScreenState {
  t: number;
  /** True while a gig is worked by hand. */
  working: boolean;
  /** The gig's progress, 0 to 1. */
  progress: number;
  /** What the character asked for: the gig's name. */
  prompt: string;
  /** What it pays, already formatted. */
  payout: string;
}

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

/**
 * The main monitor: the AI chat writing the gig. The big green bar is the
 * gig's progress, readable even when the screen is small.
 */
export function drawChat(ctx: CanvasRenderingContext2D, w: number, h: number, s: ScreenState) {
  const pad = w * 0.04;
  const bar = h * 0.13;
  const side = w * 0.2;
  ctx.fillStyle = "#121829";
  ctx.fillRect(0, 0, w, h);
  // Title bar.
  ctx.fillStyle = "#1e2642";
  ctx.fillRect(0, 0, w, bar);
  ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(pad + i * bar * 0.6, bar / 2, bar * 0.17, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#e8a07a";
  ctx.font = `800 ${bar * 0.56}px ${TEXTURE_FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("✳ Claude", w / 2, bar * 0.54);
  // Sidebar of past chats.
  ctx.fillStyle = "#171e37";
  ctx.fillRect(0, bar, side, h - bar);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === 0 ? "#3a4a8a" : "#262f54";
    roundRect(ctx, pad * 0.7, bar + pad + i * h * 0.12, side - pad * 1.4, h * 0.065, h * 0.02);
  }
  const x0 = side + pad;
  const lw = w - side - pad * 2;
  const by = bar + pad;
  ctx.textAlign = "left";
  if (!s.working) {
    // Waiting for a gig: a soft hint and a blinking cursor in the input.
    ctx.fillStyle = "#8f9bd0";
    ctx.font = `800 ${h * 0.1}px ${TEXTURE_FONT}`;
    ctx.textAlign = "center";
    ctx.fillText("What should we hustle on?", x0 + lw / 2, h * 0.45);
    ctx.textAlign = "left";
    ctx.fillStyle = "#262f54";
    roundRect(ctx, x0, h - pad - h * 0.14, lw, h * 0.14, h * 0.07);
    if (Math.floor(s.t * 2) % 2 === 0) {
      ctx.fillStyle = "#c9d3ff";
      ctx.fillRect(x0 + h * 0.06, h - pad - h * 0.11, h * 0.02, h * 0.08);
    }
    return;
  }
  // The prompt bubble: the gig's name.
  ctx.font = `700 ${h * 0.075}px ${TEXTURE_FONT}`;
  const prompt = fit(ctx, s.prompt, lw * 0.8);
  const pw = Math.min(lw, ctx.measureText(prompt).width + h * 0.12);
  ctx.fillStyle = "#4f6bff";
  roundRect(ctx, w - pad - pw, by, pw, h * 0.13, h * 0.05);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(prompt, w - pad - pw + h * 0.06, by + h * 0.068);
  // The answer, written line by line with the gig's progress.
  ctx.fillStyle = "#e8a07a";
  ctx.beginPath();
  ctx.arc(x0 + h * 0.045, by + h * 0.235, h * 0.04, 0, Math.PI * 2);
  ctx.fill();
  const lines = [0.92, 0.8, 0.95, 0.6, 0.85, 0.7];
  const total = lines.reduce((a, b) => a + b, 0);
  let written = s.progress * total * 1.05;
  let cursor = null as [number, number] | null;
  lines.forEach((len, i) => {
    const y = by + h * 0.21 + i * h * 0.07;
    const shown = Math.max(0, Math.min(len, written));
    written -= len;
    const lx = x0 + h * 0.12;
    const full = lw - h * 0.12;
    if (shown > 0) {
      ctx.fillStyle = i === 0 ? "#e8ecff" : "#aab4dd";
      roundRect(ctx, lx, y, full * shown, h * 0.034, h * 0.017);
    }
    if (shown > 0 && shown < len) cursor = [lx + full * shown + h * 0.02, y];
  });
  if (cursor && Math.floor(s.t * 3) % 2 === 0) {
    const [cx, cy] = cursor;
    ctx.fillStyle = "#f5b83d";
    ctx.fillRect(cx, cy - h * 0.01, h * 0.025, h * 0.055);
  }
  // The gig's progress and what it pays.
  const py = h - pad - h * 0.11;
  ctx.font = `900 ${h * 0.12}px ${TEXTURE_FONT}`;
  const payW = ctx.measureText(s.payout).width;
  const pw2 = lw - payW - h * 0.06;
  ctx.fillStyle = "#262f54";
  roundRect(ctx, x0, py, pw2, h * 0.09, h * 0.045);
  ctx.fillStyle = "#3ecf8e";
  roundRect(ctx, x0, py, Math.max(h * 0.09, pw2 * Math.min(1, s.progress)), h * 0.09, h * 0.045);
  ctx.textAlign = "right";
  ctx.fillText(s.payout, w - pad, py + h * 0.05);
}

/** The second monitor: dashboards where every line goes up. */
export function drawDashboard(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.fillStyle = "#0f1a1c";
  ctx.fillRect(0, 0, w, h);
  const pad = w * 0.06;
  ctx.fillStyle = "#9ef0c9";
  ctx.font = `900 ${h * 0.13}px ${TEXTURE_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("REVENUE ▲ 412%", pad, h * 0.13);
  const bars = 6;
  const bw = (w * 0.45) / bars;
  for (let i = 0; i < bars; i++) {
    const v = 0.25 + 0.12 * i + 0.08 * Math.sin(t * 1.5 + i);
    ctx.fillStyle = i === bars - 1 ? "#f5b83d" : "#3ecf8e";
    roundRect(ctx, pad + i * bw, h * 0.9 - h * 0.6 * v, bw * 0.7, h * 0.6 * v, bw * 0.15);
  }
  const xa = w * 0.58;
  ctx.strokeStyle = "#4f9dff";
  ctx.lineWidth = h * 0.045;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const x = xa + (i * (w * 0.36)) / 7;
    const y = h * 0.85 - h * 0.6 * Math.pow(i / 7, 1.8) - 0.03 * h * Math.sin(i * 2 + t);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

/** The laptop: a terminal deploying agents. */
export function drawTerminal(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.fillStyle = "#0b0f14";
  ctx.fillRect(0, 0, w, h);
  const n = Math.floor(t * 2) % 7;
  for (let i = 0; i < Math.min(n, 6); i++) {
    ctx.fillStyle = "#3ecf8e";
    ctx.fillRect(w * 0.08, h * 0.12 + i * h * 0.13, w * 0.08, h * 0.06);
    ctx.fillStyle = "#8b98a8";
    ctx.fillRect(w * 0.2, h * 0.12 + i * h * 0.13, w * (0.3 + ((i * 37) % 40) / 100), h * 0.06);
  }
}

/** The rocket poster: "TO THE MOON". */
export function rocketPoster(w: number, h: number): string {
  const cx = w / 2;
  return `
  <defs><linearGradient id="rp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1b5e"/><stop offset="1" stop-color="#e2557a"/></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#rp-sky)"/>
  <circle cx="${w * 0.75}" cy="${h * 0.18}" r="${w * 0.12}" fill="#ffe7a8"/>
  ${[0.15, 0.3, 0.55, 0.2, 0.85].map((x, i) => `<circle cx="${w * x}" cy="${h * (0.1 + i * 0.07)}" r="${w * 0.015}" fill="#fff"/>`).join("")}
  <path d="M${cx} ${h * 0.2} C ${cx + w * 0.16} ${h * 0.32}, ${cx + w * 0.14} ${h * 0.55}, ${cx + w * 0.1} ${h * 0.62} L ${cx - w * 0.1} ${h * 0.62} C ${cx - w * 0.14} ${h * 0.55}, ${cx - w * 0.16} ${h * 0.32}, ${cx} ${h * 0.2} Z" fill="#f4f1ea"/>
  <circle cx="${cx}" cy="${h * 0.4}" r="${w * 0.055}" fill="#4f9dff" stroke="#2a3e80" stroke-width="${w * 0.02}"/>
  <path d="M${cx - w * 0.1} ${h * 0.52} L ${cx - w * 0.2} ${h * 0.66} L ${cx - w * 0.1} ${h * 0.62} Z M${cx + w * 0.1} ${h * 0.52} L ${cx + w * 0.2} ${h * 0.66} L ${cx + w * 0.1} ${h * 0.62} Z" fill="#e2557a"/>
  <path d="M${cx - w * 0.07} ${h * 0.62} Q ${cx} ${h * 0.8} ${cx + w * 0.07} ${h * 0.62} Z" fill="#f5b83d"/>
  <text x="${cx}" y="${h * 0.9}" font-size="${w * 0.13}" fill="#fff" text-anchor="middle" ${FONT} font-weight="800">TO THE MOON</text>`;
}

/** The chart poster: a line that only goes up. */
export function chartPoster(w: number, h: number): string {
  return `
  <rect width="${w}" height="${h}" fill="#f4f1ea"/>
  <text x="${w / 2}" y="${h * 0.16}" font-size="${w * 0.12}" fill="#1d2433" text-anchor="middle" ${FONT} font-weight="800">GROWTH</text>
  <line x1="${w * 0.15}" y1="${h * 0.85}" x2="${w * 0.88}" y2="${h * 0.85}" stroke="#1d2433" stroke-width="${w * 0.02}"/>
  <line x1="${w * 0.15}" y1="${h * 0.85}" x2="${w * 0.15}" y2="${h * 0.25}" stroke="#1d2433" stroke-width="${w * 0.02}"/>
  <polyline points="${w * 0.18},${h * 0.78} ${w * 0.35},${h * 0.72} ${w * 0.5},${h * 0.74} ${w * 0.65},${h * 0.55} ${w * 0.84},${h * 0.28}" fill="none" stroke="#3ecf8e" stroke-width="${w * 0.045}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M${w * 0.84} ${h * 0.22} l ${w * 0.06} ${h * 0.08} l ${-w * 0.11} ${h * 0.01} Z" fill="#3ecf8e"/>`;
}

/** The view through the window: dusk over a city. */
export function windowView(w: number, h: number): string {
  let out = `<defs><linearGradient id="wv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2350"/><stop offset="0.6" stop-color="#6b4a8a"/><stop offset="1" stop-color="#f08a6a"/></linearGradient></defs>`;
  out += `<rect width="${w}" height="${h}" fill="url(#wv-sky)"/>`;
  out += `<circle cx="${w * 0.72}" cy="${h * 0.22}" r="${w * 0.07}" fill="#fff4d6"/>`;
  out += `<circle cx="${w * 0.75}" cy="${h * 0.2}" r="${w * 0.06}" fill="#273063" opacity="0.9"/>`;
  const towers = [
    [0, 0.42, 0.14], [0.13, 0.3, 0.1], [0.22, 0.5, 0.12], [0.33, 0.22, 0.09], [0.41, 0.38, 0.13],
    [0.53, 0.55, 0.1], [0.62, 0.28, 0.12], [0.73, 0.45, 0.1], [0.82, 0.33, 0.1], [0.91, 0.5, 0.1],
  ] as const;
  for (const [x, top, tw] of towers) {
    out += `<rect x="${x * w}" y="${top * h + h * 0.25}" width="${tw * w}" height="${h}" fill="#20234a"/>`;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) {
      if ((r * 7 + c * 3 + Math.round(x * 100)) % 5 > 1) continue;
      out += `<rect x="${(x + 0.015 + c * tw * 0.3) * w}" y="${(top + 0.29 + r * 0.06) * h}" width="${tw * w * 0.16}" height="${h * 0.025}" fill="#ffd27a"/>`;
    }
  }
  return out;
}

/** The rug: navy with a gold border and a diamond. */
export function rugArt(w: number, h: number): string {
  const m = Math.min(w, h);
  return `
  <rect width="${w}" height="${h}" rx="${m * 0.12}" fill="#2f3f7a"/>
  <rect x="${m * 0.06}" y="${m * 0.06}" width="${w - m * 0.12}" height="${h - m * 0.12}" rx="${m * 0.08}" fill="none" stroke="#e8c27a" stroke-width="${m * 0.025}"/>
  <rect x="${m * 0.1}" y="${m * 0.1}" width="${w - m * 0.2}" height="${h - m * 0.2}" rx="${m * 0.06}" fill="none" stroke="#5b6db0" stroke-width="${m * 0.012}"/>
  <path d="M${w / 2} ${h * 0.28} L ${w * 0.68} ${h / 2} L ${w / 2} ${h * 0.72} L ${w * 0.32} ${h / 2} Z" fill="none" stroke="#e8c27a" stroke-width="${m * 0.02}"/>
  <circle cx="${w / 2}" cy="${h / 2}" r="${m * 0.05}" fill="#e8c27a"/>`;
}

/** The neon sign over the desk. */
export function neonArt(w: number, h: number): string {
  const c = "#ff6fd8";
  return `<rect x="${w * 0.03}" y="${h * 0.08}" width="${w * 0.94}" height="${h * 0.84}" rx="${h * 0.42}" fill="none" stroke="${c}" stroke-width="${h * 0.05}" opacity="0.8"/>
  <text x="${w / 2}" y="${h * 0.68}" font-size="${h * 0.48}" fill="#ffe6f7" stroke="${c}" stroke-width="${h * 0.03}" text-anchor="middle" ${FONT} font-weight="800" letter-spacing="${h * 0.06}">HUSTLE</text>`;
}

/** Label printed on the moving boxes. */
export function boxLabel(w: number, h: number): string {
  return `<rect x="${w * 0.1}" y="${h * 0.25}" width="${w * 0.8}" height="${h * 0.5}" fill="#f4ead6" rx="${h * 0.05}"/>
  <text x="${w / 2}" y="${h * 0.62}" font-size="${h * 0.3}" fill="#3a2a1a" text-anchor="middle" ${FONT} font-weight="800">OFFICE →</text>`;
}

export function pizzaArt(): string {
  return `<circle cx="2" cy="2" r="1.1" fill="none" stroke="#c0392b" stroke-width="0.25"/><text x="2" y="2.3" font-size="0.8" text-anchor="middle" fill="#c0392b" font-family="Arial" font-weight="900">PIZZA</text>`;
}

export function noteArt(): string {
  return `<rect width="2.4" height="2.2" fill="#ffe58a"/><text x="1.2" y="0.95" font-size="0.6" text-anchor="middle" fill="#5a4a2a" font-family="Arial" font-weight="700">agents</text><text x="1.2" y="1.6" font-size="0.6" text-anchor="middle" fill="#5a4a2a" font-family="Arial" font-weight="700">go here</text>`;
}

export function hodlArt(): string {
  return `<rect width="3.6" height="0.9" rx="0.2" fill="#f5b83d"/><text x="1.8" y="0.7" font-size="0.7" text-anchor="middle" fill="#2a1c0a" font-family="Arial" font-weight="900">HODL</text>`;
}
