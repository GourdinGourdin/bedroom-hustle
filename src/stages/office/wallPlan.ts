/**
 * The wall plan's check: which wall items show for a set of purchases, the
 * rough solid shape of everything that stands in the room, and the camera's
 * view of both. wallPlan.test.ts uses it to prove that nothing ever stands
 * between the camera and a wall item, and that no two wall items overlap.
 * The shapes follow office3d.ts; keep them in step when furniture moves.
 */
import {
  CAMERA, COFFEE, COOLER, DUCT, FOUNDER_CHAIR, FOUNDER_DESK, GPUS, INVESTOR, MEETING, PING_PONG, PLANTS, POD, PODS, ROOM, SERVERS, WALL,
} from "./layout";
import type { WallItemId, WallSpot } from "./layout";

type P3 = readonly [number, number, number];
type P2 = readonly [number, number];

/** What changes the room: the purchases owned, and whether the investor is in. */
export interface RoomState {
  owned: ReadonlySet<string>;
  investor: boolean;
}

/** The wall items hung for a set of purchases. */
export function wallItems(owned: ReadonlySet<string>): WallItemId[] {
  const items: WallItemId[] = ["windows", "whiteboard", owned.has("seed") ? "logo" : "paperSign"];
  if (owned.has("friends-family")) items.push("certificate");
  if (owned.has("wifi")) items.push("puckMeeting", "puckRack", "puckBoard");
  if (owned.has("meeting-room")) items.push("meetingTv");
  if (owned.has("series-b")) items.push("neon");
  return items;
}

/** Wall items that furniture may stand in front of (the windows behind the coffee bar). */
export const MAY_BE_COVERED: ReadonlySet<WallItemId> = new Set(["windows"]);

/** A solid in the room, as points whose outline from the camera covers it. */
export interface Solid {
  name: string;
  points: P3[];
}

function box(name: string, u0: number, v0: number, z0: number, u1: number, v1: number, z1: number): Solid {
  const points: P3[] = [];
  for (const u of [u0, u1]) for (const v of [v0, v1]) for (const z of [z0, z1]) points.push([u, v, z]);
  return { name, points };
}

/** A round duct along u (at v = c) or along v (at u = c), from a0 to a1. */
function duct(name: string, along: "u" | "v", c: number, a0: number, a1: number, z: number, r: number): Solid {
  const points: P3[] = [];
  for (let k = 0; k < 24; k++) {
    const th = (k / 24) * Math.PI * 2;
    const off = c + r * Math.cos(th);
    const zz = z + r * Math.sin(th);
    for (const a of [a0, a1]) points.push(along === "u" ? [a, off, zz] : [off, a, zz]);
  }
  return { name, points };
}

