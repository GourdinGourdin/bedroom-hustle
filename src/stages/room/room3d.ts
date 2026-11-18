/**
 * The bedroom in lit low-poly 3D, built from the shared kit. The room itself
 * is built once; the furniture is rebuilt when the player buys something,
 * and the agents when their count changes.
 */
import * as THREE from "three";
import {
  Builder,
  COLORS,
  GIG_COLORS,
  LiveTexture,
  Rebuildable,
  bot,
  chair,
  desk,
  distribute,
  floorLamp,
  hiddenCount,
  keyboard,
  mat,
  monitor,
  person,
  plant,
  printed,
  rack,
  roomShell,
  svgTexture,
  unlit,
} from "../../scene3d";
import type { Cell, FrameInfo, SceneHost, SceneHostOptions, SceneLabel, SceneUpdate } from "../../scene3d";
import { arrivalMix, drawDesktop, screenShot } from "./arrival";
import type { Arrival } from "./arrival";
import { boxLabel, chartPoster, drawChat, drawDashboard, drawTerminal, hodlArt, neonArt, noteArt, pizzaArt, rocketPoster, rugArt, windowView } from "./art";
import {
  AGENT_CAP, BED, BOXES, CABINET, CHAIR, DESK, FLOOR_LAMP, GPU, KEYBOARD, MONITOR, MONITOR2, NIGHTSTAND, PIZZA, PLANT, RACK, RIG,
  ROOM, RUG, WINDOW,
} from "./layout";

/** What the bedroom shows. */
export interface RoomData {
  /** Ids of the equipment and lifestyle items owned. */
  owned: readonly string[];
  /** Agents per gig, in gig order. */
  agents: readonly number[];
  /** True while a gig is worked by hand. */
  working: boolean;
  progress: number;
  /** The gig worked by hand, shown on the screen. */
  prompt: string;
  /** What it pays, formatted. */
  payout: string;
  /** A thread is live: the phone buzzes, notifications pop, the screen glows. `left` is the share of its time left. */
  thread: { live: boolean; left: number };
  /** The pull-out from the computer screen when arriving from the Screen stage. */
  arrival: Arrival;
}

/**
 * The camera frames a box reaching a little below the floor, so the room
 * sits above the "Post a thread" pill in the bottom-left corner. On a narrow
 * view (phones) the pill takes a bigger share of the view, so the box
 * reaches further down.
 */
const BOUNDS = { min: [-1.2, -1.2, -6], max: [ROOM.size, ROOM.size, ROOM.wall] } as const;
const NARROW_PX = 560;
const NARROW_BOUNDS = { min: [-1.2, -1.2, -15], max: [ROOM.size, ROOM.size, ROOM.wall] } as const;

export const ROOM_OPTIONS: SceneHostOptions = {
  camera: { bounds: { min: [...BOUNDS.min], max: [...BOUNDS.max] }, padding: 0.025, sway: 1.2 },
  lights: { keyFrom: [14, 64, 56], fillFrom: [80, 20, 30] },
  background: "#1d1f26",
  exposure: 1.25,
  bloom: 0.3,
};

type Ticker = (f: FrameInfo) => void;

/** Builds the bedroom into the host and returns its per-frame update. */
export function setupRoom(host: SceneHost): SceneUpdate<RoomData> {
  const b = host.root;
  buildShell(b);
  buildWindow(b);
  b.place(floorLamp().group, FLOOR_LAMP.u, FLOOR_LAMP.v);
  buildNightstand(b);
  buildBed(b);
  const rug = svgTexture(rugArt(RUG.u1 - RUG.u0, RUG.v1 - RUG.v0), RUG.u1 - RUG.u0, RUG.v1 - RUG.v0, 1024);
  b.pic("T", RUG.u0, RUG.v0, 0.05, RUG.u1 - RUG.u0, RUG.v1 - RUG.v0, printed(rug, true)).receiveShadow = true;
  const shelf = buildRack(b);

  const furniture = new Rebuildable(host);
  const agents = new Rebuildable(host, shelf.builder);
  const counter = host.label("scene3d-label room-agent-count");
  counter.at(RACK.depth / 2, (RACK.v0 + RACK.v1) / 2, RACK.h + 4.6);
  counter.show(false);

  // The latest data, read by the screens and the character.
  let latest: RoomData | null = null;
  const screen = { last: -1, lastSlow: -1, progress: -1, desktop: 0 };
  const buzz = threadReaction(host);

  // Framed on the first frame with a width, so a framing left on the shared options by an earlier visit never sticks.
  let narrow: boolean | null = null;

  return (data, f) => {
    latest = data;
    const width = host.renderer.domElement.clientWidth;
    const isNarrow = width < NARROW_PX;
    if (width > 0 && isNarrow !== narrow) {
      narrow = isNarrow;
      const box = isNarrow ? NARROW_BOUNDS : BOUNDS;
      host.frameBounds({ min: [...box.min], max: [...box.max] });
    }
    const mix = arrivalMix(data.arrival, performance.now());
    screen.desktop = mix;
    const cam = host.camera;
    host.setShot(mix > 0 ? screenShot(cam.right - cam.left, cam.top - cam.bottom) : null, mix);
    buzz(data.thread, f);
    furniture.update(data.owned.join(","), (fb, onFrame) => buildFurniture(fb, new Set(data.owned), onFrame, () => latest, screen));
    if (agents.update(data.agents.join(","), (ab, onFrame) => buildAgents(ab, data.agents, shelf.cell, onFrame))) {
      const hidden = hiddenCount(data.agents, AGENT_CAP);
      const total = data.agents.reduce((a, n) => a + n, 0);
      counter.el.textContent = `+${hidden} more · ${total} agents`;
      counter.show(hidden > 0);
    }
    furniture.frame(f);
    agents.frame(f);
  };
}

