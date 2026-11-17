import { useEffect, useRef } from "react";
import { pocketColor, WHEEL_ORDER } from "./roulette";

/** The wheel's size in wheel units (poses are measured in these); drawn at any size on screen. */
export const WHEEL_SIZE = 96;
const C = WHEEL_SIZE / 2;
const TAU = Math.PI * 2;
const POCKET = TAU / WHEEL_ORDER.length;

/** How long a spin takes, in milliseconds. */
export const SPIN_MS = 3600;

const POCKET_FILL: Record<string, string> = { red: "#d63a4f", black: "#1b1e27", green: "#1f9e6a" };

/** Where the wheel and ball are. Angles in radians, clockwise from the top. */
export interface WheelPose {
  wheel: number;
  ball: number;
  /** Ball distance from the centre, in art pixels. */
  ballRadius: number;
  /** A pocket index to light up (the result), or -1. */
  lit: number;
  /** Blink phase for the lit pocket. */
  blink: boolean;
}

/** The angle (in the wheel's own frame) of the centre of the pocket holding `number`. */
export function pocketAngle(number: number): number {
  return (WHEEL_ORDER.indexOf(number) + 0.5) * POCKET;
}

/** Canvas angle for an angle measured clockwise from the top. */
function ca(a: number): number {
  return a - Math.PI / 2;
}

function ring(ctx: CanvasRenderingContext2D, r0: number, r1: number, fill: string | CanvasGradient) {
  ctx.beginPath();
  ctx.arc(C, C, r1, 0, TAU);
  ctx.arc(C, C, r0, 0, TAU, true);
  ctx.fillStyle = fill;
  ctx.fill();
}

