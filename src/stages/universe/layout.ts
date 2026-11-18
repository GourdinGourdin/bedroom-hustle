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
export function polar(r: number, deg: number, z = 0): P3 {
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

// ------------------------------------------------------------------ upgrades

/**
 * Where each infrastructure item and wonder is built, and how big. Each is
 * placed where the camera already looks when it usually becomes
 * affordable, and sized as a share of the view's radius so it stays the
 * same size on screen as the camera pulls back. Shares are radii.
 */
export const UPGRADE_SHARE = {
  /** The orbital HQ's wheel. */
  hq: 0.09,
  /** The launch loop's length. */
  loop: 0.3,
  /** The logo asteroid. */
  logo: 0.07,
  /** The Mars elevator's tether length. */
  elevator: 0.2,
  /** Jupiter's ring, outer edge, as a multiple of Jupiter's drawn radius. */
  ring: 2.5,
  /** The starlight bottle's height. */
  bottle: 0.11,
  /** The Dyson swarm's outer shell, as a multiple of the Sun's drawn radius. */
  swarm: 3.8,
  /** The wormhole's mouth. */
  wormhole: 0.08,
  /** Half the simulation cube's side. */
  sim: 0.1,
} as const;

/** The view radius each item is designed for: the frame on screen when it usually becomes affordable. */
export const UPGRADE_DESIGN_R: Record<string, number> = {
  "orbital-hq": 104,
  launchpad: 104,
  "moon-logo": 128,
  "space-elevator": 128,
  ring: 159,
  star: 233,
  dyson: 233,
  wormhole: 271,
  simulation: 271,
};

const deg = (d: number) => (d * Math.PI) / 180;
/** The launch loop leaves Earth straight out from the Sun. */
export const LOOP_HEADING = deg(52);
/** The orbital HQ, parked on Earth's orbit behind it, near where L5 would be. */
export const HQ_SPOT: P3 = polar(56, -12, -3);
export const LOGO_ROCK: P3 = polar(88, 292, -2);
export const WORMHOLE: P3 = polar(192, -33, -4);
export const SIMULATION: P3 = polar(138, 14, 0);

/**
 * How big an item is drawn for view radius `viewR`: in step with the view
 * (a share of its radius), but the inner system's pieces stop growing at
 * some point so they never crowd the Sun, Earth and each other once the
 * camera has pulled back to the stars.
 */
export function upgradeViewR(id: string, viewR: number): number {
  const design = UPGRADE_DESIGN_R[id] ?? viewR;
  return Math.min(viewR, design * (UPGRADE_GROWTH[id] ?? Infinity));
}

/** How many times its designed size an inner-system item may grow to. */
const UPGRADE_GROWTH: Record<string, number> = {
  "orbital-hq": 1.7,
  launchpad: 1.7,
  "moon-logo": 1.6,
  "space-elevator": 1.6,
};

/** The circle (with a height) an item takes up when drawn for view radius `viewR`. */
export function upgradeRegion(id: string, viewR: number): Frame | null {
  const R = upgradeViewR(id, viewR);
  // Height above or below the plane shows on screen much like distance across it.
  const at = (p: P3, r: number): Frame => ({ u: p[0], v: p[1], r: r + Math.abs(p[2]) * 0.8, z: 0 });
  switch (id) {
    case "orbital-hq":
      return at(HQ_SPOT, R * UPGRADE_SHARE.hq + 2);
    case "launchpad": {
      const half = (R * UPGRADE_SHARE.loop) / 2;
      return at([EARTH[0] + Math.cos(LOOP_HEADING) * half, EARTH[1] + Math.sin(LOOP_HEADING) * half, 0], half + 3);
    }
    case "moon-logo":
      return at(LOGO_ROCK, R * UPGRADE_SHARE.logo + 2);
    case "space-elevator":
      return { u: MARS[0], v: MARS[1], r: R * (UPGRADE_SHARE.elevator * 0.8 + 0.05), z: 0 };
    case "ring":
      return at(JUPITER, R * 0.04 * UPGRADE_SHARE.ring + 2);
    case "star":
      // The bottle hangs from Proxima towards the plane: within its footprint seen from above.
      return { u: PROXIMA[0], v: PROXIMA[1], r: R * 0.07 + 6, z: 0 };
    case "dyson":
      return at(SUN, R * 0.032 * UPGRADE_SHARE.swarm + 2);
    case "wormhole":
      return at(WORMHOLE, R * UPGRADE_SHARE.wormhole * 1.6 + 2);
    case "simulation":
      return { u: SIMULATION[0], v: SIMULATION[1], r: R * (UPGRADE_SHARE.sim * 1.5 + 0.16 * 0.8), z: 0 };
    default:
      return null;
  }
}

/**
 * The camera's frame with `founded` colonies and the items in `owned`: the
 * colonies' frame, widened to hold anything bought before its usual time.
 */
export function frameWith(founded: number, owned: readonly string[]): Frame {
  let f = frameFor(founded);
  for (const id of owned) {
    const region = upgradeRegion(id, UPGRADE_DESIGN_R[id] ?? f.r);
    if (region) f = enclose(f, region);
  }
  return f;
}

/**
 * How much bigger than life a body is drawn when the view frames radius
 * `viewR`: bodies keep at least `share` of the view's radius, so a colony
 * stays visible however far the camera pulls back.
 */
export function displayScale(natural: number, share: number, viewR: number): number {
  return Math.max(1, (share * viewR) / natural);
}