// ------------------------------------------------------------------ the room

function buildShell(b: Builder) {
  roomShell(b, { size: [ROOM.size, ROOM.size], wall: ROOM.wall });
  // Posters and a shelf with books and a trophy.
  b.box(11.2, 0, 15.5, 4.8, 0.12, 7, mat("#ffffff"), 0.02);
  b.pic("L", 11.2, 0.12, 22.5, 4.8, 7, printed(svgTexture(rocketPoster(4.8, 7), 4.8, 7, 512)));
  b.box(32.6, 0, 16, 5.6, 2, 0.35, mat(COLORS.woodLight), 0.08);
  ["#e2557a", "#4f9dff", "#f5b83d", "#3ecf8e", "#2a2f40"].forEach((c, i) =>
    b.box(32.9 + i * 0.62, 0.3, 16.35, 0.52, 1.5, 2.2 + ((i * 3) % 4) * 0.25, mat(c, { rough: 0.6 }), 0.06),
  );
  b.lathe(37, 1, 16.35, [[0, 0], [0.4, 0], [0.4, 0.2], [0.15, 0.3], [0.12, 0.9], [0.5, 1.2], [0.55, 1.9], [0, 1.9]], mat("#e8c25a", { metal: 0.9, rough: 0.25 }));
}

function buildWindow(b: Builder) {
  const { v0, v1, z0, z1 } = WINDOW;
  const w = v1 - v0;
  const h = z1 - z0;
  const frame = mat("#f7f3ee", { rough: 0.5 });
  b.pic("R", 0.02, v1, z1, w, h, unlit(svgTexture(windowView(w, h), w, h, 1024)));
  b.box(0, v0 - 0.6, z1, 0.7, w + 1.2, 0.6, frame, 0.1);
  b.box(0, v0 - 0.6, z0 - 0.6, 0.7, w + 1.2, 0.6, frame, 0.1);
  b.box(0, v0 - 0.6, z0, 0.7, 0.6, h, frame, 0.1);
  b.box(0, v1, z0, 0.7, 0.6, h, frame, 0.1);
  b.box(0, (v0 + v1) / 2 - 0.2, z0, 0.5, 0.4, h, frame, 0.08);
  b.box(0, v0, z0 + h * 0.58 - 0.2, 0.5, w, 0.4, frame, 0.08);
  // The sill stops short of the headboard's front (u = 1.3), so it reads as passing behind it.
  b.box(0, v0 - 0.8, z0 - 1.2, 1.1, w + 1.6, 0.6, frame, 0.1);
  b.limb([0.9, v1 + 3, z1 + 1.4], [0.9, v0 - 3, z1 + 1.4], 0.18, mat("#b08a4a", { metal: 0.7, rough: 0.35 }));
  const curtain = (vc: number, width: number) => {
    const g = new THREE.PlaneGeometry(width, h + 3.8, 40, 1);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / width) * Math.PI * 10) * 0.25 + 0.3);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: "#d0607a", roughness: 0.95, side: THREE.DoubleSide }));
    m.rotation.y = Math.PI / 2;
    m.position.set(0.5, z1 + 1.2 - (h + 3.8) / 2, vc);
    b.add(m);
  };
  curtain(v1 + 1.2, 3.6);
  curtain(v0 - 1.2, 3.6);
}

