/**
 * Where everything stands in the office, in room units (10 cm). Axes: u runs
 * along the right-hand back wall (the windows), v along the left-hand back
 * wall (the brick), z is up; the back corner is u = 0, v = 0 (see
 * src/scene3d/core.ts). The camera looks in from +u +v.
 */

export const ROOM = { u: 92, v: 80, wall: 28 };

/** The glass meeting room in the back corner. */
export const MEETING = { u0: 0, u1: 22, v0: 0, v1: 20, h: 21 };

/** The founder's desk against the back wall, with the logo above it. */
export const FOUNDER_DESK = { u: 36, width: 20, depth: 7.5, h: 7.6 };
export const FOUNDER_CHAIR = { u: 35.4, v: 12.2 };
export const LOGO = { u0: 26.5, u1: 46.5, z0: 14.5, z1: 24 };
export const CERTIFICATE = { u: 47.6, z: 18.4, w: 3.4, h: 4.4 };

/** The big windows on the back wall, and the coffee bar under them. */
export const WINDOWS = { u0: 52, u1: 90, z0: 10, z1: 25 };
export const COFFEE = { u0: 66, u1: 90, v0: 0, v1: 6, h: 9.2 };

/** Along the left wall: the server rack, the GPU cluster, the neon sign. */
export const SERVERS = { v0: 25, v1: 33, depth: 7.5, h: 20 };
export const GPUS = { v0: 37, v1: 55, depth: 7, h: 13 };
export const NEON = { v0: 57, v1: 77, z: 24, h: 5.5 };
export const WHITEBOARD = { v0: 58, v1: 76, z0: 6.5, z1: 16.5 };

/**
 * The team pods: two desks back to back, two seats a side, one pod per
 * contract. Pod `i` stands at `PODS[i]` (its centre). The last spot holds the
 * ping-pong table.
 */
export const POD = { deskWidth: 15, deskDepth: 5.6, deskH: 7.4, seatDu: 3.8, chairV: 10.2, seats: 4 };
export const PODS: readonly (readonly [number, number])[] = [
  [37, 34],
  [60, 34],
  [83, 34],
  [37, 65],
  [60, 65],
  [83, 65],
];
export const PING_PONG = { u: 83, v: 65 };

/** Where the investor waits while an offer is up: by the founder's desk. */
export const INVESTOR = { u: 51.5, v: 13 };

/** The plants: one by the windows at the start, more once the office grows. */
export const PLANTS: readonly (readonly [number, number])[] = [
  [24.5, 4],
  [24, 46],
  [24.5, 76],
];
