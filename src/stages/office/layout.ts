/**
 * Where everything stands in the office, in room units (10 cm). Axes: u runs
 * along the right-hand back wall (the windows), v along the left-hand back
 * wall (the brick), z is up; the back corner is u = 0, v = 0 (see
 * src/scene3d/core.ts). The camera looks in from +u +v.
 *
 * Everything hung on a wall has a reserved spot in `WALL` below, planned so
 * that no two items share wall space and no furniture, duct or person stands
 * between the camera and an item at any progress level (checked by
 * wallPlan.test.ts with the camera's real angles and sway).
 */

export const ROOM = { u: 92, v: 80, wall: 28 };

/** The camera's angles, shared with the scene options and the wall test. */
export const CAMERA = { elevation: 34, azimuth: 45, sway: 1 };

/** The glass meeting room in the back corner. */
export const MEETING = { u0: 0, u1: 22, v0: 0, v1: 20, h: 21 };

/** The founder's desk against the back wall, with the logo above it. */
export const FOUNDER_DESK = { u: 36, width: 20, depth: 7.5, h: 7.6, monitorV: 2.2, monitorTop: 15.5 };
export const FOUNDER_CHAIR = { u: 35.4, v: 12.2 };

/**
 * The silver ducts along the top of both walls (the loft look): kept high and
 * close to the wall so they never pass in front of anything hung below.
 */
export const DUCT = { z: 26.7, r: 1.05, off: 1.45 };

/** A flat thing hung on a wall: its spot along the wall (a0..a1) and its height (z0..z1). */
export interface WallSpot {
  /** "L" is the window wall (v = 0, along u); "R" the brick wall (u = 0, along v). */
  wall: "L" | "R";
  a0: number;
  a1: number;
  z0: number;
  z1: number;
  /** How far it stands out of the wall. */
  depth: number;
}

const L = (a0: number, a1: number, z0: number, z1: number, depth: number): WallSpot => ({ wall: "L", a0, a1, z0, z1, depth });
const R = (a0: number, a1: number, z0: number, z1: number, depth: number): WallSpot => ({ wall: "R", a0, a1, z0, z1, depth });

/**
 * Every wall item's reserved spot, frames included. Each is shown only once
 * bought (see `wallItems` in wallPlan.ts), but its spot is always kept free.
 */
export const WALL = {
  /** The company sign over the founder's desk ("A real logo on the wall"). */
  logo: L(24.5, 47, 15.2, 23.2, 0.6),
  /** Before the logo: a sheet of printer paper with the working name. */
  paperSign: L(31.5, 40, 15.8, 21.6, 0.1),
  /** The framed certificate of incorporation, landscape. */
  certificate: L(48.8, 57.8, 14.2, 21.1, 0.35),
  /** The big factory windows with their sill (a feature of the wall, not an item). */
  windows: L(59.7, 90.8, 9, 23.3, 1.4),
  /** Mesh Wi-Fi pucks: over the meeting room, beside the rack, between neon and whiteboard. */
  puckMeeting: L(9.75, 12.25, 20.75, 23.25, 0.7),
  puckRack: R(21.6, 24.1, 20.8, 23.3, 0.7),
  puckBoard: R(56, 58.5, 17.6, 20.1, 0.7),
  /** The meeting room's TV, high enough to be seen over the glass. */
  meetingTv: R(1, 9.6, 14.2, 19.6, 0.5),
  /** The DISRUPT neon, over the GPU cluster's corner. */
  neon: R(37, 54, 15.4, 23.2, 0.5),
  /** The whiteboard, frame included. */
  whiteboard: R(59.2, 78.2, 5.2, 16.6, 1.4),
} as const;

export type WallItemId = keyof typeof WALL;

/** The big windows on the back wall (glass only, inside the frame), and the coffee bar under them. */
export const WINDOWS = { u0: 60.5, u1: 90, z0: 10, z1: 23 };
export const COFFEE = { u0: 66, u1: 90, v0: 0, v1: 6, h: 9.2 };

/** Along the left wall: the server rack and the GPU cluster. */
export const SERVERS = { v0: 25, v1: 33, depth: 7.5, h: 20 };
export const GPUS = { v0: 37, v1: 55, depth: 7, h: 13 };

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

/** The water cooler, until the coffee bar replaces it. */
export const COOLER = { u: 86, v: 3.4 };

/** The plants: one by the windows at the start, more once the office grows. */
export const PLANTS: readonly (readonly [number, number])[] = [
  [24.5, 4],
  [24, 46],
  [24.5, 76],
];