function buildNightstand(b: Builder) {
  const { u0, u1, v0, v1, h } = NIGHTSTAND;
  b.box(u0, v0, 0, u1 - u0, v1 - v0, h, mat(COLORS.woodLight, { rough: 0.55 }), 0.2);
  b.box(u1 - 0.1, v0 + 0.4, h - 3, 0.2, v1 - v0 - 0.8, 2.4, mat("#cfa470", { rough: 0.5 }), 0.1);
  b.box(u1 + 0.05, (v0 + v1) / 2 - 0.7, h - 2, 0.3, 1.4, 0.35, mat("#7a5236", { metal: 0.3 }), 0.12);
  // Far enough from the wall that the shade clears the curtain.
  const lu = 2.7;
  const lv = 23;
  b.lathe(lu, lv, h, [[0, 0], [0.9, 0], [0.9, 0.3], [0.2, 0.4], [0, 0.4]], mat("#2a2f40", { rough: 0.4 }));
  b.cyl(lu, lv, h + 0.3, 0.12, 2.7, mat(COLORS.brass, { metal: 0.85, rough: 0.3 }), 10);
  const shade = b.lathe(lu, lv, h + 2.6, [[1.6, 0], [1.1, 2.2]], new THREE.MeshBasicMaterial({ color: "#ffe2b0", side: THREE.DoubleSide }), 28);
  shade.castShadow = false;
  const light = new THREE.PointLight("#ffc06e", 30, 0, 2);
  light.position.set(lu, h + 3.2, lv);
  b.group.add(light);
  // The phone, face up (ticket 04 makes it buzz while a thread is live).
  const phone = b.box(2.4, 24.6, h, 1.1, 2, 0.12, mat("#1d2130"), 0.05);
  phone.name = "room-phone";
  b.pic("T", 2.5, 24.75, h + 0.12, 0.9, 1.7, new THREE.MeshBasicMaterial({ color: "#4f9dff" })).name = "room-phone-screen";
}

function buildBed(b: Builder) {
  const { u0, u1, v0, v1, h } = BED;
  const wood = mat(COLORS.wood, { rough: 0.55 });
  b.box(u0 + 1, v0, 0, u1 - u0 - 1, v1 - v0, 2.2, wood, 0.2);
  b.box(u1 - 0.6, v0, 0, 0.6, v1 - v0, 3, wood, 0.2);
  b.box(0.3, v0 - 0.2, 0, 1, v1 - v0 + 0.4, 12, mat("#7c6aa8", { rough: 0.9 }), 0.45);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) b.sphere(1.3, v1 + 0.2 - (2 + c * ((v1 - v0 + 0.4 - 4) / 4)), 12 - 2.2 - r * 2.4, 0.18, mat("#5d4e85"), 8);
  b.box(u0 + 1.2, v0 + 0.3, 2.2, u1 - u0 - 1.6, v1 - v0 - 0.6, 1.8, mat("#f4f1ea", { rough: 0.9 }), 0.5);
  for (const pv of [v0 + 1, v0 + 7.4]) {
    const p = b.box(u0 + 1.8, pv, h - 0.4, 3.6, 5.8, 1.4, mat("#ffffff", { rough: 0.95 }), 0.65);
    p.rotation.z = 0.12;
  }
  // The duvet: a rumpled slab draped over the edges.
  const dw = u1 - u0 - 6.6;
  const dd = v1 - v0 - 0.2;
  const g = new THREE.BoxGeometry(dw, 1.8, dd + 0.6, 24, 1, 20);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const n = Math.sin(x * 0.9 + z * 0.3) * 0.18 + Math.sin(z * 1.3 - x * 0.4) * 0.15;
    if (y > 0) p.setY(i, y + n);
    if (Math.abs(z) > dd / 2) p.setY(i, p.getY(i) - 0.5);
  }
  g.computeVertexNormals();
  const duvet = new THREE.Mesh(g, mat("#5b8ec9", { rough: 0.95 }));
  duvet.position.set(u0 + 6.4 + dw / 2, 3.5, v0 + 0.1 + dd / 2);
  b.add(duvet);
  b.box(u0 + 5.8, v0 - 0.1, 3.6, 1.4, dd + 0.4, 1.4, mat("#f4f1ea", { rough: 0.9 }), 0.5);
}

/** The rack frame, against the left wall. Returns a builder inside it for the agents, and its cubbies. */
function buildRack(b: Builder): { builder: Builder; cell: (i: number) => Cell } {
  const shelf = rack({ cols: RACK.cols, rows: RACK.rows, width: RACK.v1 - RACK.v0, height: RACK.h, depth: RACK.depth, color: "#6a5a86", inner: "#4b3f66", strip: "#ffe2c0" });
  b.place(shelf.group, 0, (RACK.v0 + RACK.v1) / 2, 0, Math.PI / 2);
  // Router on top, with antennas and blinking lights.
  const H = RACK.h;
  const v0 = RACK.v0;
  b.box(1, v0 + 6, H, 2.6, 4, 0.8, mat(COLORS.dark, { rough: 0.4 }), 0.2);
  const ant = mat(COLORS.dark, { rough: 0.5 });
  b.limb([1.6, v0 + 6.6, H + 0.8], [1.6, v0 + 6.9, H + 3.4], 0.12, ant);
  b.limb([1.6, v0 + 9.4, H + 0.8], [1.6, v0 + 9.1, H + 3.4], 0.12, ant);
  return { builder: new Builder(shelf.group), cell: shelf.cell };
}

