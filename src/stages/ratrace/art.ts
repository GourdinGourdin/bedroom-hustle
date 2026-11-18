/**
 * Everything painted into textures in the lab: the OmniMind sign, the city
 * through the windows, the carpet, and what the screens show. Canvas 2D in
 * the canvas's own pixels. OmniMind is fictional: an eye in a rounded
 * hexagon, indigo and lime; it borrows no real lab's mark or colours.
 */
import { TEXTURE_FONT } from "../../scene3d";

export const BRAND = { ink: "#2b2d6e", indigo: "#5b5bd6", lime: "#b6f25a", soft: "#eceefe" } as const;

type Ctx = CanvasRenderingContext2D;

function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** Cuts text to fit a width, with an ellipsis. */
function fit(ctx: Ctx, text: string, width: number): string {
  if (ctx.measureText(text).width <= width) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > width) s = s.slice(0, -1);
  return `${s}…`;
}

/** Sets the largest font up to `size` at which `text` fits `width`, and returns that size. */
function fitFont(ctx: Ctx, text: string, weight: number, size: number, width: number): number {
  let px = size;
  ctx.font = `${weight} ${px}px ${TEXTURE_FONT}`;
  while (px > 4 && ctx.measureText(text).width > width) {
    px *= 0.94;
    ctx.font = `${weight} ${px}px ${TEXTURE_FONT}`;
  }
  return px;
}

/** Splits text into at most `lines` lines that fit `width`. */
function wrap(ctx: Ctx, text: string, width: number, lines: number): string[] {
  const words = text.split(" ");
  const out: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  if (out.length > lines) {
    const kept = out.slice(0, lines);
    kept[lines - 1] = fit(ctx, out.slice(lines - 1).join(" "), width);
    return kept;
  }
  return out;
}

