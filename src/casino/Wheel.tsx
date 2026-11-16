import { useEffect, useRef } from "react";
import { PALETTE } from "../art";
import type { PaletteKey } from "../art";
import { pocketColor, WHEEL_ORDER } from "./roulette";

/** The wheel's size in art pixels; shown scaled up by a whole number. */
export const WHEEL_SIZE = 96;
const C = WHEEL_SIZE / 2;
const TAU = Math.PI * 2;
const POCKET = TAU / WHEEL_ORDER.length;

/** How long a spin takes, in milliseconds. */
export const SPIN_MS = 3600;

function rgb(key: PaletteKey): [number, number, number] {
  const hex = PALETTE[key];
  return [Number.parseInt(hex.slice(1, 3), 16), Number.parseInt(hex.slice(3, 5), 16), Number.parseInt(hex.slice(5, 7), 16)];
}

const COLORS = {
  ink0: rgb("ink0"),
  ink1: rgb("ink1"),
  ink3: rgb("ink3"),
  ink4: rgb("ink4"),
  ink5: rgb("ink5"),
  red1: rgb("red1"),
  red2: rgb("red2"),
  red3: rgb("red3"),
  green1: rgb("green1"),
  green2: rgb("green2"),
  green3: rgb("green3"),
  gold1: rgb("gold1"),
  gold2: rgb("gold2"),
  gold3: rgb("gold3"),
  gold4: rgb("gold4"),
  wood0: rgb("wood0"),
  wood1: rgb("wood1"),
  wood2: rgb("wood2"),
  wood3: rgb("wood3"),
  paper2: rgb("paper2"),
  paper0: rgb("paper0"),
};
type ColorName = keyof typeof COLORS;

/** Per pixel: distance from the centre and angle (clockwise from the top). */
const GEOMETRY = (() => {
  const radius = new Float32Array(WHEEL_SIZE * WHEEL_SIZE);
  const angle = new Float32Array(WHEEL_SIZE * WHEEL_SIZE);
  for (let y = 0; y < WHEEL_SIZE; y++) {
    for (let x = 0; x < WHEEL_SIZE; x++) {
      const dx = x + 0.5 - C;
      const dy = y + 0.5 - C;
      radius[y * WHEEL_SIZE + x] = Math.hypot(dx, dy);
      angle[y * WHEEL_SIZE + x] = (Math.atan2(dx, -dy) + TAU) % TAU;
    }
  }
  return { radius, angle };
})();

const POCKET_COLORS: Record<string, [ColorName, ColorName, ColorName]> = {
  red: ["red1", "red2", "red3"],
  black: ["ink1", "ink3", "ink5"],
  green: ["green1", "green2", "green3"],
};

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

/** Light comes from the top left: a pixel facing it is a shade lighter. */
function lit(angle: number): number {
  return Math.cos(angle + Math.PI / 4);
}