/** Draws the wheel in wheel units; the context is already scaled to the canvas. */
function draw(ctx: CanvasRenderingContext2D, pose: WheelPose): void {
  ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

  // The wooden bowl, lit from the top left.
  const wood = ctx.createLinearGradient(8, 6, 88, 90);
  wood.addColorStop(0, "#c98d55");
  wood.addColorStop(0.5, "#8a5530");
  wood.addColorStop(1, "#4e2c16");
  ring(ctx, 42, 47.6, wood);
  ring(ctx, 47.2, 47.6, "rgba(0,0,0,0.35)");
  // The ball track: dark polished wood with a sheen.
  const track = ctx.createRadialGradient(C - 10, C - 12, 20, C, C, 42);
  track.addColorStop(0, "#5b3a26");
  track.addColorStop(1, "#24160e");
  ring(ctx, 37.4, 42, track);
  ctx.beginPath();
  ctx.arc(C, C, 40, ca(-1.3), ca(-0.1));
  ctx.strokeStyle = "rgba(255,230,200,0.18)";
  ctx.lineWidth = 1.4;
  ctx.lineCap = "round";
  ctx.stroke();
  ring(ctx, 37.4, 38.2, "#d6a23c");

  // The pockets, turning with the wheel.
  WHEEL_ORDER.forEach((number, i) => {
    const a0 = pose.wheel + i * POCKET;
    const a1 = a0 + POCKET;
    const lit = i === pose.lit && pose.blink;
    ctx.beginPath();
    ctx.arc(C, C, 37.4, ca(a0), ca(a1));
    ctx.arc(C, C, 27, ca(a1), ca(a0), true);
    ctx.closePath();
    ctx.fillStyle = lit ? "#ffd36b" : POCKET_FILL[pocketColor(number)]!;
    ctx.fill();
    // The number, upright towards the rim.
    const mid = a0 + POCKET / 2;
    ctx.save();
    ctx.translate(C + Math.sin(mid) * 34.6, C - Math.cos(mid) * 34.6);
    ctx.rotate(mid);
    ctx.fillStyle = lit ? "#3a2508" : "#ffffff";
    ctx.font = "800 3.6px Nunito Variable, Nunito, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(number), 0, 0.2);
    ctx.restore();
  });
  // Pocket floors sit lower: a shade on the inner band.
  ring(ctx, 27, 32, "rgba(0,0,0,0.28)");
  // Gold frets between the pockets.
  ctx.strokeStyle = "#e8b64a";
  ctx.lineWidth = 0.45;
  ctx.beginPath();
  for (let i = 0; i < WHEEL_ORDER.length; i++) {
    const a = pose.wheel + i * POCKET;
    ctx.moveTo(C + Math.sin(a) * 27, C - Math.cos(a) * 27);
    ctx.lineTo(C + Math.sin(a) * 37.4, C - Math.cos(a) * 37.4);
  }
  ctx.stroke();
  ring(ctx, 25.4, 27.2, "#e8b64a");

  // The cone, with four turning spokes and a gold hub.
  const cone = ctx.createRadialGradient(C - 6, C - 7, 2, C, C, 25.4);
  cone.addColorStop(0, "#d79a5e");
  cone.addColorStop(1, "#6d3f1e");
  ring(ctx, 0, 25.4, cone);
  ctx.lineCap = "round";
  for (let k = 0; k < 4; k++) {
    const a = pose.wheel + (k * TAU) / 4 + POCKET / 2;
    const x = Math.sin(a);
    const y = -Math.cos(a);
    ctx.strokeStyle = "#b8862c";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(C + x * 5, C + y * 5);
    ctx.lineTo(C + x * 19, C + y * 19);
    ctx.stroke();
    ctx.strokeStyle = "#ffd979";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(C + x * 19.5, C + y * 19.5, 1.7, 0, TAU);
    ctx.fillStyle = "#f1c25a";
    ctx.fill();
  }
  const hub = ctx.createRadialGradient(C - 1.6, C - 1.8, 0.5, C, C, 6);
  hub.addColorStop(0, "#fff3c4");
  hub.addColorStop(0.5, "#f0b93f");
  hub.addColorStop(1, "#9a6a1a");
  ring(ctx, 0, 6, hub);

  // The ball: a pearl with a soft shadow.
  const bx = C + Math.sin(pose.ball) * pose.ballRadius;
  const by = C - Math.cos(pose.ball) * pose.ballRadius;
  ctx.beginPath();
  ctx.arc(bx + 0.5, by + 0.7, 1.9, 0, TAU);
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fill();
  const pearl = ctx.createRadialGradient(bx - 0.6, by - 0.7, 0.2, bx, by, 1.9);
  pearl.addColorStop(0, "#ffffff");
  pearl.addColorStop(1, "#c9ced8");
  ctx.beginPath();
  ctx.arc(bx, by, 1.8, 0, TAU);
  ctx.fillStyle = pearl;
  ctx.fill();
}

export interface WheelProps {
  /** The pose to show while not spinning. */
  rest: WheelPose;
  /** While set, the wheel animates from `rest` to land the ball on `spin.number`. */
  spin: WheelSpin | null;
  /** Called with the final pose when the ball has landed. */
  onLanded: (pose: WheelPose) => void;
  reducedMotion: boolean;
  /** Width and height on screen, in CSS pixels. */
  size: number;
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3;
}

/**
 * The pose at time `t` (0 to 1) of a spin from `from` that ends with the
 * ball in the pocket of `number`. The wheel turns clockwise, the ball the
 * other way, and the ball drops from the track into the pockets at the end.
 */
export function spinPose(from: WheelPose, number: number, t: number): WheelPose {
  const wheelEnd = from.wheel + TAU * 1.5 + 0.7;
  const wheel = from.wheel + (wheelEnd - from.wheel) * easeOut(t);
  const ballEnd = wheelEnd + pocketAngle(number);
  const ball = ballEnd + TAU * 3.5 * (1 - easeOut(Math.min(1, t * 1.08)));
  const drop = Math.min(1, Math.max(0, (t - 0.62) / 0.3));
  const bounce = drop > 0 && drop < 1 ? Math.abs(Math.sin(drop * Math.PI * 3)) * (1 - drop) * 3 : 0;
  const ballRadius = 40 - drop * 8.2 + bounce;
  return { wheel, ball, ballRadius, lit: -1, blink: false };
}

