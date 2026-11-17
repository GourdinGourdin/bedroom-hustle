/**
 * Flat artwork for the office: the founder's screen (Canvas 2D, redrawn as
 * the contract goes on), the employees' screens, and the walls, window view,
 * logo and signs (drawn once). SVG functions return markup in a local box of
 * w x h room units.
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

/** The logo on the wall above the founder's desk (once there is a brand). */
export function logoArt(w: number, h: number): string {
  return `<rect width="${w}" height="${h}" rx="${h * 0.12}" fill="#1f2433"/>
    <g transform="translate(${h * 0.5},${h * 0.5})">
      <circle r="${h * 0.3}" fill="#3ecf8e"/>
      <path d="M${-h * 0.12},${h * 0.13} L${-h * 0.12},${-h * 0.14} M${h * 0.12},${h * 0.13} L${h * 0.12},${-h * 0.14} M${-h * 0.12},0 L${h * 0.12},0" stroke="#1f2433" stroke-width="${h * 0.07}" stroke-linecap="round"/>
    </g>
    <text x="${h * 0.95}" y="${h * 0.56}" ${FONT} font-weight="900" font-size="${h * 0.36}" fill="#ffffff">${COMPANY}</text>
    <text x="${h * 0.97}" y="${h * 0.8}" ${FONT} font-weight="700" font-size="${h * 0.12}" fill="#8f9bb8">disrupting the disruptors</text>`;
}

/** Before the logo: a sheet of printer paper taped to the wall. */
export function paperSignArt(w: number, h: number): string {
  return `<rect width="${w}" height="${h}" fill="#f6f4ee"/>
    <rect x="${w * 0.38}" y="${-h * 0.04}" width="${w * 0.24}" height="${h * 0.14}" fill="#e8dfc0" opacity="0.85" transform="rotate(-4 ${w / 2} 0)"/>
    <text x="${w / 2}" y="${h * 0.5}" text-anchor="middle" ${FONT} font-weight="900" font-size="${h * 0.24}" fill="#2a2f40">${COMPANY}</text>
    <text x="${w / 2}" y="${h * 0.76}" text-anchor="middle" ${FONT} font-weight="700" font-size="${h * 0.1}" fill="#7a8090">(working name)</text>`;
}

/** The framed certificate of incorporation. */
export function certificateArt(w: number, h: number): string {
  const lines = [0.58, 0.64, 0.7, 0.76]
    .map((y, i) => `<rect x="${w * 0.2}" y="${h * y}" width="${w * (i === 3 ? 0.35 : 0.6)}" height="${h * 0.02}" fill="#b8ab88"/>`)
    .join("");
  return `<rect width="${w}" height="${h}" fill="#2a2f40"/>
    <rect x="${w * 0.08}" y="${h * 0.06}" width="${w * 0.84}" height="${h * 0.88}" fill="#fbf6e6"/>
    <text x="${w / 2}" y="${h * 0.24}" text-anchor="middle" ${FONT} font-weight="900" font-size="${h * 0.09}" fill="#3a3f52">CERTIFICATE</text>
    <text x="${w / 2}" y="${h * 0.34}" text-anchor="middle" ${FONT} font-weight="700" font-size="${h * 0.055}" fill="#6b7080">of incorporation</text>
    <text x="${w / 2}" y="${h * 0.47}" text-anchor="middle" ${FONT} font-weight="900" font-size="${h * 0.075}" fill="#3a3f52">HUSTL INC.</text>
    ${lines}
    <circle cx="${w * 0.72}" cy="${h * 0.84}" r="${h * 0.06}" fill="#d0503a"/>`;
}

/** The neon sign: DISRUPT in pink, on a transparent background. */
export function neonArt(w: number, h: number): string {
  return `<defs><filter id="g" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="${h * 0.07}"/></filter></defs>
    <rect x="${w * 0.03}" y="${h * 0.12}" width="${w * 0.94}" height="${h * 0.76}" rx="${h * 0.1}" fill="#14161f" opacity="0.55"/>
    <text x="${w / 2}" y="${h * 0.68}" text-anchor="middle" ${FONT} font-weight="900" font-size="${h * 0.5}" letter-spacing="${h * 0.04}" fill="#ff4fc3" filter="url(#g)">DISRUPT</text>
    <text x="${w / 2}" y="${h * 0.68}" text-anchor="middle" ${FONT} font-weight="900" font-size="${h * 0.5}" letter-spacing="${h * 0.04}" fill="none" stroke="#ffd2f2" stroke-width="${h * 0.035}">DISRUPT</text>`;
}

/** The whiteboard: a hockey-stick chart and big plans. */
export function whiteboardArt(w: number, h: number): string {
  return `<rect width="${w}" height="${h}" fill="#fbfcfe"/>
    <path d="M${w * 0.08},${h * 0.85} L${w * 0.08},${h * 0.2} M${w * 0.08},${h * 0.85} L${w * 0.55},${h * 0.85}" stroke="#2a2f40" stroke-width="${h * 0.02}" fill="none"/>
    <path d="M${w * 0.1},${h * 0.8} C${w * 0.3},${h * 0.8} ${w * 0.4},${h * 0.75} ${w * 0.52},${h * 0.18}" stroke="#3ecf8e" stroke-width="${h * 0.035}" fill="none" stroke-linecap="round"/>
    <text x="${w * 0.3}" y="${h * 0.16}" text-anchor="middle" ${FONT} font-weight="800" font-size="${h * 0.085}" fill="#e2405a">TO THE MOON</text>
    <text x="${w * 0.6}" y="${h * 0.3}" ${FONT} font-weight="800" font-size="${h * 0.075}" fill="#2457b8">TAM = everyone</text>
    <text x="${w * 0.6}" y="${h * 0.46}" ${FONT} font-weight="800" font-size="${h * 0.075}" fill="#2a2f40">1. AI</text>
    <text x="${w * 0.6}" y="${h * 0.6}" ${FONT} font-weight="800" font-size="${h * 0.075}" fill="#2a2f40">2. ???</text>
    <text x="${w * 0.6}" y="${h * 0.74}" ${FONT} font-weight="800" font-size="${h * 0.075}" fill="#2a2f40">3. IPO</text>
    <circle cx="${w * 0.81}" cy="${h * 0.71}" r="${h * 0.09}" fill="none" stroke="#e2405a" stroke-width="${h * 0.02}"/>`;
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
export function slideArt(w: number, h: number): string {
  return `<rect width="${w}" height="${h}" fill="#f4f6fb"/>
    <rect width="${w}" height="${h * 0.2}" fill="#4f9dff"/>
    <text x="${w * 0.06}" y="${h * 0.145}" ${FONT} font-weight="900" font-size="${h * 0.11}" fill="#ffffff">Q3 SYNERGY ALIGNMENT</text>
    ${[0.3, 0.5, 0.7, 0.42, 0.85]
      .map((v, i) => `<rect x="${w * (0.12 + i * 0.16)}" y="${h * (0.9 - v * 0.6)}" width="${w * 0.1}" height="${h * v * 0.6}" fill="${i === 4 ? "#3ecf8e" : "#9aa3b5"}"/>`)
      .join("")}`;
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
  ctx.fillStyle = "#3ecf8e";
  ctx.beginPath();
  ctx.arc(pad + bar * 0.25, bar / 2, bar * 0.25, 0, Math.PI * 2);
  ctx.fill();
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