/** Everything standing in the room for a state, each as a rough solid. */
export function solids({ owned, investor }: RoomState): Solid[] {
  const s: Solid[] = [];
  const ring = DUCT.r + 0.12;
  s.push(duct("duct along the windows", "u", DUCT.off, -1.2, ROOM.u, DUCT.z, ring));
  s.push(duct("duct along the brick", "v", DUCT.off, -1.2, ROOM.v, DUCT.z, ring));
  // The founder's corner.
  const fu = FOUNDER_DESK.u;
  s.push(box("founder desk", fu - FOUNDER_DESK.width / 2, 0, 0, fu + FOUNDER_DESK.width / 2, FOUNDER_DESK.depth, FOUNDER_DESK.h));
  s.push(box("founder monitor", fu - 4.8, FOUNDER_DESK.monitorV - 0.5, FOUNDER_DESK.h, fu + 4.8, FOUNDER_DESK.monitorV + 2.2, FOUNDER_DESK.monitorTop));
  s.push(box("laptop", fu + 5.5, 2, FOUNDER_DESK.h, fu + 9.3, 4.9, FOUNDER_DESK.h + 2.8));
  s.push(box("founder and chair", FOUNDER_CHAIR.u - 3.5, FOUNDER_CHAIR.v - 6.5, 0, FOUNDER_CHAIR.u + 3.5, FOUNDER_CHAIR.v + 3.5, 14));
  s.push(box("plant by the desk", PLANTS[0]![0] - 2.6, PLANTS[0]![1] - 2.6, 0, PLANTS[0]![0] + 2.6, PLANTS[0]![1] + 2.6, 15.5));
  if (!owned.has("wifi")) s.push(box("old router", fu + 5.8, 0.8, 0, fu + 9.2, 3.2, 3.4));
  // Under the windows.
  if (owned.has("coffee-bar")) {
    s.push(box("coffee bar", COFFEE.u0 - 0.4, COFFEE.v0, 0, COFFEE.u1 + 0.4, COFFEE.v1 + 0.5, COFFEE.h));
    s.push(box("espresso machine", COFFEE.u0 + 2.8, COFFEE.v0 + 0.5, COFFEE.h, COFFEE.u0 + 9.2, COFFEE.v0 + 6.4, COFFEE.h + 5.6));
    s.push(box("bar top things", COFFEE.u0 + 10.8, COFFEE.v0 + 0.8, COFFEE.h, COFFEE.u0 + 21.6, COFFEE.v0 + 3.4, COFFEE.h + 5.4));
    s.push(box("stools", COFFEE.u0 + 6.5, COFFEE.v1 + 1.5, 0, COFFEE.u0 + 16.5, COFFEE.v1 + 4.5, 7.1));
  } else {
    s.push(box("water cooler", COOLER.u - 4.5, COOLER.v - 1.7, 0, COOLER.u + 1.7, COOLER.v + 1.7, 12.4));
  }
  // Along the brick wall.
  if (owned.has("servers")) s.push(box("server rack", 0, SERVERS.v0, 0, SERVERS.depth + 0.6, SERVERS.v1, SERVERS.h));
  if (owned.has("gpu-cluster")) {
    s.push(box("GPU cluster", 0, GPUS.v0, 0, GPUS.depth + 0.4, GPUS.v1, GPUS.h));
    s.push(box("desk fan", GPUS.depth + 4.5, GPUS.v1 - 4.6, 0, GPUS.depth + 7.5, GPUS.v1 - 1.4, 7.8));
  }
  // The back corner.
  if (owned.has("meeting-room")) {
    const { u1, v1, h } = MEETING;
    s.push(box("meeting room front beam", 0, v1 - 0.3, h - 0.3, u1, v1 + 0.3, h + 0.3));
    s.push(box("meeting room side beam", u1 - 0.3, 0, h - 0.3, u1 + 0.3, v1, h + 0.3));
    s.push(box("meeting room door post", u1 - 6.3, v1 - 0.3, 0, u1 - 5.7, v1 + 0.3, h));
    s.push(box("meeting room corner post", u1 - 0.3, v1 - 0.3, 0, u1 + 0.3, v1 + 0.3, h));
    s.push(box("meeting room side post", u1 - 0.3, v1 / 2, 0, u1 + 0.3, v1 / 2 + 0.6, h));
    s.push(box("meeting room front frosting", 0, v1 - 0.2, 8, u1 - 6.3, v1 + 0.2, 9.2));
    s.push(box("meeting room side frosting", u1 - 0.2, 0, 8, u1 + 0.2, v1, 9.2));
    s.push(box("booked sign", u1 - 5.2, v1, 13.6, u1 - 1.2, v1 + 0.4, 15));
    s.push(box("meeting table", 4, 5, 0, 15, 13, 6.9));
    s.push(box("meeting people", 3.5, 12.5, 0, 15.7, 20, 13.5));
    s.push(box("presenter", 15.5, 5, 0, 19.5, 9, 17.5));
  } else {
    s.push(box("beanbags", 3, 2.5, 0, 16, 11, 3.6));
  }
  // The floor.
  PODS.slice(0, 5).forEach(([u, v], i) => s.push(box(`pod ${i + 1}`, u - POD.deskWidth / 2 - 2, v - POD.chairV - 3.5, 0, u + POD.deskWidth / 2 + 2, v + POD.chairV + 3.5, 14.8)));
  if (owned.has("series-a")) s.push(box("ping-pong table", PING_PONG.u - 8, PING_PONG.v - 14, 0, PING_PONG.u + 8, PING_PONG.v + 14, 9));
  else s.push(box("moving boxes", PING_PONG.u - 6, PING_PONG.v - 6.5, 0, PING_PONG.u + 6, PING_PONG.v + 7, 7.5));
  if (owned.has("seed")) PLANTS.slice(1).forEach(([u, v], i) => s.push(box(`plant ${i + 2}`, u - 2.6, v - 2.6, 0, u + 2.6, v + 2.6, 15.5)));
  if (investor) s.push(box("investor", INVESTOR.u - 2.2, INVESTOR.v - 2.2, 0, INVESTOR.u + 4.8, INVESTOR.v + 4.2, 17.5));
  return s;
}