export function landedPose(from: WheelPose, number: number): WheelPose {
  return { ...spinPose(from, number, 1), lit: WHEEL_ORDER.indexOf(number), blink: true };
}

/** A spin in progress: the number it lands on and when the ball was thrown. */
export interface WheelSpin {
  id: number;
  number: number;
  /** `performance.now()` when the ball was thrown. */
  startedAt: number;
}

/**
 * Where a spin is at `now`. Time is measured from when the ball was thrown,
 * not from when the animation (re)started, so the spin lands on time however
 * often the view re-renders or the animation restarts.
 */
export function spinFrame(from: WheelPose, spin: WheelSpin, now: number): { pose: WheelPose; landed: boolean } {
  const t = Math.min(1, Math.max(0, (now - spin.startedAt) / SPIN_MS));
  return t < 1 ? { pose: spinPose(from, spin.number, t), landed: false } : { pose: landedPose(from, spin.number), landed: true };
}

/** A 2D context scaled so the wheel's units fill the canvas at the screen's pixel density. */
function prepare(canvas: HTMLCanvasElement | null, size: number): CanvasRenderingContext2D | null {
  const context = canvas?.getContext("2d");
  if (!canvas || !context) return null;
  const px = Math.round(size * Math.min(window.devicePixelRatio || 1, 2));
  if (canvas.width !== px) {
    canvas.width = px;
    canvas.height = px;
  }
  context.setTransform(px / WHEEL_SIZE, 0, 0, px / WHEEL_SIZE, 0, 0);
  return context;
}

/** The roulette wheel, drawn smooth at the screen's resolution. */
export function Wheel({ rest, spin, onLanded, reducedMotion, size }: WheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const restRef = useRef(rest);
  restRef.current = rest;
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const landedRef = useRef(onLanded);
  landedRef.current = onLanded;

  // Draw the resting pose (and blink the lit pocket after a result).
  useEffect(() => {
    if (spin) return;
    const context = prepare(canvasRef.current, size);
    if (!context) return;
    draw(context, rest);
    if (rest.lit < 0 || reducedMotion) return;
    let on = true;
    const timer = setInterval(() => {
      on = !on;
      draw(context, { ...rest, blink: on });
    }, 420);
    return () => clearInterval(timer);
  }, [rest, spin, reducedMotion, size]);

  // Animate a spin. The game re-renders every frame, so this effect keys on
  // the spin's id only: restarting it each render would never let it land.
  const spinRef = useRef(spin);
  spinRef.current = spin;
  const spinId = spin?.id ?? null;
  useEffect(() => {
    const current = spinRef.current;
    if (!current) return;
    const context = prepare(canvasRef.current, sizeRef.current);
    const from = restRef.current;
    if (!context || reducedMotion) {
      landedRef.current(landedPose(from, current.number));
      return;
    }
    let frame = 0;
    let done = false;
    const land = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(frame);
      landedRef.current(landedPose(from, current.number));
    };
    const tick = (now: number) => {
      const { pose, landed } = spinFrame(from, current, now);
      draw(context, pose);
      if (landed) land();
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // A hidden tab stops animation frames; a timer makes sure the spin still ends.
    const fallback = setTimeout(land, Math.max(0, current.startedAt + SPIN_MS + 600 - performance.now()));
    return () => {
      done = true;
      cancelAnimationFrame(frame);
      clearTimeout(fallback);
    };
  }, [spinId, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="casino-wheel"
      style={{ width: size, height: size }}
      role="img"
      aria-label="Roulette wheel"
    />
  );
}