/** The OmniMind mark: an eye in a rounded hexagon, centred on (x, y), `r` across half. */
export function drawMark(ctx: Ctx, x: number, y: number, r: number) {
  const g = ctx.createLinearGradient(x - r, y - r, x + r, y + r);
  g.addColorStop(0, "#7b6cff");
  g.addColorStop(1, "#3b3fb8");
  ctx.fillStyle = g;
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (k === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.lineJoin = "round";
  ctx.lineWidth = r * 0.25;
  ctx.strokeStyle = g;
  ctx.stroke();
  ctx.fill();
  // The eye.
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(x - r * 0.68, y);
  ctx.quadraticCurveTo(x, y - r * 0.72, x + r * 0.68, y);
  ctx.quadraticCurveTo(x, y + r * 0.72, x - r * 0.68, y);
  ctx.fill();
  ctx.fillStyle = BRAND.lime;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.27, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = BRAND.ink;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

/** The big sign on the back wall: mark, name and slogan, on an indigo panel. */
export function drawSign(ctx: Ctx, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#34378f");
  bg.addColorStop(1, BRAND.ink);
  ctx.fillStyle = bg;
  roundRect(ctx, 0, 0, w, h, h * 0.1);
  const r = h * 0.25;
  const mx = w * 0.12;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(mx, h * 0.4, r * 1.18, 0, Math.PI * 2);
  ctx.fill();
  drawMark(ctx, mx, h * 0.4, r);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.font = `900 ${h * 0.4}px ${TEXTURE_FONT}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Omni", mx + r * 1.6, h * 0.41);
  const omni = ctx.measureText("Omni").width;
  ctx.fillStyle = BRAND.lime;
  ctx.fillText("Mind", mx + r * 1.6 + omni, h * 0.41);
  ctx.fillStyle = "#d9dcff";
  ctx.textAlign = "center";
  ctx.font = `800 ${h * 0.12}px ${TEXTURE_FONT}`;
  ctx.fillText("Safely building the thing we warn you about", w / 2, h * 0.83);
}

/** A small printed sign: a coloured band and a line of text. */
export function drawPlaque(text: string, bg = "#ffffff", fg: string = BRAND.ink) {
  return (ctx: Ctx, w: number, h: number) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = fg;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let size = h * 0.5;
    ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
    // Shrink the text until it fits, rather than cutting it.
    while (size > h * 0.2 && ctx.measureText(text).width > w * 0.9) {
      size *= 0.92;
      ctx.font = `900 ${size}px ${TEXTURE_FONT}`;
    }
    ctx.fillText(fit(ctx, text, w * 0.92), w / 2, h * 0.54);
  };
}

/**
 * A name sign: a big line and an optional smaller one under it, split at
 * " · ", on white with an indigo edge. Both lines shrink to fit, never cut.
 */
export function drawPlate(text: string) {
  return (ctx: Ctx, w: number, h: number) => {
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 0, 0, w, h, h * 0.12);
    ctx.fillStyle = BRAND.indigo;
    ctx.fillRect(0, h * 0.12, w * 0.03, h * 0.76);
    const [a = "", b] = text.split(" · ");
    const inner = w * 0.88;
    ctx.fillStyle = BRAND.ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitFont(ctx, a, 900, h * (b ? 0.44 : 0.56), inner);
    ctx.fillText(a, w * 0.515, b ? h * 0.37 : h * 0.53);
    if (b) {
      ctx.fillStyle = "#5a5f88";
      fitFont(ctx, b, 800, h * 0.26, inner);
      ctx.fillText(b, w * 0.515, h * 0.74);
    }
  };
}

/** A sign with a title and a smaller line under it, for the racks. */
export function drawPanelSign(title: string, line: string, bg: string, fg: string, accent: string) {
  return (ctx: Ctx, w: number, h: number) => {
    ctx.fillStyle = bg;
    roundRect(ctx, 0, 0, w, h, h * 0.14);
    ctx.fillStyle = accent;
    ctx.fillRect(0, h * 0.86, w, h * 0.14);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fg;
    fitFont(ctx, title, 900, h * 0.42, w * 0.92);
    ctx.fillText(title, w / 2, h * 0.32);
    ctx.globalAlpha = 0.8;
    fitFont(ctx, line, 800, h * 0.25, w * 0.92);
    ctx.fillText(line, w / 2, h * 0.66);
    ctx.globalAlpha = 1;
  };
}

/**
 * A framed promotion certificate: the title in big letters, what it is
 * under it, and a gold seal. The frame itself is built in 3D.
 */
export function drawCertificate(title: string, line: string) {
  return (ctx: Ctx, w: number, h: number) => {
    ctx.fillStyle = "#fbf6e6";
    ctx.fillRect(0, 0, w, h);
    // A double gold border.
    ctx.strokeStyle = "#c9a24a";
    ctx.lineWidth = h * 0.025;
    ctx.strokeRect(h * 0.05, h * 0.05, w - h * 0.1, h - h * 0.1);
    ctx.lineWidth = h * 0.01;
    ctx.strokeRect(h * 0.1, h * 0.1, w - h * 0.2, h - h * 0.2);
    // OmniMind's mark at the top.
    drawMark(ctx, w / 2, h * 0.22, h * 0.075);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = BRAND.ink;
    fitFont(ctx, title, 900, h * 0.27, w * 0.82);
    ctx.fillText(title, w / 2, h * 0.47);
    ctx.fillStyle = "#6a5a3a";
    fitFont(ctx, line, 800, h * 0.15, w * 0.6);
    ctx.fillText(line, w * 0.43, h * 0.73);
    // The seal, with two ribbon tails.
    const sx = w * 0.84;
    const sy = h * 0.74;
    const r = h * 0.1;
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.moveTo(sx - r * 0.7, sy);
    ctx.lineTo(sx - r * 0.9, sy + r * 1.7);
    ctx.lineTo(sx - r * 0.3, sy + r * 1.3);
    ctx.lineTo(sx, sy);
    ctx.lineTo(sx + r * 0.3, sy + r * 1.3);
    ctx.lineTo(sx + r * 0.9, sy + r * 1.7);
    ctx.lineTo(sx + r * 0.7, sy);
    ctx.fill();
    ctx.fillStyle = "#e0b64a";
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#b08a2e";
    ctx.lineWidth = r * 0.15;
    ctx.beginPath();
    ctx.arc(sx, sy, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  };
}

/** A sticky note with two short lines. */
export function drawNote(line1: string, line2: string, color = "#ffe27a") {
  return (ctx: Ctx, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#3a3320";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${h * 0.2}px ${TEXTURE_FONT}`;
    ctx.fillText(line1, w / 2, h * 0.36);
    ctx.fillText(line2, w / 2, h * 0.66);
  };
}

/** Carpet tiles, seen from above: soft grey-blue squares laid in alternating directions. */
export function drawCarpet(ctx: Ctx, w: number) {
  const n = 4;
  const s = w / n;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 ? "#a9b1c2" : "#a2abbd";
      ctx.fillRect(i * s, j * s, s, s);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth = 2;
      for (let k = 6; k < s; k += 10) {
        ctx.beginPath();
        if ((i + j) % 2) {
          ctx.moveTo(i * s + k, j * s);
          ctx.lineTo(i * s + k, j * s + s);
        } else {
          ctx.moveTo(i * s, j * s + k);
          ctx.lineTo(i * s + s, j * s + k);
        }
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(60,70,90,0.18)";
      ctx.strokeRect(i * s + 0.5, j * s + 0.5, s - 1, s - 1);
    }
  }
}

