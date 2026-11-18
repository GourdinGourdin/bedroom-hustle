/**
 * Where everything stands in the lab, in room units (10 cm). Axes: u runs
 * along the right-hand back wall, v along the left-hand back wall, z is up;
 * the back corner is u = 0, v = 0 and the camera looks from +u +v.
 */

export const LAB = { u: 74, v: 62, wall: 28 };

/** The glass office in the back corner: walls along u = U and v = V, the door in the front wall. */
export const OFFICE = { u: 17, v: 18, doorU0: 1.2, doorU1: 6.4, doorH: 19 };

/**
 * The right-hand back wall (v = 0) is planned in reserved spots, so a later
 * purchase never lands on an earlier one. From the back corner along u:
 *
 *   u 2–10      in the glass office, his whiteboard once he has the office: high
 *               on the back wall, above his monitors and above the line where
 *               the office's top rail crosses the wall on screen
 *   u 19.5–45   the OmniMind sign (SIGN), the brand stripe under it, and under
 *               that one frame per promotion (CERTS), in promotion order
 *   u 50.5–74   the GPU racks; on their top edge the compute sign, replaced
 *               by the GPU queue screen on its arms (QUEUE)
 *
 * The left-hand back wall has the windows (WINDOWS) and the office's door
 * sign (DOOR_SIGN). Nothing else is mounted. Every spot was checked from the
 * game's camera: no desk, rack, plant or person stands between it and the
 * camera, and no two spots overlap on screen (a thing in front of the wall at
 * depth v shows v units further left, so the queue screen starts that much
 * after the sign ends).
 */

/** The OmniMind sign on the right-hand back wall. */
export const SIGN = { u0: 19.5, w: 25.5, z0: 14.5, h: 9 };

/** The brand stripe under the sign: lime, then indigo. */
export const STRIPE = { z: 11.6 };

/** One framed certificate per promotion, left to right in promotion order, under the stripe. */
export const CERTS = { u0: 19.5, w: 5.9, gap: (25.5 - 4 * 5.9) / 3, z0: 5, h: 5.4 };

/** GPU racks against the right-hand back wall, filled from the bottom. */
export const RACKS = { u0: 50.5, n: 3, w: 7.4, gap: 0.4, depth: 5, h: 19.5, cols: 2, rows: 10 };
export const GPU_CAP = RACKS.n * RACKS.cols * RACKS.rows;

/** The wall screen with the GPU queue, on arms above the racks' front edge; it starts past the sign's end plus its own depth. */
export const QUEUE = { u0: 53.5, w: 19.5, v: 5.6, z0: 21, h: 6.2 };

/** The compute sign on the racks' top edge, until the queue screen takes its place. */
export const COMPUTE_SIGN = { w: 16, h: 3.6 };

/** The name sign above the office door, on the office's front wall; it stops short of where his head shows through the glass. */
export const DOOR_SIGN = { u0: 0.4, w: 9.2, z0: 19.9, h: 2.8 };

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
  { u: 8, v: 0, yaw: 0, w: 12, d: 6.5, board: { u: 6, v: 0, yaw: 0, wall: true } },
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