/** Agents in the rack's cubbies (in the rack's own axes: u along the wall, v out of it). */
function buildAgents(b: Builder, counts: readonly number[], rackCells: (i: number) => Cell, onFrame: (fn: Ticker) => void) {
  const slots = distribute(counts, AGENT_CAP);
  slots.forEach((gig, i) => {
    const c = rackCells(i);
    const robot = bot(GIG_COLORS[gig % GIG_COLORS.length]!, i * 0.61);
    b.place(robot.group, c.u, c.v, c.z);
    onFrame(robot.frame);
  });
  if (slots.length === 0) {
    const c = rackCells(7);
    // A sticky note on the back of the empty middle cubby.
    const note = b.pic("L", c.u - 1.2, 0.55, c.z + 3.2, 2.4, 2.2, printed(svgTexture(noteArt(), 2.4, 2.2, 256)));
    note.rotation.z = 0.06;
  }
  // The router's lights blink as long as there is a rack.
  const leds: THREE.MeshStandardMaterial[] = [];
  for (let k = 0; k < 4; k++) {
    const m = new THREE.MeshStandardMaterial({ color: "#3ecf8e", emissive: "#3ecf8e", emissiveIntensity: 2 });
    leds.push(m);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), m);
    // On the router's front: room v = 11.2 - 0.8k, which is rack u = -1.2 + 0.8k.
    s.position.set(-1.2 + k * 0.8, RACK.h + 0.4, 3.62);
    b.add(s, false);
  }
  onFrame(({ t, reducedMotion }) => leds.forEach((m, k) => (m.emissiveIntensity = reducedMotion || Math.sin((t + k * 0.37) * 3.2) > -0.3 ? 2.5 : 0.2)));
}

// ------------------------------------------------------------------ furniture

