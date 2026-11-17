/**
 * Where everything stands in the lab, in room units (10 cm). Axes: u runs
 * along the right-hand back wall, v along the left-hand back wall, z is up;
 * the back corner is u = 0, v = 0 and the camera looks from +u +v.
 */

export const LAB = { u: 74, v: 62, wall: 28 };

/** The glass office in the back corner: walls along u = U and v = V, the door in the front wall. */
export const OFFICE = { u: 17, v: 18, doorU0: 1.2, doorU1: 6.4, doorH: 19 };

/** The OmniMind sign on the right-hand back wall. */
export const SIGN = { u0: 20, w: 27, z0: 14.5, h: 9 };

/** GPU racks against the right-hand back wall, filled from the bottom. */
export const RACKS = { u0: 50.5, n: 3, w: 7.4, gap: 0.4, depth: 5, h: 19.5, cols: 2, rows: 10 };
export const GPU_CAP = RACKS.n * RACKS.cols * RACKS.rows;

/** The wall screen with the GPU queue, on arms above the racks' front edge. */
export const QUEUE = { u0: 52.5, w: 18, v: 5.6, z0: 21, h: 5.8 };

/** The windows on the left-hand wall. */
export const WINDOWS = { v0: 21, v1: 60, z0: 5, z1: 23, panes: 6 };

/**
 * The seats the character climbs through, in promotion order: a hot desk by
 * the printer, a desk in the pod, a window seat, the corner, the glass office.
 * Each is a desk with its back edge centred on (u, v), turned by `yaw`
 * (0: the sitter faces -v; π/2: faces -u), `w` wide and `d` deep.
 */
export interface Seat {
  u: number;
  v: number;
  yaw: number;
  w: number;
  d: number;
  /** Where his whiteboard stands at this seat: a rolling board (u, v, yaw) or one on the wall. */
  board: { u: number; v: number; yaw: number; wall?: boolean };
}

export const SEATS: readonly Seat[] = [
  { u: 61, v: 48, yaw: 0, w: 10, d: 5.5, board: { u: 50, v: 51, yaw: 0 } },
  { u: 37, v: 32, yaw: 0, w: 10, d: 7, board: { u: 54, v: 39, yaw: Math.PI / 2 } },
  { u: 0, v: 31, yaw: Math.PI / 2, w: 12, d: 7.5, board: { u: 21, v: 30, yaw: Math.PI / 2 } },
  { u: 0, v: 51, yaw: Math.PI / 2, w: 15, d: 8, board: { u: 21, v: 51, yaw: Math.PI / 2 } },
  { u: 8, v: 0, yaw: 0, w: 12, d: 6.5, board: { u: 0, v: 11.5, yaw: Math.PI / 2, wall: true } },
];

/** The other desks of the pod (the far row faces the camera), around the pod seat. */
export const POD = [
  { u: 27, v: 32, yaw: 0 },
  { u: 47, v: 32, yaw: 0 },
  { u: 27, v: 32, yaw: Math.PI },
  { u: 37, v: 32, yaw: Math.PI },
  { u: 47, v: 32, yaw: Math.PI },
] as const;
export const POD_DESK = { w: 10, d: 7 };

/** Distance from a desk's back edge to the middle of its chair. */
export const CHAIR_BACK = 4.7;

export const PRINTER = { u0: 67.5, v0: 46, w: 5, d: 5, h: 9 };
export const COOLER = { u: 70, v: 31 };
export const CHATTERS = { u: 66, v: 34 };