/** The city through the windows: a soft sky, towers with lit windows, one with a crane. */
export function drawCity(ctx: Ctx, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#8ec5ff");
  sky.addColorStop(0.7, "#d7ecff");
  sky.addColorStop(1, "#f4f0ea");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // Far towers, pale.
  let x = 0;
  let k = 0;
  while (x < w) {
    const bw = w * (0.05 + ((k * 37) % 5) * 0.012);
    const bh = h * (0.25 + ((k * 53) % 7) * 0.05);
    ctx.fillStyle = "#b9cbe0";
    ctx.fillRect(x, h - bh, bw, bh);
    x += bw + w * 0.01;
    k++;
  }
  // Near towers with windows.
  x = -w * 0.02;
  k = 0;
  while (x < w) {
    const bw = w * (0.07 + ((k * 29) % 4) * 0.02);
    const bh = h * (0.18 + ((k * 41) % 6) * 0.07);
    ctx.fillStyle = k % 3 === 0 ? "#6f87a8" : k % 3 === 1 ? "#7e93b0" : "#5f7697";
    ctx.fillRect(x, h - bh, bw, bh);
    ctx.fillStyle = "rgba(255,240,190,0.55)";
    for (let wy = h - bh + h * 0.03; wy < h - h * 0.03; wy += h * 0.045) {
      for (let wx = x + bw * 0.12; wx < x + bw * 0.85; wx += bw * 0.22) {
        if ((Math.floor(wx * 7 + wy * 3) % 5) < 2) ctx.fillRect(wx, wy, bw * 0.1, h * 0.02);
      }
    }
    x += bw + w * 0.015;
    k++;
  }
  // A crane on the right: everyone is building something.
  ctx.strokeStyle = "#f5b83d";
  ctx.lineWidth = w * 0.004;
  const cx = w * 0.8;
  ctx.beginPath();
  ctx.moveTo(cx, h);
  ctx.lineTo(cx, h * 0.18);
  ctx.lineTo(cx + w * 0.12, h * 0.18);
  ctx.moveTo(cx - w * 0.04, h * 0.18);
  ctx.lineTo(cx, h * 0.18);
  ctx.moveTo(cx + w * 0.1, h * 0.18);
  ctx.lineTo(cx + w * 0.1, h * 0.3);
  ctx.stroke();
}

export interface ProjectScreen {
  t: number;
  working: boolean;
  progress: number;
  prompt: string;
  payout: string;
}

