/**
 * The lab, OmniMind's open-plan floor, in lit low-poly 3D, built from the
 * shared kit. The room is built once; the seats (who sits where, and what is
 * on the character's desk) are rebuilt on a purchase, and the GPUs when their
 * count changes.
 */
import * as THREE from "three";
import {
  Builder,
  COLORS,
  GIG_COLORS,
  HERO,
  LiveTexture,
  Rebuildable,
  canvasTexture,
  chair,
  distribute,
  glow,
  hiddenCount,
  keyboard,
  lookFor,
  mat,
  monitor,
  person,
  plant,
  printed,
  rack,
  roomShell,
  unlit,
} from "../../scene3d";
import type { Cell, FrameInfo, SceneHost, SceneHostOptions, SceneLabel, SceneUpdate } from "../../scene3d";
import {
  BRAND,
  drawCarpet,
  drawCertificate,
  drawChat,
  drawCity,
  drawColleagueScreen,
  drawLoss,
  drawNote,
  drawPanelSign,
  drawPlaque,
  drawPlate,
  drawProject,
  drawQueue,
  drawSign,
  drawWhiteboard,
} from "./art";
import {
  CERTS, CHAIR_BACK, CHATTERS, COMPUTE_SIGN, COOLER, DOOR_SIGN, GPU_CAP, LAB, OFFICE, POD, POD_DESK, PRINTER, QUEUE, RACKS, SEATS, SIGN,
  STRIPE, WINDOWS,
} from "./layout";
import type { Seat } from "./layout";

/** What the lab shows. */
export interface LabData {
  /** Ids of the equipment and promotions owned. */
  owned: readonly string[];
  /** GPUs per project, in project order. */
  gpus: readonly number[];
  /** True while a project is worked by hand. */
  working: boolean;
  progress: number;
  /** The project worked by hand, shown on his screen. */
  prompt: string;
  /** What it pays, formatted. */
  payout: string;
}

/**
 * What the camera keeps in view. On a narrow view (a phone) the review
 * countdown sits over the top-left of the view and takes a bigger share of
 * it, so the box reaches above the walls: the lab moves down and the
 * countdown covers only the dark band above it, never the windows, the door
 * sign or the logo.
 */
const BOUNDS = { min: [-1.2, -1.2, -1.4], max: [LAB.u, LAB.v, LAB.wall] } as const;
const NARROW_PX = 560;
const NARROW_BOUNDS = { min: [-1.2, -1.2, -1.4], max: [LAB.u, LAB.v, LAB.wall + 8] } as const;

export const LAB_OPTIONS: SceneHostOptions = {
  camera: { bounds: { min: [...BOUNDS.min], max: [...BOUNDS.max] }, padding: 0.02, sway: 1 },
  lights: { sky: "#dfe6ff", ground: "#7d8598", hemi: 1.1, keyColor: "#fff8ee", keyFrom: [30, 90, 80], fillFrom: [100, 40, 40], fillIntensity: 0.8 },
  background: "#1c2030",
  exposure: 1.05,
  bloom: 0.18,
};

/** The promotions in order; owning one moves him to the next seat. */
const PROMOTIONS = ["senior", "staff", "principal", "fellow"] as const;
const TITLES = ["Junior", "Senior", "Staff", "Principal", "Fellow"] as const;

/** Which seat he has: 0 (hot desk) to 4 (the glass office). */
export function seatOf(owned: ReadonlySet<string>): number {
  let seat = 0;
  PROMOTIONS.forEach((id, i) => {
    if (owned.has(id)) seat = i + 1;
  });
  return seat;
}

type Ticker = (f: FrameInfo) => void;

interface Live {
  data: LabData | null;
}