function buildFurniture(
  b: Builder,
  own: Set<string>,
  onFrame: (fn: Ticker) => void,
  latest: () => RoomData | null,
  screen: { last: number; lastSlow: number; progress: number; desktop: number },
) {
  const T = DESK.h;
  // The desk, the screens and the character.
  b.place(desk({ width: DESK.u1 - DESK.u0, depth: DESK.v1 - DESK.v0, height: T, style: own.has("standing-desk") ? "standing" : "wood" }).group, (DESK.u0 + DESK.u1) / 2, DESK.v0);
  const cable = mat("#1d2130", { rough: 0.6 });
  b.box(12, 0.6, 0, 4, 1, 0.5, mat("#e9ecf3"), 0.15);
  b.tube([[MONITOR.u - 0.7, 0.8, T], [MONITOR.u - 1.2, 0.7, 4], [MONITOR.u - 3.7, 0.8, 0.8], [15.5, 1.1, 0.4]], 0.11, cable);
  b.tube([[RACK.depth, 8, 0.12], [7, 9.5, 0.12], [10, 6, 0.12], [12.5, 1.6, 0.3]], 0.1, mat("#3a4060", { rough: 0.6 }));

  const main = monitor({ width: MONITOR.w, height: MONITOR.h, lift: MONITOR.lift, px: 1024 });
  b.place(main.group, MONITOR.u, MONITOR.v, T);
  screen.last = -1;
  onFrame((f) => {
    const d = latest();
    if (!d) return;
    const moved = Math.abs(d.progress - screen.progress) > 0.01;
    if (main.light) {
      // A live thread lights the screen up in the thread's pink.
      main.light.color.set(d.thread.live ? "#ff7ac0" : "#8fb0ff");
      const pulse = d.thread.live && !f.reducedMotion ? 6 * Math.sin(f.t * 5) : 0;
      main.light.intensity = (d.working ? 18 + 3 * Math.sin(f.t * 2.3) : 12) + (d.thread.live ? 22 + pulse : 0);
    }
    if (f.t - screen.last < 0.12 && !moved && screen.last >= 0 && screen.desktop === 0 && !d.thread.live) return;
    screen.last = f.t;
    screen.progress = d.progress;
    main.screen.draw((ctx, w, h) => {
      drawChat(ctx, w, h, { t: f.t, working: d.working, progress: d.progress, prompt: d.prompt, payout: d.payout });
      if (d.thread.live) drawThreadBanner(ctx, w, h, d.thread.left);
      if (screen.desktop > 0) {
        // The laptop's desktop fades into the room's own screen as the camera pulls out.
        ctx.save();
        ctx.globalAlpha = Math.min(1, Math.max(0, (screen.desktop - 0.45) / 0.35));
        drawDesktop(ctx, w, h);
        ctx.restore();
      }
    });
  });

  if (own.has("monitor")) {
    b.tube([[MONITOR2.u - 0.8, 0.8, T], [MONITOR2.u - 1.8, 0.7, 3], [20, 0.8, 0.5], [15.8, 1.1, 0.4]], 0.11, cable);
    const second = monitor({ width: MONITOR2.w, height: MONITOR2.h, lift: MONITOR2.lift, px: 512, glowColor: null });
    b.place(second.group, MONITOR2.u, MONITOR2.v, T);
    let last = -1;
    onFrame(({ t }) => {
      if (t - last < 0.25 && last >= 0) return;
      last = t;
      second.screen.draw((ctx, w, h) => drawDashboard(ctx, w, h, t));
    });
  }

  if (own.has("laptop")) {
    const alu = mat("#c3c8d4", { metal: 0.7, rough: 0.3 });
    b.box(10.8, 2.6, T, 4, 2.8, 0.25, alu, 0.1);
    b.box(10.8, 2.45, T + 0.2, 4, 0.18, 2.9, alu, 0.08);
    const lap = monitorless(b, 11.2, 2.64, T + 2.85, 3.2, 2.3);
    let last = -1;
    onFrame(({ t }) => {
      if (t - last < 0.25 && last >= 0) return;
      last = t;
      lap.draw((ctx, w, h) => drawTerminal(ctx, w, h, t));
    });
    b.box(11.1, 3.1, T + 0.25, 3.4, 1.4, 0.04, mat("#9aa0ae"), 0.02);
  } else {
    // A notebook and a pen where the laptop will go.
    b.box(11, 3, T, 3.2, 2.4, 0.3, mat("#3a5ba0"), 0.06);
    b.box(11.5, 3.3, T + 0.3, 2.6, 2, 0.15, mat("#f4f1ea"), 0.03);
    b.limb([11.8, 4.8, T + 0.55], [13.6, 4.2, T + 0.55], 0.08, mat("#e2557a"));
  }

  const keys = keyboard(own.has("keyboard"));
  b.place(keys.group, KEYBOARD.u, KEYBOARD.v, T);
  onFrame(keys.frame);
  // Mouse pad, mouse, mug.
  b.box(22.2, 3.4, T, 2.6, 2.4, 0.06, mat("#2a2f40", { rough: 0.9 }), 0.03);
  const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 10), mat("#e9ecf3", { rough: 0.3 }));
  mouse.scale.set(0.9, 0.45, 1.3);
  mouse.position.set(23.5, T + 0.1, 4.6);
  b.add(mouse);
  b.lathe(24.6, 5.4, T, [[0, 0], [0.55, 0], [0.6, 0.1], [0.6, 1.3], [0.52, 1.3], [0.52, 0.15], [0, 0.15]], mat("#f2efe9", { rough: 0.3 }), 24);
  b.cyl(24.6, 5.4, T + 1.05, 0.52, 0.05, mat("#4a2a14", { rough: 0.2 }));

  b.place(chair(own.has("chair")).group, CHAIR.u, CHAIR.v, 0, Math.PI);
  const hero = person();
  b.place(hero.group, CHAIR.u, CHAIR.v, 0, Math.PI);
  onFrame((f) => {
    hero.setTyping(latest()?.working ?? false);
    hero.frame(f);
  });

  // The neon sign arrives with the first piece of real equipment.
  if (own.has("monitor") || own.has("keyboard")) {
    const neon = new THREE.MeshBasicMaterial({ map: svgTexture(neonArt(8, 3), 8, 3, 1024), transparent: true, toneMapped: false });
    // Between the rocket poster (u 11.2 to 16) and the chart poster (from u 25).
    b.pic("L", 16.6, 0.25, 21.4, 8, 3, neon);
    const pink = new THREE.PointLight("#ff6fd8", 25, 14, 2);
    pink.position.set(20.6, 20, 2);
    b.group.add(pink);
  }
  if (own.has("office")) {
    b.box(25, 0, 16.4, 4.8, 0.12, 5.6, mat("#ffffff"), 0.02);
    b.pic("L", 25, 0.12, 22, 4.8, 5.6, printed(svgTexture(chartPoster(4.8, 5.6), 4.8, 5.6, 512)));
    buildBoxes(b);
  } else {
    // A pizza box on the floor, tidied away once the move to an office starts.
    b.box(PIZZA.u, PIZZA.v, 0, 4, 4, 0.55, mat("#e8d2a8"), 0.05);
    b.pic("T", PIZZA.u, PIZZA.v, 0.56, 4, 4, printed(svgTexture(pizzaArt(), 4, 4, 256), true));
  }
  buildCabinet(b, own.has("coffee"));
  if (own.has("rig")) buildRig(b, onFrame);
  if (own.has("gpu")) buildGpu(b, onFrame);
  if (own.has("plant")) b.place(plant().group, PLANT.u, PLANT.v);
}

/** A bare screen surface facing +v (the laptop's). */
function monitorless(b: Builder, u: number, v: number, z: number, w: number, h: number): LiveTexture {
  const tex = new LiveTexture(256, Math.round((256 * h) / w));
  b.pic("L", u, v, z, w, h, unlit(tex.texture));
  return tex;
}