/** The character's main screen: the OmniMind notebook running the project worked by hand. */
export function drawProject(ctx: Ctx, w: number, h: number, s: ProjectScreen) {
  const pad = w * 0.045;
  const bar = h * 0.14;
  ctx.fillStyle = "#14162b";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#23264a";
  ctx.fillRect(0, 0, w, bar);
  drawMark(ctx, pad + bar * 0.3, bar / 2, bar * 0.32);
  ctx.fillStyle = "#c9ccff";
  ctx.font = `800 ${bar * 0.5}px ${TEXTURE_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("omni-notebook", pad + bar * 0.8, bar * 0.54);
  if (!s.working) {
    ctx.fillStyle = "#8f93c9";
    ctx.textAlign = "center";
    ctx.font = `800 ${h * 0.1}px ${TEXTURE_FONT}`;
    ctx.fillText("Pick a project", w / 2, h * 0.5);
    ctx.font = `700 ${h * 0.065}px ${TEXTURE_FONT}`;
    ctx.fillStyle = "#5d6196";
    ctx.fillText("(your manager is watching)", w / 2, h * 0.64);
    if (Math.floor(s.t * 2) % 2 === 0) {
      ctx.fillStyle = BRAND.lime;
      ctx.fillRect(w / 2 - h * 0.01, h * 0.74, h * 0.02, h * 0.08);
    }
    return;
  }
  // The project's name, as a cell title.
  ctx.fillStyle = BRAND.lime;
  ctx.font = `800 ${h * 0.065}px ${TEXTURE_FONT}`;
  ctx.textAlign = "left";
  ctx.fillText("In [*]:", pad, bar + h * 0.09);
  ctx.fillStyle = "#ffffff";
  ctx.font = `800 ${h * 0.085}px ${TEXTURE_FONT}`;
  const lines = wrap(ctx, s.prompt, w - pad * 2, 2);
  lines.forEach((line, i) => ctx.fillText(line, pad, bar + h * 0.2 + i * h * 0.11));
  // Log lines scroll by while it runs.
  ctx.font = `700 ${h * 0.05}px ${TEXTURE_FONT}`;
  const logs = ["loading checkpoint…", "step 4096 · loss 0.31", "vibes: nominal", "asking legal…", "eval: 97.2% (on train)"];
  const step = Math.floor(s.t * 3);
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = `rgba(160,166,230,${0.35 + i * 0.2})`;
    ctx.fillText(logs[(step + i) % logs.length]!, pad, h * 0.58 + i * h * 0.07);
  }
  // Progress bar and payout.
  const py = h * 0.84;
  ctx.fillStyle = "#2c3060";
  roundRect(ctx, pad, py, w - pad * 2, h * 0.08, h * 0.04);
  ctx.fillStyle = BRAND.lime;
  roundRect(ctx, pad, py, Math.max(h * 0.08, (w - pad * 2) * s.progress), h * 0.08, h * 0.04);
  ctx.fillStyle = "#14162b";
  ctx.textAlign = "right";
  ctx.font = `900 ${h * 0.06}px ${TEXTURE_FONT}`;
  ctx.fillStyle = "#e6ffd0";
  ctx.fillText(s.payout, w - pad, py - h * 0.05);
}

/** The second monitor: a loss curve that goes down, mostly. */
export function drawLoss(ctx: Ctx, w: number, h: number, t: number) {
  ctx.fillStyle = "#0f1424";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#8f9bd0";
  ctx.font = `800 ${h * 0.1}px ${TEXTURE_FONT}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillText("train/loss", w * 0.06, h * 0.06);
  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(w * 0.06, h * (0.2 + i * 0.15));
    ctx.lineTo(w * 0.94, h * (0.2 + i * 0.15));
    ctx.stroke();
  }
  ctx.strokeStyle = "#ff6fa8";
  ctx.lineWidth = h * 0.025;
  ctx.beginPath();
  const n = 60;
  const shift = (t * 4) % n;
  for (let i = 0; i <= n; i++) {
    const x = w * 0.06 + (w * 0.88 * i) / n;
    const k = i + shift;
    const y = h * (0.3 + 0.55 * Math.exp(-i / 18)) + Math.sin(k * 1.7) * h * 0.02 + Math.sin(k * 0.6) * h * 0.012;
    if (i === 0) ctx.moveTo(x, h * 0.92 - (y - h * 0.3));
    else ctx.lineTo(x, h * 0.92 - (y - h * 0.3) * 1);
  }
  ctx.stroke();
}