/** Builds the lab into the host and returns its per-frame update. */
export function setupLab(host: SceneHost): SceneUpdate<LabData> {
  const b = host.root;
  buildShell(b);
  buildWindows(b);
  buildSign(b);
  buildOffice(b);
  buildProps(b);
  const racks = buildRacks(b);

  const seats = new Rebuildable(host);
  const gpus = new Rebuildable(host, racks.builder);
  const counter = host.label("scene3d-label ratrace-gpu-count");
  counter.show(false);
  const you = host.label("scene3d-label ratrace-you");
  you.show(false);
  const racksMid = RACKS.u0 + (RACKS.n * (RACKS.w + RACKS.gap) - RACKS.gap) / 2;

  const live: Live = { data: null };
  // Framed on the first frame with a width, so a framing left on the shared options by an earlier visit never sticks.
  let narrow: boolean | null = null;
  return (data, f) => {
    live.data = data;
    const width = host.renderer.domElement.clientWidth;
    if (width > 0 && width < NARROW_PX !== narrow) {
      narrow = width < NARROW_PX;
      const box = narrow ? NARROW_BOUNDS : BOUNDS;
      host.frameBounds({ min: [...box.min], max: [...box.max] });
      // Wide: above the racks and the queue screen, so it hides neither. Narrow: the chip is wide next to the
      // lab, and above the racks it would reach over the logo, so it sits on the racks, over GPUs like the ones it counts.
      if (narrow) counter.at(racksMid, RACKS.depth + 0.5, 6);
      // The screen's top edge rises to the left on screen, so the chip sits high enough to clear its top-left corner.
      else counter.at(racksMid, QUEUE.v, LAB.wall + 4);
      counter.el.classList.toggle("is-narrow", narrow);
    }
    seats.update(data.owned.join(","), (sb, onFrame) => buildSeats(sb, new Set(data.owned), onFrame, live, you));
    if (gpus.update(data.gpus.join(","), (gb, onFrame) => buildGpus(gb, data.gpus, racks, onFrame))) {
      const hidden = hiddenCount(data.gpus, GPU_CAP);
      const total = data.gpus.reduce((a, n) => a + n, 0);
      counter.el.textContent = `${total} GPUs\n+${hidden} not shown`;
      counter.show(hidden > 0);
    }
    seats.frame(f);
    gpus.frame(f);
  };
}

// ------------------------------------------------------------------ the room

/** Floor of carpet tiles and two pale walls with a lime stripe: a lab, not a bedroom. */
function buildShell(b: Builder) {
  const { u: N, v: M, wall: H } = LAB;
  const carpet = canvasTexture(512, 512, drawCarpet);
  carpet.wrapS = carpet.wrapT = THREE.RepeatWrapping;
  carpet.repeat.set(N / 24, M / 24);
  // The kit's shell: the walls stand on the slab, so their ends and the slab edge never share a plane (no corner flicker).
  roomShell(b, {
    size: [N, M],
    wall: H,
    floorTop: new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 }),
    slab: ["#4a5168", "#3a4054"],
    wallMaterials: [mat("#d5dae5", { rough: 0.9 }), mat("#dde1ea", { rough: 0.9 })],
    trim: "#f7f8fb",
    skirt: "#c9cfdb",
    skirtHeight: 1,
  });
  // The brand stripe along the right-hand wall, from the office to just past the sign.
  const len = SIGN.u0 + SIGN.w + 1.2 - OFFICE.u;
  b.box(OFFICE.u, 0, STRIPE.z, len, 0.15, 0.5, mat(BRAND.lime, { rough: 0.5 }), 0.03);
  b.box(OFFICE.u, 0, STRIPE.z + 0.7, len, 0.15, 0.25, mat(BRAND.indigo, { rough: 0.5 }), 0.03);
}

function buildWindows(b: Builder) {
  const { v0, v1, z0, z1, panes } = WINDOWS;
  const w = v1 - v0;
  const h = z1 - z0;
  b.pic("R", 0.05, v1, z1, w, h, unlit(canvasTexture(2048, Math.round((2048 * h) / w), drawCity)));
  const frame = mat("#3a4054", { rough: 0.4, metal: 0.5 });
  b.box(0, v0 - 0.4, z1, 0.6, w + 0.8, 0.5, frame, 0.08);
  b.box(0, v0 - 0.4, z0 - 0.5, 1.2, w + 0.8, 0.5, frame, 0.08);
  for (let k = 0; k <= panes; k++) b.box(0, v0 - 0.2 + (k * w) / panes - 0.2, z0, 0.5, 0.4, h, frame, 0.06);
}

function buildSign(b: Builder) {
  const { u0, w, z0, h } = SIGN;
  // A soft indigo halo on the wall behind the panel, as if it were lit from behind.
  const halo = canvasTexture(512, Math.round((512 * (h + 3)) / (w + 3)), (ctx, cw, ch) => {
    const k = cw / (w + 3);
    ctx.shadowColor = "rgba(120,122,255,0.75)";
    ctx.shadowBlur = k * 1.1;
    ctx.fillStyle = "rgba(120,122,255,0.75)";
    ctx.beginPath();
    ctx.roundRect(k * 1.2, k * 1.2, cw - k * 2.4, ch - k * 2.4, k * 0.4);
    ctx.fill();
  });
  b.pic("L", u0 - 1.5, 0.02, z0 + h + 1.5, w + 3, h + 3, new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false }));
  b.box(u0 - 0.4, 0, z0 - 0.4, w + 0.8, 0.5, h + 0.8, mat("#d9ddea", { rough: 0.6 }), 0.15);
  const sign = new LiveTexture(1536, Math.round((1536 * h) / w));
  const paint = () => sign.draw(drawSign);
  paint();
  // The font may still be loading: paint again once it is there.
  void document.fonts?.ready.then(paint);
  b.pic("L", u0, 0.52, z0 + h, w, h, printed(sign.texture, true));
}