function draw(image: ImageData, pose: WheelPose): void {
  const data = image.data;
  const { radius, angle } = GEOMETRY;
  for (let i = 0; i < radius.length; i++) {
    const r = radius[i]!;
    const a = angle[i]!;
    let color: ColorName | null = null;
    if (r > 47.5) color = null;
    else if (r > 46.3) color = "ink0";
    else if (r > 43) {
      // The wooden bowl rim, lit from the top left.
      const l = lit(a);
      color = r > 45.2 ? (l > 0.3 ? "wood3" : l < -0.5 ? "wood1" : "wood2") : l > 0.6 ? "wood2" : "wood1";
    } else if (r > 42) color = "wood0";
    else if (r > 37.4) {
      // The ball track: dark polished wood with a sheen.
      const l = lit(a);
      color = r > 41 ? "wood0" : l > 0.75 ? "wood1" : "ink1";
      if (r < 38.4) color = "gold1";
    } else if (r > 27) {
      // The pockets, turning with the wheel.
      const local = (a - pose.wheel + TAU * 8) % TAU;
      const index = Math.floor(local / POCKET);
      const within = local / POCKET - index;
      const number = WHEEL_ORDER[index]!;
      const ramp = POCKET_COLORS[pocketColor(number)]!;
      if (within < 0.12 && r > 29) color = "gold2";
      else if (r > 35.6) color = index === pose.lit && pose.blink ? "gold4" : ramp[2];
      else if (r < 28.4) color = "ink0";
      else color = index === pose.lit && pose.blink ? "gold3" : ramp[1];
      if (r > 29 && r < 33 && within > 0.4 && within < 0.6 && index !== pose.lit) color = ramp[0];
    } else if (r > 25.6) color = "gold2";
    else if (r > 7) {
      // The cone, with four turning spokes.
      const local = (a - pose.wheel + TAU * 8) % (TAU / 4);
      const l = lit(a);
      if (local < 0.07 || local > TAU / 4 - 0.07) color = r > 9 ? "gold3" : "gold2";
      else color = r > 22 ? (l > 0.2 ? "wood3" : "wood2") : l > 0.4 ? "wood2" : l < -0.4 ? "wood0" : "wood1";
    } else if (r > 5.6) color = "gold1";
    else color = r < 2.6 ? "gold4" : "gold3";

    const o = i * 4;
    if (color === null) {
      data[o + 3] = 0;
    } else {
      const [cr, cg, cb] = COLORS[color];
      data[o] = cr;
      data[o + 1] = cg;
      data[o + 2] = cb;
      data[o + 3] = 255;
    }
  }

  // The ball: a 3x3 pearl with a shine and a shadow.
  const bx = Math.round(C + Math.sin(pose.ball) * pose.ballRadius);
  const by = Math.round(C - Math.cos(pose.ball) * pose.ballRadius);
  const put = (x: number, y: number, name: ColorName) => {
    if (x < 0 || y < 0 || x >= WHEEL_SIZE || y >= WHEEL_SIZE) return;
    const o = (y * WHEEL_SIZE + x) * 4;
    const [cr, cg, cb] = COLORS[name];
    data[o] = cr;
    data[o + 1] = cg;
    data[o + 2] = cb;
    data[o + 3] = 255;
  };
  put(bx + 1, by + 2, "ink0");
  put(bx + 2, by + 1, "ink0");
  put(bx + 2, by + 2, "ink0");
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx * dy === 0 || dx + dy === 0) put(bx + dx, by + dy, "paper2");
  put(bx + 1, by + 1, "paper0");
  put(bx - 1, by - 1, "paper2");
}

export interface WheelProps {
  /** The pose to show while not spinning. */
  rest: WheelPose;
  /** While set, the wheel animates from `rest` to land the ball on `spin.number`. */
  spin: WheelSpin | null;
  /** Called with the final pose when the ball has landed. */
  onLanded: (pose: WheelPose) => void;
  reducedMotion: boolean;
  /** Screen pixels per art pixel. */
  scale: number;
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

/** The roulette wheel, drawn pixel by pixel at low resolution and scaled up crisp. */
export function Wheel({ rest, spin, onLanded, reducedMotion, scale }: WheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const restRef = useRef(rest);
  restRef.current = rest;
  const landedRef = useRef(onLanded);
  landedRef.current = onLanded;

  // Draw the resting pose (and blink the lit pocket after a result).
  useEffect(() => {
    if (spin) return;
    const context = canvasRef.current?.getContext("2d");
    if (!context) return;
    const image = context.createImageData(WHEEL_SIZE, WHEEL_SIZE);
    draw(image, rest);
    context.putImageData(image, 0, 0);
    if (rest.lit < 0 || reducedMotion) return;
    let on = true;
    const timer = setInterval(() => {
      on = !on;
      draw(image, { ...rest, blink: on });
      context.putImageData(image, 0, 0);
    }, 420);
    return () => clearInterval(timer);
  }, [rest, spin, reducedMotion]);

  // Animate a spin. The game re-renders every frame, so this effect keys on
  // the spin's id only: restarting it each render would never let it land.
  const spinRef = useRef(spin);
  spinRef.current = spin;
  const spinId = spin?.id ?? null;
  useEffect(() => {
    const current = spinRef.current;
    if (!current) return;
    const context = canvasRef.current?.getContext("2d");
    const from = restRef.current;
    if (!context || reducedMotion) {
      landedRef.current(landedPose(from, current.number));
      return;
    }
    const image = context.createImageData(WHEEL_SIZE, WHEEL_SIZE);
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
      draw(image, pose);
      context.putImageData(image, 0, 0);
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
      width={WHEEL_SIZE}
      height={WHEEL_SIZE}
      style={{ width: WHEEL_SIZE * scale, height: WHEEL_SIZE * scale }}
      role="img"
      aria-label="Roulette wheel"
    />
  );
}