function buildCabinet(b: Builder, coffee: boolean) {
  const { u0, u1, v0, v1, h } = CABINET;
  b.box(u0, v0, 0, u1 - u0, v1 - v0, h, mat("#e8e2d8", { rough: 0.55 }), 0.2);
  for (const [z, hh] of [[h - 3.6, 3.1], [0.4, 3.3]] as const) {
    b.box(u0 + 0.3, v1 - 0.1, z, u1 - u0 - 0.6, 0.2, hh, mat("#efe9df", { rough: 0.5 }), 0.1);
    b.box(u0 + (u1 - u0) / 2 - 0.8, v1 + 0.05, z + hh * 0.6, 1.6, 0.3, 0.35, mat("#b08a4a", { metal: 0.8, rough: 0.3 }), 0.12);
  }
  if (coffee) {
    const eu = u0 + 0.6;
    const steel = mat("#c9ced8", { metal: 0.8, rough: 0.25 });
    b.box(eu, v0 + 0.5, h, 4.2, 3.5, 4.4, steel, 0.3);
    b.box(eu + 4.0, v0 + 0.6, h + 0.2, 0.25, 3.3, 4, mat("#c0392b", { rough: 0.35 }), 0.1);
    b.box(eu, v0 + 0.5, h + 4.4, 4.2, 3.5, 0.3, mat("#9aa3b5", { metal: 0.6, rough: 0.4 }), 0.1);
    b.box(eu + 0.8, v0 + 3.9, h, 2.6, 1.2, 0.35, mat("#5a6070", { metal: 0.5 }), 0.1);
    b.cyl(eu + 2.1, v0 + 4.3, h + 2.6, 0.6, 0.7, mat("#3a3f52", { metal: 0.7, rough: 0.3 }));
    b.limb([eu + 2.1, v0 + 4.4, h + 2.5], [eu + 2.1, v0 + 6, h + 2.4], 0.16, mat(COLORS.darker));
    b.lathe(eu + 2.1, v0 + 4.4, h + 0.35, [[0, 0], [0.3, 0], [0.45, 0.8], [0.4, 0.8], [0.27, 0.1], [0, 0.1]], mat("#ffffff", { rough: 0.25 }));
    const gauge = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 20), mat("#f4f1ea"));
    gauge.rotation.x = Math.PI / 2;
    gauge.position.set(eu + 0.8, h + 3.6, v0 + 4.05);
    b.add(gauge);
  } else {
    // A stack of books and a can.
    b.box(u0 + 0.6, v0 + 1, h, 3.4, 2.6, 0.5, mat("#4f9dff"), 0.06);
    b.box(u0 + 0.8, v0 + 1.2, h + 0.5, 3, 2.3, 0.45, mat("#f5b83d"), 0.06);
    b.box(u0 + 0.5, v0 + 1.1, h + 0.95, 3.2, 2.4, 0.5, mat("#e2557a"), 0.06);
    b.cyl(u0 + 4.7, v0 + 3.8, h, 0.45, 1.6, mat("#3ecf8e", { metal: 0.7, rough: 0.3 }));
  }
}

function buildRig(b: Builder, onFrame: (fn: Ticker) => void) {
  const { u0, u1, v0, v1, h } = RIG;
  const shell = mat("#1d2130", { rough: 0.35, metal: 0.4 });
  b.box(u0, v0, 0, u1 - u0, 0.3, h, shell, 0.1);
  b.box(u0, v0, 0, u1 - u0, v1 - v0, 0.8, shell, 0.1);
  b.box(u0, v0, h - 0.8, u1 - u0, v1 - v0, 0.8, shell, 0.1);
  b.box(u1 - 0.3, v0, 0, 0.3, v1 - v0, h, shell, 0.1);
  b.box(u0, v0, 0, 0.3, v1 - v0, h, shell, 0.1);
  b.box(u0 + 0.3, v0 + 0.3, 0.8, u1 - u0 - 0.6, 0.3, h - 1.6, mat("#161c2c", { rough: 0.6 }), 0.02);
  const fans: THREE.Group[] = [];
  const ringA = new THREE.MeshStandardMaterial({ color: "#ff6fd8", emissive: "#ff6fd8", emissiveIntensity: 2.2 });
  const ringB = new THREE.MeshStandardMaterial({ color: "#47e0ff", emissive: "#47e0ff", emissiveIntensity: 2.2 });
  for (const [z, m] of [[h * 0.72, ringA], [h * 0.45, ringB]] as const) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.12, 8, 32), m));
    for (let k = 0; k < 5; k++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.8, 0.05), mat("#3a3f52"));
      blade.position.set(Math.cos((k / 5) * Math.PI * 2) * 0.45, Math.sin((k / 5) * Math.PI * 2) * 0.45, 0);
      blade.rotation.z = (k / 5) * Math.PI * 2 + Math.PI / 2;
      g.add(blade);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 16), mat("#0b0f14"));
    hub.rotation.x = Math.PI / 2;
    g.add(hub);
    g.position.set(u0 + 1.8, z, v0 + 2.2);
    b.add(g);
    fans.push(g);
  }
  const cool = new THREE.MeshStandardMaterial({ color: "#47e0ff", emissive: "#47e0ff", emissiveIntensity: 1.4, transparent: true, opacity: 0.9 });
  b.cyl(u0 + 4, v0 + 2.6, h * 0.3, 0.45, h * 0.45, cool, 16);
  b.tube([[u0 + 1.8, v0 + 2.4, h * 0.72], [u0 + 3.2, v0 + 2.6, h * 0.82], [u0 + 4, v0 + 2.6, h * 0.76]], 0.15, cool);
  b.tube([[u0 + 1.8, v0 + 2.4, h * 0.45], [u0 + 3.2, v0 + 2.8, h * 0.25], [u0 + 4, v0 + 2.6, h * 0.3]], 0.15, new THREE.MeshStandardMaterial({ color: "#ff6fd8", emissive: "#ff6fd8", emissiveIntensity: 1.4 }));
  b.box(u0 + 0.5, v0 + 0.8, h * 0.18, u1 - u0 - 1, 3, 1.2, mat("#2a3044", { metal: 0.5, rough: 0.4 }), 0.1);
  b.box(u0 + 0.6, v0 + 3.8, h * 0.18 + 0.4, u1 - u0 - 1.2, 0.12, 0.25, ringB, 0.03);
  const glass = new THREE.MeshStandardMaterial({ color: "#9fb4d8", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false });
  b.box(u0 + 0.1, v1 - 0.15, 0.8, u1 - u0 - 0.2, 0.1, h - 1.6, glass, 0.02).castShadow = false;
  const light = new THREE.PointLight("#47e0ff", 14, 14, 2);
  light.position.set((u0 + u1) / 2, h * 0.5, v1 + 1.5);
  b.group.add(light);
  onFrame(({ t, reducedMotion }) => fans.forEach((f) => (f.rotation.z = reducedMotion ? 0 : t * 7)));
}