/** The glass office in the back corner, with a door that closes. */
function buildOffice(b: Builder) {
  const { u: U, v: V, doorU0, doorU1, doorH } = OFFICE;
  const H = LAB.wall - 4;
  const alu = mat("#b8bfcc", { metal: 0.7, rough: 0.35 });
  const glass = new THREE.MeshStandardMaterial({ color: "#cfe3ff", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false });
  const pane = (u0: number, v0: number, w: number, d: number) => {
    const m = b.box(u0, v0, 0.3, w, d, H - 0.6, glass, 0.02);
    m.castShadow = false;
  };
  // Side wall along u = U (v from 0 to V), front wall along v = V (u from 0 to U) with the door.
  pane(U - 0.1, 0, 0.2, V);
  pane(0, V - 0.1, doorU0, 0.2);
  pane(doorU1, V - 0.1, U - doorU1, 0.2);
  b.box(U - 0.3, 0, H - 0.6, 0.6, V + 0.3, 0.6, alu, 0.05);
  b.box(0, V - 0.3, H - 0.6, U, 0.6, 0.6, alu, 0.05);
  b.box(U - 0.3, V - 0.3, 0, 0.6, 0.6, H, alu, 0.05);
  b.box(U - 0.3, 0, 0, 0.6, V, 0.3, alu, 0.03);
  b.box(0, V - 0.3, 0, U, 0.6, 0.3, alu, 0.03);
  // Frosted band at eye height, with the brand mark repeated.
  const band = canvasTexture(1024, 64, (ctx, w, h) => {
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(91,91,214,0.55)";
    for (let x = 32; x < w; x += 96) {
      ctx.beginPath();
      ctx.arc(x, h / 2, h * 0.22, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  b.pic("L", 0, V + 0.12, 13, doorU0, 1.2, new THREE.MeshBasicMaterial({ map: band, transparent: true, depthWrite: false }));
  b.pic("L", doorU1, V + 0.12, 13, U - doorU1, 1.2, new THREE.MeshBasicMaterial({ map: band, transparent: true, depthWrite: false }));
  // The door: solid wood, a handle and the frame round it.
  b.box(doorU0, V - 0.25, 0.3, doorU1 - doorU0, 0.5, doorH - 0.3, mat("#b98a5a", { rough: 0.55 }), 0.08);
  b.box(doorU0 - 0.3, V - 0.35, 0, 0.3, 0.7, doorH + 0.3, alu, 0.05);
  b.box(doorU1, V - 0.35, 0, 0.3, 0.7, doorH + 0.3, alu, 0.05);
  b.box(doorU0 - 0.3, V - 0.35, doorH, doorU1 - doorU0 + 0.6, 0.7, 0.3, alu, 0.05);
  b.limb([doorU1 - 0.9, V + 0.5, 9], [doorU1 - 0.9, V + 0.5, 10.8], 0.14, mat(COLORS.steel, { metal: 0.8, rough: 0.3 }));
}

function buildProps(b: Builder) {
  // The printer, with a paper jam note.
  const { u0, v0, w, d, h } = PRINTER;
  b.box(u0, v0, 0, w, d, h - 2, mat("#d9dce4", { rough: 0.5 }), 0.25);
  b.box(u0 + 0.3, v0 + 0.3, h - 2, w - 0.6, d - 0.6, 1.4, mat("#c3c8d4", { rough: 0.45 }), 0.2);
  b.box(u0 + 0.6, v0 + d - 0.1, h - 4.5, w - 1.2, 0.3, 0.8, mat("#9aa0ae"), 0.06);
  b.box(u0 + 1, v0 + 1, h - 0.6, w - 2, d - 2, 0.15, mat("#ffffff"), 0.02);
  b.pic("L", u0 + 1.2, v0 + d + 0.05, h - 2.6, 2.4, 1.5, printed(canvasTexture(256, 160, drawNote("PAPER", "JAM (again)"))));
  const led = glow("#ff6b5a", 2.5);
  b.box(u0 + w - 1, v0 + d - 0.05, h - 1.6, 0.4, 0.15, 0.25, led, 0.03);

  // The water cooler, with two colleagues chatting by it.
  const { u: cu, v: cv } = COOLER;
  b.box(cu - 1.4, cv - 1.4, 0, 2.8, 2.8, 7.5, mat("#e9ecf3", { rough: 0.4 }), 0.3);
  b.cyl(cu, cv, 7.5, 1.3, 3.6, new THREE.MeshStandardMaterial({ color: "#7fc4ff", transparent: true, opacity: 0.7, roughness: 0.1 }), 24);
  b.box(cu - 0.5, cv + 1.35, 5, 1, 0.3, 0.5, mat("#4f9dff"), 0.06);
  const a = person(lookFor(11), "stand");
  b.place(a.group, CHATTERS.u, CHATTERS.v, 0, Math.PI / 2 + 0.4);
  const c = person(lookFor(14), "stand");
  b.place(c.group, CHATTERS.u + 4.5, CHATTERS.v + 3.5, 0, -Math.PI / 2 - 0.9);
  b.lathe(CHATTERS.u + 2.2, CHATTERS.v + 0.5, 9.8, [[0, 0], [0.35, 0], [0.45, 0.9], [0, 0.9]], mat("#ffffff"), 12);

  // Plants on the floor and a sofa by the windows.
  b.place(plant(BRAND.indigo).group, 3, 40.5);
  b.place(plant().group, 72, 21);
  // A fire extinguisher and a "the AI is not on fire" sign.
  b.cyl(73, 12, 0, 0.7, 4, mat(COLORS.red, { rough: 0.4 }), 16);
}

// ------------------------------------------------------------------ GPU racks

interface Racks {
  builder: Builder;
  /** The i-th GPU slot, filled from the bottom of the first rack: the rack's builder space and cell. */
  slot: (i: number) => Cell;
}

function buildRacks(b: Builder): Racks {
  const { u0, n, w, gap, depth, h, cols, rows } = RACKS;
  const builder = b.child();
  const cells: ((i: number) => Cell)[] = [];
  for (let r = 0; r < n; r++) {
    const shelf = rack({ cols, rows, width: w, height: h, depth, base: 1.4, color: "#2d3344", inner: "#151926" });
    const cu = u0 + r * (w + gap) + w / 2;
    builder.place(shelf.group, cu, 0);
    cells.push((i) => {
      const c = shelf.cell(i);
      return { ...c, u: c.u + cu };
    });
    // A status light on top of each rack.
    b.box(cu - 1.2, 1.2, h, 2.4, 2, 0.5, mat("#1d2130"), 0.1);
  }
  // Lime floor stripe in front of the racks: the compute zone.
  const stripe = mat(BRAND.lime, { rough: 0.6 });
  b.box(u0 - 0.6, depth + 1.2, 0, n * (w + gap) + 0.8, 0.5, 0.06, stripe, 0.02);
  const per = cols * rows;
  const slot = (i: number): Cell => {
    const r = Math.floor(i / per);
    const j = i % per;
    const row = Math.floor(j / cols);
    const col = j % cols;
    return cells[r]!((rows - 1 - row) * cols + col);
  };
  return { builder, slot };
}

/** GPUs in the racks (built in the racks' coordinates), one per slot, grouped by project colour; a note while there are none. */
function buildGpus(into: Builder, counts: readonly number[], racks: Racks, onFrame: (fn: Ticker) => void) {
  const slots = distribute(counts, GPU_CAP);
  const body = mat("#2a2f40", { rough: 0.45, metal: 0.4 });
  const face = mat("#4a5268", { rough: 0.45, metal: 0.4 });
  const vent = mat("#0e1018", { rough: 0.8 });
  const leds = GIG_COLORS.map((c) => glow(c, 2.4));
  const stripes = GIG_COLORS.map((c) => glow(c, 1.3));
  slots.forEach((gig, i) => {
    const c = racks.slot(i);
    const uw = c.w - 0.25;
    const uh = c.h - 0.2;
    const x0 = c.u - uw / 2;
    const front = RACKS.depth - 0.35;
    into.box(x0, 0.8, c.z + 0.05, uw, front - 0.8, uh, body, 0.08);
    into.box(x0 + 0.08, front - 0.05, c.z + 0.12, uw - 0.16, 0.15, uh - 0.14, face, 0.04);
    into.box(x0 + 0.15, front + 0.05, c.z + 0.18, uw - 0.3, 0.08, 0.32, stripes[gig % stripes.length]!, 0.02).castShadow = false;
    for (let k = 0; k < 4; k++) into.box(x0 + 0.5 + k * 0.42, front + 0.05, c.z + 0.65, 0.2, 0.06, uh - 0.85, vent, 0.01).castShadow = false;
    into.box(x0 + uw - 0.55, front + 0.05, c.z + uh / 2 - 0.12, 0.26, 0.08, 0.26, leds[gig % leds.length]!, 0.04).castShadow = false;
  });
  if (slots.length === 0) {
    // A note across the middle rack (the racks' builder is in room units).
    const mid = RACKS.u0 + 1.5 * (RACKS.w + RACKS.gap) - RACKS.gap / 2;
    const note = into.pic("L", mid - 2.4, RACKS.depth + 0.1, 12, 4.8, 3.6, printed(canvasTexture(320, 240, drawNote("GPU request", "pending…"))));
    note.rotation.z = 0.05;
  }
  // LEDs flicker as if busy.
  onFrame(({ t, reducedMotion }) => {
    leds.forEach((m, g) => (m.emissiveIntensity = reducedMotion || Math.sin(t * (5 + g * 1.3) + g) > -0.2 ? 2.4 : 0.3));
  });
}

// ------------------------------------------------------------------ seats

/**
 * Who sits where. He sits at the seat his promotions give him, with the
 * equipment he owns; the seats he has not reached (or left) have colleagues,
 * except the hot desk, which stays empty once he leaves it, and the pod seat,
 * which waits for him with a "reserved" note.
 */
function buildSeats(b: Builder, own: Set<string>, onFrame: (fn: Ticker) => void, live: Live, you: SceneLabel) {
  const mine = seatOf(own);
  const screenKinds = [0, 1, 2, 3, 1];
  // The pod's other desks.
  POD.forEach((p, i) => {
    const s = station(b, { u: p.u, v: p.v, yaw: p.yaw, w: POD_DESK.w, d: POD_DESK.d }, "office");
    colleague(s, POD_DESK.d, i + 1, screenKinds[i]!, onFrame);
  });
  SEATS.forEach((seat, i) => {
    const style = i === 0 ? "folding" : i >= 3 ? "wood" : "office";
    const s = station(b, seat, style);
    if (i === mine) {
      hero(s, seat, i, own, onFrame, live, you);
      board(b, seat, own.has("whiteboard"));
    } else if (i === 0) {
      s.place(chair(false, "#7a8194").group, 0, seat.d + CHAIR_BACK, 0, Math.PI - 0.5);
      tag(s, seat, "HOT DESK", "#ffe27a");
    } else if (i === 1 && mine < 1) {
      // Waiting for him: a switched-off screen, an empty chair and a note.
      const off = monitor({ width: 6.4, height: 3.9, lift: 1.6, px: 64, glowColor: null });
      off.screen.draw((ctx, w, h) => {
        ctx.fillStyle = "#1a1d2a";
        ctx.fillRect(0, 0, w, h);
      });
      s.place(off.group, 0, 1.4, 7.6);
      s.place(chair().group, 0, seat.d + CHAIR_BACK, 0, Math.PI);
      tag(s, seat, "RESERVED", "#ffe27a");
    } else if (i === 4) {
      colleague(s, seat.d, 9, 2, onFrame, false);
    } else {
      colleague(s, seat.d, 20 + i, i, onFrame);
    }
    if (i === 3) {
      // The corner gets a rug: it is a place, not just a desk.
      const rug = canvasTexture(512, 512, (ctx, w) => {
        ctx.fillStyle = "#5b5bd6";
        ctx.beginPath();
        ctx.arc(w / 2, w / 2, w * 0.49, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = BRAND.lime;
        ctx.lineWidth = w * 0.025;
        ctx.beginPath();
        ctx.arc(w / 2, w / 2, w * 0.42, 0, Math.PI * 2);
        ctx.stroke();
      });
      s.pic("T", -7, seat.d + CHAIR_BACK - 7, 0.04, 14, 14, printed(rug, true)).receiveShadow = true;
    }
    if (i === 3 && i !== mine) s.place(plant("#5f6b85").group, -seat.w / 2 - 3, 3);
    if (i === 3 && i === mine) s.place(plant(BRAND.indigo).group, -seat.w / 2 - 3, 3);
  });
  doorSign(b, mine === 4 ? "Fellow of Alignment · that's you" : "VP of Safety-ish");
  certificates(b, own);
  // The wall screen of the GPU queue.
  if (own.has("queue")) buildQueueScreen(b, onFrame, live);
  else {
    // A sign on the racks' top edge until then, where the screen will go.
    const mid = RACKS.u0 + (RACKS.n * (RACKS.w + RACKS.gap) - RACKS.gap) / 2;
    const { w, h } = COMPUTE_SIGN;
    b.box(mid - w / 2, RACKS.depth - 0.9, RACKS.h - 0.1, w, 0.4, h, mat("#ffffff", { rough: 0.5 }), 0.1);
    const tex = canvasTexture(1024, Math.round((1024 * h) / w), drawPanelSign("COMPUTE ZONE", "please do not hug the GPUs", "#ffffff", "#2d3344", BRAND.lime));
    b.pic("L", mid - w / 2 + 0.1, RACKS.depth - 0.48, RACKS.h - 0.1 + h - 0.1, w - 0.2, h - 0.2, printed(tex));
  }
}

/** A desk at a seat; returns a builder in the desk's own frame (back edge centred at 0, front towards +v). */
function station(b: Builder, seat: Pick<Seat, "u" | "v" | "yaw" | "w" | "d">, style: "folding" | "office" | "wood"): Builder {
  const s = b.child();
  s.group.position.set(seat.u, 0, seat.v);
  s.group.rotation.y = seat.yaw;
  const { w, d } = seat;
  const T = 7.6;
  if (style === "folding") {
    // A wobbly folding table.
    const leg = mat("#8b93a8", { metal: 0.6, rough: 0.4 });
    s.limb([-w / 2 + 0.6, 0.6, 0], [w / 2 - 0.6, d - 0.6, T - 0.4], 0.12, leg);
    s.limb([w / 2 - 0.6, 0.6, 0], [-w / 2 + 0.6, d - 0.6, T - 0.4], 0.12, leg);
    s.limb([-w / 2 + 0.6, d - 0.6, 0], [-w / 2 + 0.6, d - 0.6, T - 0.4], 0.12, leg);
    s.limb([w / 2 - 0.6, 0.6, 0], [w / 2 - 0.6, 0.6, T - 0.4], 0.12, leg);
    s.limb([w / 2 - 0.6, d - 0.6, 0], [w / 2 - 0.6, d - 0.6, T - 0.4], 0.12, leg);
    s.limb([-w / 2 + 0.6, 0.6, 0], [-w / 2 + 0.6, 0.6, T - 0.4], 0.12, leg);
    s.box(-w / 2, 0, T - 0.4, w, d, 0.4, mat("#e9e4da", { rough: 0.6 }), 0.1);
  } else if (style === "office") {
    const leg = mat("#3a3f52", { rough: 0.3, metal: 0.6 });
    for (const u of [-w / 2 + 0.4, w / 2 - 1.2]) s.box(u, 0.4, 0, 0.8, d - 0.8, 0.5, leg, 0.1);
    for (const u of [-w / 2 + 0.6, w / 2 - 1]) s.box(u, d / 2 - 0.3, 0.5, 0.4, 0.6, T - 1, leg, 0.1);
    // A privacy screen at the back, in the brand indigo.
    s.box(-w / 2 + 0.2, 0, T, w - 0.4, 0.3, 3.4, mat("#6c6fd0", { rough: 0.9 }), 0.12);
    s.box(-w / 2, 0, T - 0.5, w, d, 0.5, mat("#f2f3f7", { rough: 0.45 }), 0.15);
  } else {
    const wood = mat(COLORS.woodLight, { rough: 0.5 });
    s.box(-w / 2 + 0.3, 0.4, 0, 4.5, d - 0.8, T - 0.6, mat("#f2f3f7", { rough: 0.5 }), 0.15);
    for (const v of [0.4, d - 1.2]) s.box(w / 2 - 1.2, v, 0, 0.8, 0.8, T - 0.6, mat("#3a3f52", { metal: 0.6, rough: 0.3 }), 0.1);
    s.box(-w / 2, 0, T - 0.6, w, d, 0.6, wood, 0.2);
  }
  return s;
}

/** A colleague at a desk: a chair, a person typing and a screen with something on it. */
function colleague(s: Builder, d: number, look: number, screenKind: number, onFrame: (fn: Ticker) => void, typing = true) {
  const T = 7.6;
  const scr = monitor({ width: 6.4, height: 3.9, lift: 1.6, px: 256, glowColor: null });
  scr.screen.draw(drawColleagueScreen(screenKind));
  s.place(scr.group, 0, 1.4, T);
  s.place(keyboard().group, 0, d - 2.2, T);
  s.place(chair(false, ["#5a6274", "#6c6fd0", "#3a8f7a"][look % 3]).group, 0, d + CHAIR_BACK, 0, Math.PI);
  const p = person(lookFor(look));
  s.place(p.group, 0, d + CHAIR_BACK, 0, Math.PI);
  p.setTyping(typing);
  onFrame(p.frame);
  // A mug or a bottle.
  if (look % 2) s.lathe(3.6, d - 2, T, [[0, 0], [0.5, 0], [0.55, 1.2], [0, 1.2]], mat(["#ffffff", "#f5b83d", "#ff6fa8"][look % 3]!, { rough: 0.3 }), 16);
  else s.cyl(-3.6, d - 2, T, 0.4, 2, mat("#3ecf8e", { metal: 0.6, rough: 0.3 }), 14);
}

/** A sign standing on a desk. */
function tag(s: Builder, seat: Pick<Seat, "w" | "d">, text: string, color: string) {
  const T = 7.6;
  const m = s.box(seat.w / 2 - 4.5, seat.d - 1.6, T, 3.6, 0.2, 1.6, mat("#ffffff"), 0.04);
  m.rotation.x = -0.15;
  s.pic("L", seat.w / 2 - 4.4, seat.d - 1.35, T + 1.5, 3.4, 1.4, printed(canvasTexture(256, 104, drawPlaque(text, color, "#2a2f40"))));
}

/** The name sign over the office door, hung from the glass wall's top rail. */
function doorSign(b: Builder, text: string) {
  const { u0, w, z0, h } = DOOR_SIGN;
  const v = OFFICE.v + 0.1;
  const alu = mat("#b8bfcc", { metal: 0.7, rough: 0.35 });
  const top = LAB.wall - 4.6;
  for (const du of [1, w - 1]) b.limb([u0 + du, v + 0.15, z0 + h], [u0 + du, v + 0.15, top], 0.07, alu);
  b.box(u0, v, z0, w, 0.3, h, mat("#e6e8f0", { rough: 0.5 }), 0.1);
  b.pic("L", u0 + 0.1, v + 0.32, z0 + h - 0.1, w - 0.2, h - 0.2, printed(canvasTexture(1024, Math.round((1024 * h) / w), drawPlate(text))));
}

/** The promotions he has, one frame each in its reserved spot under the stripe. */
const CERTIFICATES = [
  ["senior", "SENIOR", "Engineer"],
  ["staff", "STAFF", "Engineer"],
  ["principal", "PRINCIPAL", "Vibes Researcher"],
  ["fellow", "FELLOW", "of Alignment"],
] as const;

function certificates(b: Builder, own: Set<string>) {
  const { u0, w, gap, z0, h } = CERTS;
  const frame = mat("#2d3344", { rough: 0.5 });
  CERTIFICATES.forEach(([id, title, line], i) => {
    if (!own.has(id)) return;
    const u = u0 + i * (w + gap);
    b.box(u, 0, z0, w, 0.35, h, frame, 0.08);
    const tex = canvasTexture(512, Math.round((512 * (h - 0.5)) / (w - 0.5)), drawCertificate(title, line));
    b.pic("L", u + 0.25, 0.37, z0 + h - 0.25, w - 0.5, h - 0.5, printed(tex));
  });
}

/** A whiteboard beside his seat: on wheels, or on the office wall. */
function board(b: Builder, seat: Seat, owned: boolean) {
  if (!owned) return;
  const p = seat.board;
  const g = b.child();
  g.group.position.set(p.u, 0, p.v);
  g.group.rotation.y = p.yaw;
  // On the office's back wall it hangs high (see layout.ts); on wheels, at standing height.
  const W = p.wall ? 8 : 9;
  const H = p.wall ? 5.4 : 6;
  const z0 = p.wall ? 19 : 6.5;
  const alu = mat("#c3c8d4", { metal: 0.7, rough: 0.3 });
  if (!p.wall) {
    for (const du of [-W / 2 + 0.2, W / 2 - 0.6]) {
      g.box(du, -0.2, 0, 0.4, 0.4, z0 + H, alu, 0.08);
      g.box(du - 0.6, -1.6, 0, 1.6, 3.2, 0.4, alu, 0.1);
    }
  }
  g.box(-W / 2, 0, z0, W, 0.35, H, alu, 0.08);
  g.pic("L", -W / 2 + 0.25, 0.37, z0 + H - 0.25, W - 0.5, H - 0.5, printed(canvasTexture(768, 512, drawWhiteboard)));
  g.box(-W / 2 + 1, 0.2, z0 - 0.3, W - 2, 0.9, 0.3, alu, 0.05);
  g.box(-1.5, 0.6, z0 - 0.05, 1.2, 0.3, 0.3, mat("#e2405a"), 0.08);
  g.box(0.3, 0.6, z0 - 0.05, 1.2, 0.3, 0.3, mat("#2f6fdb"), 0.08);
}

function buildQueueScreen(b: Builder, onFrame: (fn: Ticker) => void, live: Live) {
  const { u0, w, v, z0, h } = QUEUE;
  const dark = mat(COLORS.darker, { rough: 0.35, metal: 0.3 });
  for (const du of [3, w - 4]) b.box(u0 + du, 0, z0 + h / 2 - 0.4, 1, v, 0.8, dark, 0.1);
  b.box(u0 - 0.3, v - 0.3, z0 - 0.3, w + 0.6, 0.6, h + 0.6, dark, 0.15);
  const tex = new LiveTexture(1024, Math.round((1024 * h) / w));
  b.pic("L", u0, v + 0.32, z0 + h, w, h, unlit(tex.texture));
  let last = -1;
  onFrame(({ t }) => {
    if (t - last < 0.5 && last >= 0) return;
    last = t;
    const gpus = (live.data?.gpus ?? []).reduce((a, n) => a + n, 0);
    tex.draw((ctx, cw, ch) => drawQueue(ctx, cw, ch, { t, gpus }));
  });
}

/** The character at his seat, with what he owns on the desk. */
function hero(s: Builder, seat: Seat, index: number, own: Set<string>, onFrame: (fn: Ticker) => void, live: Live, you: SceneLabel) {
  const T = 7.6;
  const { w, d } = seat;
  const second = own.has("second-monitor");
  const main = monitor({ width: 7.4, height: 4.6, lift: 1.6, px: 768 });
  s.place(main.group, second ? -1.4 : 0, 1.4, T);
  const screen = { last: -1, progress: -1 };
  onFrame((f) => {
    const data = live.data;
    if (!data) return;
    const moved = Math.abs(data.progress - screen.progress) > 0.01;
    if (f.t - screen.last < 0.12 && !moved && screen.last >= 0) return;
    screen.last = f.t;
    screen.progress = data.progress;
    main.screen.draw((ctx, cw, ch) => drawProject(ctx, cw, ch, { t: f.t, working: data.working, progress: data.progress, prompt: data.prompt, payout: data.payout }));
    if (main.light) main.light.intensity = data.working ? 16 + 3 * Math.sin(f.t * 2.3) : 10;
  });
  if (second) {
    const mon = monitor({ width: 4.4, height: 3.2, lift: 2, px: 384, glowColor: null });
    s.place(mon.group, Math.min(w / 2 - 2.4, 4.4), 1.8, T, -0.35);
    let last = -1;
    onFrame(({ t }) => {
      if (t - last < 0.2 && last >= 0) return;
      last = t;
      mon.screen.draw((ctx, cw, ch) => drawLoss(ctx, cw, ch, t));
    });
  }
  if (own.has("laptop")) {
    const lu = -w / 2 + 2.4;
    const lg = s.child();
    lg.group.position.set(lu, T, d - 2.6);
    lg.group.rotation.y = 0.35;
    const alu = mat("#c3c8d4", { metal: 0.7, rough: 0.3 });
    lg.box(-1.8, -1.2, 0, 3.6, 2.4, 0.22, alu, 0.1);
    const lid = lg.child();
    lid.group.position.set(0, 0.2, -1.2);
    lid.group.rotation.x = -0.25;
    lid.box(-1.8, -0.18, 0, 3.6, 0.16, 2.5, alu, 0.08);
    const tex = new LiveTexture(256, 168);
    lid.pic("L", -1.6, 0, 2.35, 3.2, 2.1, unlit(tex.texture));
    let last = -1;
    onFrame(({ t }) => {
      if (t - last < 0.4 && last >= 0) return;
      last = t;
      tex.draw((ctx, cw, ch) => drawChat(ctx, cw, ch, t));
    });
    // The sticker that says what the IT policy thinks of him.
    lg.box(0.6, -1.15, 0.22, 0.9, 0.9, 0.04, mat(BRAND.lime), 0.02);
  } else {
    // A notebook and a lanyard where the laptop will go.
    s.box(-w / 2 + 1, d - 3.6, T, 2.6, 2.2, 0.25, mat("#3a5ba0"), 0.05);
    s.box(-w / 2 + 1.3, d - 3.4, T + 0.25, 2.1, 1.8, 0.12, mat("#f4f1ea"), 0.03);
  }
  const keys = keyboard(false);
  s.place(keys.group, 0, d - 2.2, T);
  // His mug, in the brand colours, and a name plate once the desk is his.
  s.lathe(w / 2 - 1.5, d - 1.8, T, [[0, 0], [0.55, 0], [0.6, 1.3], [0, 1.3]], mat(BRAND.indigo, { rough: 0.3 }), 18);
  if (index >= 1) {
    s.box(w / 2 - 3.6, d - 0.9, T, 2.4, 0.5, 0.8, mat(COLORS.brass, { metal: 0.8, rough: 0.3 }), 0.08);
  }
  if (own.has("quit")) {
    // His things, packed into a box.
    s.box(w / 2 - 5, 2.2, T, 3.4, 2.8, 2.4, mat("#c99a62", { rough: 0.9 }), 0.08);
  }
  const fancy = index >= 3;
  s.place(chair(fancy, fancy ? undefined : "#e0703f").group, 0, d + CHAIR_BACK, 0, Math.PI);
  const p = person({ ...HERO, headphones: own.has("headphones") });
  s.place(p.group, 0, d + CHAIR_BACK, 0, Math.PI);
  onFrame((f) => {
    p.setTyping(live.data?.working ?? false);
    p.frame(f);
  });
  // In the glass office the sign over the door already says who he is; a long chip would cover it.
  you.el.textContent = index === 4 ? "You" : `You · ${TITLES[index]}`;
  // Just over his head, so the chip covers as little of his screens and the wall behind as it can.
  you.follow(p.group, 15.5);
  you.show(true);
}