/** The laptop: the lab's chat, where the all-hands is announced. */
export function drawChat(ctx: Ctx, w: number, h: number, t: number) {
  ctx.fillStyle = "#f6f7fb";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = BRAND.ink;
  ctx.fillRect(0, 0, w * 0.22, h);
  ctx.fillStyle = "#3a3d8a";
  for (let i = 0; i < 5; i++) roundRect(ctx, w * 0.03, h * (0.08 + i * 0.13), w * 0.16, h * 0.07, h * 0.02);
  const msgs = ["@here all-hands in 5", "who took GPU 7", "safety review moved to Q9", "pls don't share the demo"];
  const first = Math.floor(t / 3) % msgs.length;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  for (let i = 0; i < 3; i++) {
    const y = h * (0.18 + i * 0.27);
    ctx.fillStyle = ["#ff6fa8", "#4f9dff", "#3ecf8e"][(first + i) % 3]!;
    roundRect(ctx, w * 0.26, y - h * 0.08, h * 0.16, h * 0.16, h * 0.04);
    ctx.fillStyle = "#2a2f40";
    ctx.font = `800 ${h * 0.1}px ${TEXTURE_FONT}`;
    ctx.fillText(fit(ctx, msgs[(first + i) % msgs.length]!, w * 0.62), w * 0.26 + h * 0.22, y);
  }
}

export interface QueueScreen {
  t: number;
  /** GPUs owned, all projects together. */
  gpus: number;
}

/** The wall screen: the GPU queue, with the character's jobs at the top. Big type: it is read from across the lab. */
export function drawQueue(ctx: Ctx, w: number, h: number, s: QueueScreen) {
  ctx.fillStyle = "#101327";
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#1b1f44";
  ctx.fillRect(0, 0, w, h * 0.25);
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${h * 0.16}px ${TEXTURE_FONT}`;
  ctx.fillText("GPU QUEUE", w * 0.035, h * 0.13);
  ctx.fillStyle = BRAND.lime;
  ctx.textAlign = "right";
  fitFont(ctx, `${s.gpus} GPUs yours`, 900, h * 0.14, w * 0.45);
  ctx.fillText(`${s.gpus} GPUs yours`, w * 0.965, h * 0.13);
  const rows = [
    ["1. YOU", "running", BRAND.lime],
    ["2. Safety team", "since March", "#a3a8e0"],
    ["3. CEO's side project", "waiting", "#a3a8e0"],
  ] as const;
  rows.forEach(([who, state, color], i) => {
    const y = h * (0.39 + i * 0.235);
    ctx.fillStyle = i === 0 ? "#2b3170" : "#191d3a";
    roundRect(ctx, w * 0.02, y - h * 0.1, w * 0.96, h * 0.2, h * 0.04);
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.font = `900 ${h * 0.135}px ${TEXTURE_FONT}`;
    ctx.fillText(who, w * 0.04, y);
    ctx.textAlign = "right";
    ctx.font = `800 ${h * 0.12}px ${TEXTURE_FONT}`;
    const blink = i === 0 && Math.floor(s.t * 2) % 2 === 0 ? "▶ " : "";
    ctx.fillText(`${blink}${state}`, w * 0.96, y);
  });
}

/** The whiteboard: boxes and arrows that point at other arrows. */
export function drawWhiteboard(ctx: Ctx, w: number, h: number) {
  ctx.fillStyle = "#fbfcff";
  ctx.fillRect(0, 0, w, h);
  ctx.lineWidth = h * 0.02;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const box = (x: number, y: number, label: string, color: string) => {
    ctx.strokeStyle = color;
    ctx.strokeRect(x * w, y * h, w * 0.24, h * 0.17);
    ctx.fillStyle = color;
    ctx.font = `800 ${h * 0.075}px ${TEXTURE_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x * w + w * 0.12, y * h + h * 0.09);
  };
  const arrow = (x0: number, y0: number, x1: number, y1: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x0 * w, y0 * h);
    ctx.lineTo(x1 * w, y1 * h);
    const a = Math.atan2((y1 - y0) * h, (x1 - x0) * w);
    ctx.lineTo(x1 * w - Math.cos(a - 0.5) * h * 0.06, y1 * h - Math.sin(a - 0.5) * h * 0.06);
    ctx.moveTo(x1 * w, y1 * h);
    ctx.lineTo(x1 * w - Math.cos(a + 0.5) * h * 0.06, y1 * h - Math.sin(a + 0.5) * h * 0.06);
    ctx.stroke();
  };
  box(0.05, 0.1, "DATA", "#2f6fdb");
  box(0.4, 0.1, "???", "#e2405a");
  box(0.72, 0.1, "AGI", "#1b9a5a");
  box(0.22, 0.6, "SAFETY", "#2f6fdb");
  box(0.6, 0.6, "$$$", "#1b9a5a");
  arrow(0.29, 0.19, 0.39, 0.19, "#2a2f40");
  arrow(0.64, 0.19, 0.71, 0.19, "#2a2f40");
  arrow(0.52, 0.28, 0.66, 0.58, "#e2405a");
  arrow(0.6, 0.69, 0.47, 0.69, "#e2405a");
  arrow(0.34, 0.58, 0.48, 0.3, "#2a2f40");
}