/** A wall item as a solid: the box it fills, from the wall out. */
export function spotSolid(id: WallItemId): Solid {
  const w: WallSpot = WALL[id];
  return w.wall === "L" ? box(id, w.a0, 0, w.z0, w.a1, w.depth, w.z1) : box(id, 0, w.a0, w.z0, w.depth, w.a1, w.z1);
}

/** A wall item's face: the flat outline that must stay in view. */
export function spotFace(id: WallItemId): Solid {
  const w: WallSpot = WALL[id];
  const f = w.depth;
  const points: P3[] =
    w.wall === "L"
      ? [[w.a0, f, w.z0], [w.a1, f, w.z0], [w.a0, f, w.z1], [w.a1, f, w.z1]]
      : [[f, w.a0, w.z0], [f, w.a1, w.z0], [f, w.a0, w.z1], [f, w.a1, w.z1]];
  return { name: id, points };
}

// ------------------------------------------------------------------ the camera's view

/** The camera's angles at the ends of its sway (and at rest). */
export function cameraAngles(): { azimuth: number; elevation: number }[] {
  const out = [{ azimuth: CAMERA.azimuth, elevation: CAMERA.elevation }];
  // The host sways the azimuth by `sway` degrees and the elevation by 0.35 of it.
  for (const da of [-1, 1]) for (const de of [-1, 1]) out.push({ azimuth: CAMERA.azimuth + da * CAMERA.sway, elevation: CAMERA.elevation + de * CAMERA.sway * 0.35 });
  return out;
}

/** Projects room points onto the (orthographic) camera's screen plane, in room units. */
export function project(points: readonly P3[], azimuth: number, elevation: number): P2[] {
  const az = (azimuth * Math.PI) / 180;
  const el = (elevation * Math.PI) / 180;
  // Towards the camera, in (u, v, z).
  const d = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)] as const;
  // Screen right is horizontal and across the view; screen up is the rest.
  const rl = Math.hypot(d[0], d[1]);
  const right = [-d[1] / rl, d[0] / rl, 0] as const;
  const up = [-d[0] * d[2], -d[1] * d[2], d[0] * d[0] + d[1] * d[1]].map((x) => x / rl) as unknown as readonly [number, number, number];
  return points.map(([u, v, z]) => [u * right[0] + v * right[1] + z * right[2], u * up[0] + v * up[1] + z * up[2]] as const);
}

/** The convex outline of 2D points (counter-clockwise). */
export function hull(points: readonly P2[]): P2[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: P2, a: P2, b: P2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: P2[] = [];
  for (const q of p) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, q) <= 1e-9) lower.pop();
    lower.push(q);
  }
  const upper: P2[] = [];
  for (const q of [...p].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, q) <= 1e-9) upper.pop();
    upper.push(q);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/**
 * The widest clear gap between two convex outlines along any of their edge
 * normals; negative when they overlap. A gap of g means they are at least g apart.
 */
export function gap(a: readonly P2[], b: readonly P2[]): number {
  let best = -Infinity;
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i]!;
      const q = poly[(i + 1) % poly.length]!;
      const len = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (len < 1e-9) continue;
      const n = [(q[1] - p[1]) / len, -(q[0] - p[0]) / len] as const;
      const span = (pts: readonly P2[]) => {
        let lo = Infinity;
        let hi = -Infinity;
        for (const r of pts) {
          const x = r[0] * n[0] + r[1] * n[1];
          lo = Math.min(lo, x);
          hi = Math.max(hi, x);
        }
        return [lo, hi] as const;
      };
      const [a0, a1] = span(a);
      const [b0, b1] = span(b);
      best = Math.max(best, b0 - a1, a0 - b1);
    }
  }
  return best;
}