function buildGpu(b: Builder, onFrame: (fn: Ticker) => void) {
  const { u0, u1, v0, v1 } = GPU;
  const H = 7;
  const alu = mat("#b8bfcc", { metal: 0.8, rough: 0.3 });
  for (const [pu, pv] of [[u0, v0], [u1 - 0.4, v0], [u0, v1 - 0.4], [u1 - 0.4, v1 - 0.4]] as const) b.box(pu, pv, 0, 0.4, 0.4, H, alu, 0.05);
  b.box(u0, v0, H - 0.4, u1 - u0, 0.4, 0.4, alu, 0.05);
  b.box(u0, v1 - 0.4, H - 0.4, u1 - u0, 0.4, 0.4, alu, 0.05);
  b.box(u0, v0, 0, u1 - u0, v1 - v0, 0.4, mat("#9aa3b5", { metal: 0.7, rough: 0.35 }), 0.05);
  const fans: THREE.Mesh[] = [];
  const ringMat = new THREE.MeshStandardMaterial({ color: "#ffb347", emissive: "#ffb347", emissiveIntensity: 1.3 });
  for (let k = 0; k < 3; k++) {
    const cu = u0 + 1 + k * 2;
    b.box(cu, v0 + 0.5, 1.4, 1, v1 - v0 - 1, 4.6, mat("#2a2f40", { rough: 0.4, metal: 0.4 }), 0.1);
    for (const dv of [0.9, 2.9]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 8, 24), ringMat);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(cu + 1.05, 3.7, v1 - 0.5 - dv);
      b.add(ring, false);
      const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 7), mat("#151926", { flat: true }));
      fan.rotation.z = Math.PI / 2;
      fan.position.set(cu + 1.03, 3.7, v1 - 0.5 - dv);
      b.add(fan, false);
      fans.push(fan);
    }
    b.box(cu + 0.1, v1 - 0.6, 5.6, 0.8, 0.15, 0.25, new THREE.MeshStandardMaterial({ color: "#3ecf8e", emissive: "#3ecf8e", emissiveIntensity: 2 }), 0.03);
  }
  b.pic("L", u0 + 1.6, v1 + 0.01, 0.4 + 0.9 + 0.2, 3.6, 0.9, printed(svgTexture(hodlArt(), 3.6, 0.9, 256)));
  onFrame(({ t, reducedMotion }) => fans.forEach((f, i) => (f.rotation.x = reducedMotion ? i : t * 9 + i)));
}

function buildBoxes(b: Builder) {
  const { u0, v0 } = BOXES;
  const card = mat("#c99a62", { rough: 0.9 });
  const tape = mat("#e8d6b0", { rough: 0.6 });
  const cbox = (u: number, v: number, z: number, w: number, d: number, h: number, label: boolean) => {
    b.box(u, v, z, w, d, h, card, 0.08);
    b.box(u - 0.02, v + d / 2 - 0.4, z + h - 0.02, w + 0.04, 0.8, 0.06, tape, 0.01);
    if (label) b.pic("L", u, v + d + 0.01, z + h, w, h, printed(svgTexture(boxLabel(w, h), w, h, 256), true));
  };
  cbox(u0, v0, 0, 5, 4, 4, true);
  cbox(u0 + 5.2, v0 + 1, 0, 3.6, 3.6, 3.2, false);
  cbox(u0 + 0.8, v0 + 0.5, 4, 3.6, 3, 3, false);
}

