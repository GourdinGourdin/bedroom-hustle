/**
 * Where everything sits on the star map, and what the camera frames after
 * each colony is founded. Pure numbers, no Three.js: the scene reads them.
 *
 * The map lies on the (u, v) plane with the Sun at the origin and z up, in
 * map units. Distances are not to scale: each step outward is roughly twice
 * the one before, so the camera can pull back step by step. Seen from the
 * fixed camera (from +u +v), the colonies spiral clockwise: Earth at the
 * front, Mars to its left, then the belt, Jupiter, Saturn at the back, and
 * the two nearby stars off to the right.
 */
export type P3 = readonly [number, number, number];

/** A point on the plane at `r` from the Sun, `deg` degrees round from +u towards +v. */
function polar(r: number, deg: number, z = 0): P3 {
  const a = (deg * Math.PI) / 180;
  return [r * Math.cos(a), r * Math.sin(a), z];
}

/** A body that orbits another (a moon, a planet of another star). */
export interface Satellite {
  /** Orbit radius around its parent, in map units, before any zoom scaling. */
  orbit: number;
  /** Seconds per orbit. */
  period: number;
  /** Starting angle in degrees. */
  phase: number;
}

export const SUN: P3 = [0, 0, 0];
export const EARTH: P3 = polar(40, 52);
export const MARS: P3 = polar(62, 112);
export const BELT = { inner: 78, outer: 98 } as const;
/** The rock the belt colony mines. */
export const BELT_ROCK: P3 = polar(88, 158, 1.5);
export const JUPITER: P3 = polar(128, 205);
export const SATURN: P3 = polar(176, 262);
export const PROXIMA: P3 = polar(245, -14, 40);
export const TRAPPIST: P3 = polar(320, -50, -28);
/** Somewhere above the inner system for the star named after the player. */
export const YOUR_STAR: P3 = polar(150, 120, 70);

/** Planets' orbits around the Sun, drawn as faint rings. */
export const ORBITS = [
  { r: 40, gig: "moon" },
  { r: 62, gig: "mars" },
  { r: 128, gig: "europa" },
  { r: 176, gig: "titan" },
] as const;

/** The natural radius of each body, in map units, before zoom scaling. */
export const RADIUS = {
  sun: 6.5,
  earth: 2.2,
  moon: 0.62,
  mars: 1.4,
  rock: 1.1,
  jupiter: 5,
  europa: 0.75,
  saturn: 4.2,
  titan: 0.85,
  dwarf: 3.4,
  exo: 0.9,
} as const;

export const MOON_ORBIT: Satellite = { orbit: 7.5, period: 46, phase: 210 };
export const EUROPA_ORBIT: Satellite = { orbit: 11, period: 38, phase: 40 };
export const TITAN_ORBIT: Satellite = { orbit: 13, period: 52, phase: 120 };
export const PROXIMA_B_ORBIT: Satellite = { orbit: 9, period: 30, phase: 300 };

/** A circle on the plane: what the camera keeps in view, plus a height. */
export interface Frame {
  u: number;
  v: number;
  r: number;
  /** How far above and below the plane the view must reach. */
  z: number;
}

/**
 * The part of the map each colony needs in view once founded, in colony
 * order (Moon, Mars, belt, Europa, Titan, Proxima b, TRAPPIST-1).
 */
const REGIONS: Frame[] = [
  { u: EARTH[0], v: EARTH[1], r: 11, z: 4 },
  { u: MARS[0], v: MARS[1], r: 9, z: 4 },
  { u: 0, v: 0, r: BELT.outer + 6, z: 10 },
  { u: JUPITER[0], v: JUPITER[1], r: 24, z: 14 },
  { u: SATURN[0], v: SATURN[1], r: 26, z: 16 },
  { u: PROXIMA[0], v: PROXIMA[1], r: 46, z: Math.abs(PROXIMA[2]) + 22 },
  { u: TRAPPIST[0], v: TRAPPIST[1], r: 58, z: Math.abs(TRAPPIST[2]) + 26 },
];

/** The smallest circle holding both circles. */
export function enclose(a: Frame, b: Frame): Frame {
  const dx = b.u - a.u;
  const dv = b.v - a.v;
  const d = Math.hypot(dx, dv);
  const z = Math.max(a.z, b.z);
  if (d + b.r <= a.r) return { ...a, z };
  if (d + a.r <= b.r) return { ...b, z };
  const r = (d + a.r + b.r) / 2;
  const k = (r - a.r) / d;
  return { u: a.u + dx * k, v: a.v + dv * k, r, z };
}

/**
 * The camera's frame with `founded` colonies (1 to 7): the circle holding
 * every founded colony's region. With none it frames Earth.
 */
export const FRAMES: readonly Frame[] = REGIONS.reduce<Frame[]>(
  (frames, region, i) => [...frames, i === 0 ? region : enclose(frames[i - 1]!, region)],
  [],
);

export function frameFor(founded: number): Frame {
  return FRAMES[Math.max(0, Math.min(FRAMES.length - 1, founded - 1))]!;
}

/**
 * How much bigger than life a body is drawn when the view frames radius
 * `viewR`: bodies keep at least `share` of the view's radius, so a colony
 * stays visible however far the camera pulls back.
 */
export function displayScale(natural: number, share: number, viewR: number): number {
  return Math.max(1, (share * viewR) / natural);
}
