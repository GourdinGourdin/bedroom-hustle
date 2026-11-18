/**
 * Where everything stands in the bedroom, in room units (10 cm). Axes: u
 * runs along the right-hand wall, v along the left-hand wall, z is up; the
 * back corner is u = 0, v = 0 (see src/scene3d/core.ts).
 */

export const ROOM = { size: 44, wall: 26 };

/** The agent rack against the left wall, in the back corner, facing +u. */
export const RACK = { depth: 4.6, v0: 2, v1: 18, h: 19, cols: 5, rows: 3 };
export const AGENT_CAP = RACK.cols * RACK.rows;

/** Its shade (radius 2.4) stays clear of the rack, whose front is at u = 4.6. */
export const FLOOR_LAMP = { u: 7.3, v: 2.6 };
export const DESK = { u0: 10, u1: 31, v0: 0, v1: 7.5, h: 7.6 };
export const MONITOR = { u: 19.3, v: 1.4, w: 9.4, h: 5.8, lift: 1.8 };
export const MONITOR2 = { u: 27.7, v: 1.6, w: 5.6, h: 3.8, lift: 2.2 };
export const KEYBOARD = { u: 19, v: 4.8 };
export const CHAIR = { u: 19.2, v: 12.2 };
export const CABINET = { u0: 32, u1: 37.4, v0: 0, v1: 5.4, h: 7.6 };
export const RIG = { u0: 38.2, u1: 43.6, v0: 0.6, v1: 5.4, h: 12.5 };
export const GPU = { u0: 33.5, u1: 40.5, v0: 11.5, v1: 16.5 };
export const NIGHTSTAND = { u0: 0, u1: 4.6, v0: 21, v1: 26.5, h: 6.2 };
export const BED = { u0: 0, u1: 20, v0: 28, v1: 42.5, h: 4.6 };
export const WINDOW = { v0: 23, v1: 35, z0: 10, z1: 21 };
export const RUG = { u0: 11, u1: 31, v0: 14.5, v1: 30.5 };
export const PLANT = { u: 41, v: 33 };
export const BOXES = { u0: 27.8, u1: 36.6, v0: 34, v1: 41.5 };
export const PIZZA = { u: 22, v: 34 };