// ------------------------------------------------------------------ a live thread

const NOTIFICATIONS = [
  (n: number) => `♥ ${n} likes`,
  (n: number) => `↻ ${Math.round(n / 4)} reposts`,
  (n: number) => `+${Math.round(n / 9)} followers`,
  () => `“this changed my life”`,
  (n: number) => `♥ ${n + 37} likes`,
  () => `“saving this”`,
  (n: number) => `${Math.round(n / 6)} replies`,
  () => `“ratio”`,
];

/**
 * While a thread is live the phone on the nightstand buzzes in short bursts
 * with its screen lit, and notifications pop up above it. Returns the
 * per-frame update.
 */
function threadReaction(host: SceneHost): (thread: RoomData["thread"], f: FrameInfo) => void {
  const phone = host.root.group.getObjectByName("room-phone") as THREE.Mesh | undefined;
  const glass = host.root.group.getObjectByName("room-phone-screen") as THREE.Mesh | undefined;
  const glassMat = glass?.material as THREE.MeshBasicMaterial | undefined;
  const idle = glassMat?.color.clone();
  if (glassMat) glassMat.toneMapped = false;
  const base = phone ? { p: phone.position.clone(), r: phone.rotation.z } : null;
  const glassBase = glass ? glass.position.clone() : null;
  const at = { u: 2.95, v: 25.6, z: NIGHTSTAND.h + 0.4 };
  const light = new THREE.PointLight("#ff8fd0", 0, 9, 2);
  light.position.set(at.u, at.z + 1.2, at.v);
  host.root.group.add(light);
  const labels: SceneLabel[] = Array.from({ length: 4 }, () => {
    const label = host.label("room-notif");
    label.at(at.u, at.v, at.z + 1.4);
    label.show(false);
    return label;
  });
  let count = 0;
  let shown = -1;
  let likes = 120;
  let wasLive = false;

  return (thread, f) => {
    const live = thread.live;
    if (live && !wasLive) {
      count = 0;
      shown = -1;
      likes = 120;
    }
    wasLive = live;
    // Buzz: three quick bursts every 1.6 seconds.
    const cycle = f.t % 1.6;
    const buzzing = live && !f.reducedMotion && cycle < 0.51 && cycle % 0.17 < 0.12;
    const jitter = buzzing ? Math.sin(f.t * 120) * 0.09 : 0;
    if (phone && base) {
      phone.position.set(base.p.x + jitter, base.p.y, base.p.z + jitter * 0.6);
      phone.rotation.z = base.r + jitter * 0.6;
    }
    if (glass && glassBase) glass.position.set(glassBase.x + jitter, glassBase.y, glassBase.z + jitter * 0.6);
    if (glassMat && idle) {
      if (live) glassMat.color.set(f.reducedMotion || Math.sin(f.t * 6) > 0 ? "#ffffff" : "#ffb3dc");
      else glassMat.color.copy(idle);
    }
    light.intensity = live ? (f.reducedMotion ? 10 : 8 + 4 * Math.sin(f.t * 6)) : 0;

    // Notifications: a new one every 0.9 seconds, each rising and fading.
    if (!live) {
      if (shown !== -2) labels.forEach((l) => l.show(false));
      shown = -2;
      return;
    }
    const step = Math.floor(f.t / 0.9);
    if (step === shown) return;
    shown = step;
    likes += 40 + ((step * 37) % 90);
    const label = labels[count % labels.length]!;
    const text = NOTIFICATIONS[count % NOTIFICATIONS.length]!(likes);
    count++;
    label.el.innerHTML = "";
    const chip = document.createElement("span");
    chip.className = "room-notif-chip";
    if (f.reducedMotion) chip.dataset.still = "true";
    chip.textContent = text;
    label.el.appendChild(chip);
    label.show(true);
  };
}

/** A banner across the top of the monitor while a thread is live: the post going viral. */
function drawThreadBanner(ctx: CanvasRenderingContext2D, w: number, h: number, left: number) {
  const bh = h * 0.16;
  const y = h * 0.16;
  const x = w * 0.24;
  const bw = w * 0.72;
  const g = ctx.createLinearGradient(x, 0, x + bw, 0);
  g.addColorStop(0, "#ff4f8b");
  g.addColorStop(1, "#ff9a3d");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y, bw, bh, bh * 0.3);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 ${bh * 0.42}px "Nunito Variable", Nunito, system-ui, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillText("Your thread is going viral", x + bh * 0.35, y + bh * 0.42);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(x + bh * 0.35, y + bh * 0.78, bw - bh * 0.7, bh * 0.08);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x + bh * 0.35, y + bh * 0.78, (bw - bh * 0.7) * Math.max(0, Math.min(1, left)), bh * 0.08);
}
