/**
 * The arrival from the Screen stage: the camera starts inside the computer
 * screen (which still shows the laptop's desktop) and pulls out into the
 * bedroom. The Room view holds the close shot behind the stage card and
 * starts the pull when the player starts the stage.
 */
import type { CameraShot } from "../../scene3d";
import { DESK, MONITOR } from "./layout";

/** Where the arrival stands: none, holding on the screen, or pulling out since `since` (performance.now() ms). */
export type Arrival = { phase: "none" } | { phase: "hold" } | { phase: "pull"; since: number };

/** How long the pull-out takes. */
export const PULL_MS = 2800;

/** The main monitor's screen: its size and centre (see the kit's monitor piece). */
const SCREEN_W = MONITOR.w - 0.5;
const SCREEN_H = MONITOR.h - 0.1;
const SCREEN_Z = DESK.h + MONITOR.lift + MONITOR.h - SCREEN_H / 2;

/** The close shot, straight at the screen, magnified to fill a frustum of the given size. */
export function screenShot(frustumW: number, frustumH: number): CameraShot {
  const elevation = 6;
  const zoom = Math.max(frustumW / SCREEN_W, frustumH / (SCREEN_H * Math.cos((elevation * Math.PI) / 180))) * 1.04;
  return { focus: [MONITOR.u, MONITOR.v + 0.05, SCREEN_Z], azimuth: 90, elevation, zoom, clip: 3 };
}

function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/** How far into the close shot the camera is: 1 on the screen, 0 at the room's usual framing. */
export function arrivalMix(arrival: Arrival, now: number): number {
  if (arrival.phase === "hold") return 1;
  if (arrival.phase === "none") return 0;
  const t = (now - arrival.since) / PULL_MS;
  return t >= 1 ? 0 : 1 - easeInOut(Math.max(0, t));
}

/**
 * The laptop's desktop as the player left it, drawn on the monitor for the
 * first moment of the pull-out: the city wallpaper, the Claude window and
 * the taskbar.
 */
export function drawDesktop(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#0b1030");
  sky.addColorStop(0.45, "#2a2463");
  sky.addColorStop(0.8, "#7b3f7f");
  sky.addColorStop(1, "#e07a6a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  // The moon and its glow.
  const mx = w * 0.74;
  const my = h * 0.3;
  const glow = ctx.createRadialGradient(mx, my, 0, mx, my, h * 0.35);
  glow.addColorStop(0, "rgba(255,230,196,0.45)");
  glow.addColorStop(1, "rgba(255,230,196,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "#ffe9cc";
  ctx.beginPath();
  ctx.arc(mx, my, h * 0.11, 0, Math.PI * 2);
  ctx.fill();
  // Two rows of buildings with lit windows.
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (const [base, fill, lit] of [[0.86, "#251e45", 0.25], [1, "#14112a", 0.35]] as const) {
    let x = -10;
    while (x < w) {
      const bw = w * (0.06 + rnd() * 0.07);
      const bh = h * (0.18 + rnd() * 0.32);
      ctx.fillStyle = fill;
      ctx.fillRect(x, h * base - bh, bw, bh + h);
      ctx.fillStyle = "#ffcf7a";
      for (let wy = h * base - bh + h * 0.03; wy < h * base - h * 0.03; wy += h * 0.035) {
        for (let wx = x + bw * 0.15; wx < x + bw * 0.85; wx += w * 0.016) if (rnd() < lit) ctx.fillRect(wx, wy, w * 0.007, h * 0.016);
      }
      x += bw + w * 0.006;
    }
  }
  // The Claude window.
  const round = (x: number, y: number, ww: number, hh: number, r: number) => {
    ctx.beginPath();
    ctx.roundRect(x, y, ww, hh, r);
    ctx.fill();
  };
  // Only the middle ~70% of the width shows at the start of the shot, so everything sits there.
  const wx = w * 0.18;
  const wy = h * 0.1;
  const ww = w * 0.42;
  const wh = h * 0.68;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  round(wx + 4, wy + 8, ww, wh, h * 0.035);
  ctx.fillStyle = "#1a1c25";
  round(wx, wy, ww, wh, h * 0.035);
  ctx.fillStyle = "#2b3550";
  round(wx, wy, ww, h * 0.075, h * 0.035);
  ctx.fillRect(wx, wy + h * 0.04, ww, h * 0.035);
  ctx.fillStyle = "#e8875c";
  round(wx + w * 0.015, wy + h * 0.02, h * 0.04, h * 0.04, h * 0.01);
  ctx.fillStyle = "#f4f5f9";
  ctx.font = `800 ${h * 0.035}px "Nunito Variable", Nunito, system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.fillText("Claude", wx + w * 0.015 + h * 0.06, wy + h * 0.04);
  ctx.fillStyle = "#464c5e";
  round(wx + ww * 0.45, wy + wh * 0.3, ww * 0.5, h * 0.06, h * 0.025);
  ctx.fillStyle = "#e8875c";
  round(wx + ww * 0.05, wy + wh * 0.48, h * 0.04, h * 0.04, h * 0.01);
  ctx.fillStyle = "#9ba2b8";
  for (let i = 0; i < 3; i++) round(wx + ww * 0.05 + h * 0.06, wy + wh * (0.49 + i * 0.08), ww * (0.7 - i * 0.15), h * 0.022, h * 0.01);
  ctx.fillStyle = "#13151b";
  round(wx + ww * 0.05, wy + wh * 0.82, ww * 0.9, h * 0.065, h * 0.033);
  // The sticky note with the goal ticked off, and the taskbar.
  ctx.save();
  ctx.translate(w * 0.72, h * 0.36);
  ctx.rotate(-0.03);
  ctx.fillStyle = "#ffe48a";
  ctx.fillRect(-w * 0.075, -h * 0.13, w * 0.15, h * 0.26);
  ctx.fillStyle = "#c2341f";
  ctx.font = `900 ${h * 0.026}px "Nunito Variable", Nunito, system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("Set up a real desk", 0, -h * 0.06);
  ctx.fillStyle = "#2fbf86";
  ctx.font = `900 ${h * 0.09}px "Nunito Variable", Nunito, system-ui, sans-serif`;
  ctx.fillText("✓", 0, h * 0.05);
  ctx.restore();
  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(24,26,36,0.88)";
  round(w * 0.15, h * 0.88, w * 0.7, h * 0.08, h * 0.025);
  ctx.fillStyle = "#6a8cff";
  round(w * 0.16, h * 0.895, h * 0.05, h * 0.05, h * 0.012);
  ctx.fillStyle = "#e8875c";
  round(w * 0.16 + h * 0.07, h * 0.895, h * 0.05, h * 0.05, h * 0.012);
}