/** One of a few screens colleagues have on: code, a chart, slides, a video call. */
export function drawColleagueScreen(kind: number) {
  return (ctx: Ctx, w: number, h: number) => {
    const k = kind % 4;
    ctx.fillStyle = k === 2 ? "#f6f7fb" : "#141829";
    ctx.fillRect(0, 0, w, h);
    if (k === 0) {
      const colors = ["#a68bff", "#3ecf8e", "#f5b83d", "#4f9dff", "#ff6fa8"];
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = colors[(i * 3) % colors.length]!;
        const indent = ((i * 7) % 3) * w * 0.06;
        ctx.fillRect(w * 0.06 + indent, h * (0.1 + i * 0.1), w * (0.25 + ((i * 13) % 5) * 0.1), h * 0.05);
      }
    } else if (k === 1) {
      for (let i = 0; i < 7; i++) {
        ctx.fillStyle = ["#3ecf8e", "#4f9dff", "#f5b83d"][i % 3]!;
        const bh = h * (0.15 + ((i * 17) % 7) * 0.09);
        ctx.fillRect(w * (0.08 + i * 0.12), h * 0.9 - bh, w * 0.08, bh);
      }
    } else if (k === 2) {
      ctx.fillStyle = BRAND.indigo;
      ctx.fillRect(0, 0, w, h * 0.22);
      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${h * 0.13}px ${TEXTURE_FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Q3 ROADMAP", w / 2, h * 0.12);
      ctx.fillStyle = "#2a2f40";
      ctx.fillText("AGI", w / 2, h * 0.5);
      ctx.font = `700 ${h * 0.08}px ${TEXTURE_FONT}`;
      ctx.fillStyle = "#8a90a8";
      ctx.fillText("(safely)", w / 2, h * 0.7);
    } else {
      const tiles = ["#5f6b85", "#4f9dff", "#3ecf8e", "#a68bff"];
      tiles.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(w * (0.04 + (i % 2) * 0.48), h * (0.05 + Math.floor(i / 2) * 0.47), w * 0.44, h * 0.42);
        ctx.fillStyle = "rgba(255,255,255,0.7)";
        ctx.beginPath();
        ctx.arc(w * (0.26 + (i % 2) * 0.48), h * (0.22 + Math.floor(i / 2) * 0.47), h * 0.08, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  };
}
