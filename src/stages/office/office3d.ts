/**
 * The startup's office in lit low-poly 3D, built from the shared kit: a loft
 * with polished concrete, a brick wall and big factory windows. The room is
 * built once; the furniture is rebuilt when the player buys something, the
 * team pods when a hire changes a team, and the investor comes and goes with
 * the funding offer.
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
  desk,
  glow,
  keepInLight,
  keyboard,
  lookFor,
  mat,
  monitor,
  person,
  plant,
  printed,
  roomShell,
  svgTexture,
  unlit,
} from "../../scene3d";
import type { FrameInfo, Look, SceneHost, SceneHostOptions, SceneLabel, SceneUpdate } from "../../scene3d";
import {
  BRAND,
  bookedArt,
  boxLabelArt,
  drawBrick,
  drawCertificate,
  drawConcrete,
  drawEmployeeScreen,
  drawFounderScreen,
  drawLogoSign,
  drawNeon,
  drawPaperSign,
  drawSlide,
  drawWhiteboard,
  skylineArt,
} from "./art";
import {
  CAMERA, COFFEE, COOLER, DUCT, FOUNDER_CHAIR, FOUNDER_DESK, GPUS, INVESTOR, MEETING, PING_PONG, PLANTS, POD, PODS, ROOM, SERVERS, WALL, WINDOWS,
} from "./layout";
import type { WallSpot } from "./layout";

/** What the office shows. */
export interface OfficeData {
  /** Ids of the equipment and lifestyle items owned. */
  owned: readonly string[];
  /** Employees per contract, in contract order. */
  teams: readonly number[];
  /** Each team's short name, for its counter. */
  teamNames: readonly string[];
  /** True while a contract is worked by hand. */
  working: boolean;
  progress: number;
  /** The contract worked by hand, shown on the founder's screen. */
  contract: string;
  /** What it pays, formatted. */
  payout: string;
  /** True while an investor's offer is up. */
  investor: boolean;
}

export const OFFICE_OPTIONS: SceneHostOptions = {
  camera: { bounds: { min: [-1.2, -1.2, -1.4], max: [ROOM.u, ROOM.v, ROOM.wall] }, elevation: CAMERA.elevation, azimuth: CAMERA.azimuth, padding: 0.02, sway: CAMERA.sway },
  lights: { keyFrom: [30, 120, 110], fillFrom: [160, 40, 50], sky: "#eef3ff", ground: "#8a8478" },
  background: "#1b1f2a",
  exposure: 1.2,
  bloom: 0.3,
};

type Ticker = (f: FrameInfo) => void;

/** Pixels per room unit for painted signs: sharp even when zoomed in on a phone. */
const SIGN_PX = 52;

/**
 * A texture with words, painted with Canvas 2D in the game's font. It is
 * painted at once and again when the font has loaded, so the words never stay
 * in a fallback font of another width.
 */
function signTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const px = Math.min(1536, Math.round(w * SIGN_PX));
  const tex = new LiveTexture(px, Math.round((px * h) / w));
  tex.draw(draw);
  void document.fonts?.load(`900 32px "Nunito Variable"`).then(() => tex.draw(draw));
  return tex.texture;
}

/** A spot's face on its wall, as `pic` takes it: corner along the wall, top, width and height, inset by `inset`. */
function face(spot: WallSpot, inset = 0) {
  const w = spot.a1 - spot.a0 - inset * 2;
  const h = spot.z1 - spot.z0 - inset * 2;
  // "L" pictures start at their low-u corner; "R" pictures at their high-v corner.
  const a = spot.wall === "L" ? spot.a0 + inset : spot.a1 - inset;
  return { a, top: spot.z1 - inset, w, h };
}

/** A box filling a spot from the wall out to `depth`, inset by `inset` (along the wall and in height). */
function spotBox(b: Builder, spot: WallSpot, m: THREE.Material, depth = spot.depth, inset = 0, out = 0, bevel = 0.08) {
  const w = spot.a1 - spot.a0 - inset * 2;
  const h = spot.z1 - spot.z0 - inset * 2;
  if (spot.wall === "L") return b.box(spot.a0 + inset, out, spot.z0 + inset, w, depth - out, h, m, bevel);
  return b.box(out, spot.a0 + inset, spot.z0 + inset, depth - out, w, h, m, bevel);
}

/** Builds the office into the host and returns its per-frame update. */
export function setupOffice(host: SceneHost): SceneUpdate<OfficeData> {
  const b = host.root;
  buildShell(b);
  buildWindows(b);
  buildDucts(b);
  buildWhiteboard(b);

  const furniture = new Rebuildable(host);
  const teams = new Rebuildable(host);
  const investor = new Rebuildable(host);
  const labels: SceneLabel[] = PODS.slice(0, 5).map(([u, v]) => {
    const label = host.label("scene3d-label office-team-count");
    label.at(u, v, 16);
    label.show(false);
    return label;
  });

  // The latest data, read by the founder and his screen.
  let latest: OfficeData | null = null;
  const screen = { last: -1, progress: -1 };

  return (data, f) => {
    latest = data;
    furniture.update(data.owned.join(","), (fb, onFrame) => buildFurniture(fb, new Set(data.owned), onFrame, () => latest, screen));
    if (teams.update(data.teams.join(","), (tb, onFrame) => buildTeams(tb, data.teams, onFrame))) {
      labels.forEach((label, g) => {
        const n = data.teams[g] ?? 0;
        label.el.textContent = `${data.teamNames[g] ?? ""} · ${n}`;
        label.el.style.setProperty("--team", GIG_COLORS[g % GIG_COLORS.length]!);
        // Past a full pod, the counter carries the people not drawn.
        label.show(n > POD.seats);
      });
    }
    investor.update(data.investor ? "in" : "out", (ib, onFrame) => {
      if (data.investor) buildInvestor(ib, onFrame);
    });
    furniture.frame(f);
    teams.frame(f);
    investor.frame(f);
  };
}

// ------------------------------------------------------------------ the room

function buildShell(b: Builder) {
  roomShell(b, {
    size: [ROOM.u, ROOM.v],
    wall: ROOM.wall,
    floorColor: "#b7b9bd",
    wallLeft: ["#d8d0c6", "#c9c0b5"],
    wallRight: ["#eef0f2", "#d5d9e0"],
    trim: "#2a2f40",
  });
  // Polished concrete over the whole floor.
  const floor = canvasTexture(1024, Math.round((1024 * ROOM.v) / ROOM.u), (ctx, w, h) => drawConcrete(ctx, w, h, 5, 4));
  b.pic("T", 0, 0, 0.02, ROOM.u, ROOM.v, new THREE.MeshStandardMaterial({ map: floor, roughness: 0.32, metalness: 0.05 }));
  // Painted brick on the left wall.
  const brick = canvasTexture(1024, Math.round((1024 * ROOM.wall) / ROOM.v), (ctx, w, h) => drawBrick(ctx, w, h, 34));
  b.pic("R", 0.02, ROOM.v, ROOM.wall, ROOM.v, ROOM.wall - 1.2, printed(brick));
}

/** Black steel factory windows on the back wall, with the city behind. */
function buildWindows(b: Builder) {
  const { u0, u1, z0, z1 } = WINDOWS;
  const w = u1 - u0;
  const h = z1 - z0;
  b.pic("L", u0, 0.02, z1, w, h, unlit(svgTexture(skylineArt(w, h), w, h, 1024)));
  const steel = mat("#23262f", { rough: 0.45, metal: 0.4 });
  const panes = 6;
  for (let i = 0; i <= panes; i++) b.box(u0 + (i * w) / panes - 0.3, 0, z0, 0.6, 0.6, h, steel, 0.08);
  for (const z of [z0 - 0.3, z0 + h * 0.36, z1 - 0.3]) b.box(u0 - 0.3, 0, z, w + 0.6, 0.6, 0.6, steel, 0.08);
  for (let i = 0; i < panes; i++) {
    const cu = u0 + ((i + 0.5) * w) / panes;
    b.box(cu - 0.12, 0, z0 + h * 0.36, 0.24, 0.35, h * 0.64, steel, 0.04);
  }
  b.box(u0 - 0.8, 0, z0 - 1, w + 1.6, 1.4, 0.7, mat("#d9dce2", { rough: 0.5 }), 0.1);
  // A soft blind rolled up under the top of the frame.
  const blind = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, w - 0.6, 14), mat("#e9e4da", { rough: 0.85 }));
  blind.rotation.z = Math.PI / 2;
  blind.position.set(u0 + w / 2, z1 - 0.75, 0.75);
  b.add(blind);
  // Daylight through the glass, kept in light quality so the room is not flat.
  const sun = keepInLight(new THREE.PointLight("#ffd9b0", 30, 70, 1.6));
  sun.position.set((u0 + u1) / 2, (z0 + z1) / 2, 14);
  b.group.add(sun);
}

/**
 * A silver duct along the top of both walls: the loft look. It hangs high and
 * close to the wall on straps from above, so it never passes in front of
 * anything hung on the walls.
 */
function buildDucts(b: Builder) {
  const metal = mat("#c3c8d0", { metal: 0.75, rough: 0.35 });
  const dark = mat("#5a6070", { metal: 0.5, rough: 0.4 });
  const { z, r, off } = DUCT;
  const duct = (len: number, along: "u" | "v") => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len + 1.2, 20), metal);
    if (along === "u") {
      m.rotation.z = Math.PI / 2;
      m.position.set(len / 2 - 0.6, z, off);
    } else {
      m.rotation.x = Math.PI / 2;
      m.position.set(off, z, len / 2 - 0.6);
    }
    b.add(m);
    for (let k = 8; k < len; k += 14) {
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.12, r + 0.12, 0.35, 20), dark);
      ring.rotation.copy(m.rotation);
      if (along === "u") ring.position.set(k, z, off);
      else ring.position.set(off, z, k);
      b.add(ring);
      // A strap from the ring up to the top of the wall.
      if (along === "u") b.box(k - 0.15, 0, z, 0.3, off + 0.1, ROOM.wall - z, dark, 0.02);
      else b.box(0, k - 0.15, z, off + 0.1, 0.3, ROOM.wall - z, dark, 0.02);
    }
  };
  duct(ROOM.u, "u");
  duct(ROOM.v, "v");
}

/** The whiteboard on the brick wall: an aluminium frame, a pen tray, three pens. */
function buildWhiteboard(b: Builder) {
  const spot = WALL.whiteboard;
  const frame = mat("#b8bfcc", { metal: 0.6, rough: 0.35 });
  const board = { ...spot, z0: spot.z0 + 0.8 };
  spotBox(b, board, frame, 0.5, 0, 0, 0.1);
  const f = face(board, 0.4);
  b.pic("R", 0.55, f.a, f.top, f.w, f.h, printed(signTexture(f.w, f.h, drawWhiteboard)));
  // The tray along the bottom, sticking out.
  b.box(0, spot.a0 + 1, spot.z0 + 0.4, spot.depth, spot.a1 - spot.a0 - 2, 0.4, frame, 0.08);
  ["#e2405a", "#2457b8", "#2a2f40"].forEach((c, i) => {
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.6, 10), mat(c));
    pen.rotation.x = Math.PI / 2;
    pen.position.set(0.8, spot.z0 + 0.96, spot.a0 + 3 + i * 1.2);
    b.add(pen);
  });
}

// ------------------------------------------------------------------ furniture

function buildFurniture(
  b: Builder,
  own: Set<string>,
  onFrame: (fn: Ticker) => void,
  latest: () => OfficeData | null,
  screen: { last: number; progress: number },
) {
  buildFounder(b, own, onFrame, latest, screen);
  buildWifi(b, own.has("wifi"), onFrame);
  if (own.has("coffee-bar")) buildCoffeeBar(b);
  else buildWaterCooler(b);
  if (own.has("servers")) buildServers(b, onFrame);
  if (own.has("meeting-room")) buildMeetingRoom(b, onFrame);
  else buildBeanbags(b);
  if (own.has("gpu-cluster")) buildGpuCluster(b, onFrame);

  // The company ladder: certificate, logo, ping-pong table, neon sign.
  if (own.has("friends-family")) buildCertificate(b);
  if (own.has("seed")) {
    buildLogo(b);
    PLANTS.slice(1).forEach(([u, v]) => b.place(plant("#2a2f40").group, u, v));
  } else {
    buildPaperSign(b);
  }
  b.place(plant().group, PLANTS[0]![0], PLANTS[0]![1]);
  if (own.has("series-a")) buildPingPong(b);
  else buildMovingBoxes(b);
  if (own.has("series-b")) buildNeon(b);
}

/** The company sign over the founder's desk: a lit panel with the mark and the wordmark, and an LED strip under it. */
function buildLogo(b: Builder) {
  const spot = WALL.logo;
  // A dark panel held a little off the wall by a smaller plate behind it.
  spotBox(b, spot, mat("#0b101d", { rough: 0.5 }), spot.depth - 0.05, 0, 0.12, 0.12);
  spotBox(b, spot, mat("#262e44", { rough: 0.6, metal: 0.3 }), 0.14, 0.6, 0, 0.02);
  const f = face(spot, 0.18);
  // Backlit, but not so bright that the bloom blurs the letters.
  const lit = unlit(signTexture(f.w, f.h, drawLogoSign));
  lit.color.setScalar(0.86);
  b.pic("L", f.a, spot.depth - 0.03, f.top, f.w, f.h, lit);
  b.box(spot.a0 + 0.6, 0.3, spot.z0, spot.a1 - spot.a0 - 1.2, spot.depth - 0.3, 0.14, glow(BRAND.mint, 2.2), 0.03);
  // Light on the wall around it.
  const wash = new THREE.PointLight("#c8fff0", 12, 16, 2);
  wash.position.set((spot.a0 + spot.a1) / 2, spot.z0 - 1.2, 3.5);
  b.group.add(wash);
}

/** Before the logo: the working name on a sheet of printer paper, taped up a little crooked. */
function buildPaperSign(b: Builder) {
  const f = face(WALL.paperSign, 0.25);
  const sheet = b.pic("L", f.a, 0.05, f.top, f.w, f.h, printed(signTexture(f.w, f.h, drawPaperSign)));
  sheet.rotation.z = -0.025;
}

/** The framed certificate of incorporation: walnut frame, gold lip, cream paper. */
function buildCertificate(b: Builder) {
  const spot = WALL.certificate;
  spotBox(b, spot, mat("#4a3326", { rough: 0.45 }), spot.depth, 0, 0, 0.08);
  spotBox(b, spot, mat("#c9a24a", { metal: 0.7, rough: 0.3 }), spot.depth + 0.02, 0.45, 0, 0.03);
  const f = face(spot, 0.55);
  b.pic("L", f.a, spot.depth + 0.04, f.top, f.w, f.h, printed(signTexture(f.w, f.h, drawCertificate)));
}

/** The DISRUPT neon on a smoked acrylic panel, held off the brick by four standoffs. */
function buildNeon(b: Builder) {
  const spot = WALL.neon;
  const f = face(spot);
  b.pic("R", spot.depth - 0.05, f.a, f.top, f.w, f.h, new THREE.MeshBasicMaterial({ map: signTexture(f.w, f.h, drawNeon), transparent: true, toneMapped: false }));
  const steel = mat("#c9ced8", { metal: 0.8, rough: 0.25 });
  for (const v of [spot.a0 + 0.9, spot.a1 - 0.9]) for (const z of [spot.z0 + 0.9, spot.z1 - 0.9]) {
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, spot.depth, 10), steel);
    pin.rotation.z = Math.PI / 2;
    pin.position.set(spot.depth / 2, z, v);
    b.add(pin, false);
  }
  const pink = new THREE.PointLight("#ff6fd8", 30, 26, 2);
  pink.position.set(3.5, (spot.z0 + spot.z1) / 2, (spot.a0 + spot.a1) / 2);
  b.group.add(pink);
}

/** The founder's desk against the back wall: his screen, his gaming chair, him. */
function buildFounder(
  b: Builder,
  own: Set<string>,
  onFrame: (fn: Ticker) => void,
  latest: () => OfficeData | null,
  screen: { last: number; progress: number },
) {
  const T = FOUNDER_DESK.h;
  const u = FOUNDER_DESK.u;
  // A rug in the brand's colours marks the founder's corner.
  const rw = FOUNDER_DESK.width + 2;
  const rl = 17;
  const rug = canvasTexture(512, Math.round((512 * rl) / rw), (ctx, w, h) => {
    ctx.fillStyle = "#26304a";
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 18);
    ctx.fill();
    ctx.strokeStyle = BRAND.mintDeep;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(22, 22, w - 44, h - 44, 10);
    ctx.stroke();
  });
  b.pic("T", u - rw / 2, 0.6, 0.04, rw, rl, printed(rug, true));
  b.place(desk({ width: FOUNDER_DESK.width, depth: FOUNDER_DESK.depth, height: T, style: "wood" }).group, u, 0);
  const main = monitor({ width: 9.4, height: 5.8, lift: 1.8 });
  b.place(main.group, u, FOUNDER_DESK.monitorV, T);
  screen.last = -1;
  onFrame((f) => {
    const d = latest();
    if (!d) return;
    const moved = Math.abs(d.progress - screen.progress) > 0.01;
    if (f.t - screen.last < 0.12 && !moved && screen.last >= 0) return;
    screen.last = f.t;
    screen.progress = d.progress;
    main.screen.draw((ctx, w, h) => drawFounderScreen(ctx, w, h, { t: f.t, working: d.working, progress: d.progress, contract: d.contract, payout: d.payout }));
    if (main.light) main.light.intensity = d.working ? 18 + 3 * Math.sin(f.t * 2.3) : 12;
  });
  const keys = keyboard(true);
  b.place(keys.group, u - 0.4, 5.3, T);
  onFrame(keys.frame);
  // A laptop, a mug and a phone.
  const alu = mat("#c3c8d4", { metal: 0.7, rough: 0.3 });
  b.box(u + 5.6, 2.2, T, 3.6, 2.6, 0.22, alu, 0.08);
  b.box(u + 5.6, 2.05, T + 0.2, 3.6, 0.18, 2.6, alu, 0.06);
  b.pic("L", u + 5.9, 2.25, T + 2.6, 3, 2.1, glow("#4f9dff", 0.9));
  b.lathe(u - 7, 4.6, T, [[0, 0], [0.55, 0], [0.6, 0.1], [0.6, 1.3], [0.52, 1.3], [0.52, 0.15], [0, 0.15]], mat("#3ecf8e", { rough: 0.3 }), 24);
  b.box(u - 8.5, 1.6, T, 1.1, 2, 0.12, mat("#1d2130"), 0.05);
  b.place(chair(true).group, FOUNDER_CHAIR.u, FOUNDER_CHAIR.v, 0, Math.PI);
  const hero = person(HERO);
  b.place(hero.group, FOUNDER_CHAIR.u, FOUNDER_CHAIR.v, 0, Math.PI);
  onFrame((f) => {
    hero.setTyping(latest()?.working ?? false);
    hero.frame(f);
  });
  // Before the mesh Wi-Fi: a cheap router on the floor under the desk, cables everywhere.
  if (!own.has("wifi")) {
    b.box(u + 6, 1, 0, 3, 2, 0.8, mat("#f2efe9", { rough: 0.5 }), 0.2);
    b.limb([u + 6.5, 1.4, 0.8], [u + 6.2, 1.6, 3.2], 0.1, mat("#f2efe9"));
    b.tube([[u + 7.5, 2.5, 0.1], [u + 12, 6, 0.1], [u + 9, 9, 0.1], [u + 14, 12, 0.1]], 0.12, mat("#2a2f40", { rough: 0.6 }));
  }
}

/** Mesh Wi-Fi pucks high on the walls, with pulsing rings. */
function buildWifi(b: Builder, owned: boolean, onFrame: (fn: Ticker) => void) {
  if (!owned) return;
  const rings: THREE.MeshStandardMaterial[] = [];
  const puck = (spot: WallSpot) => {
    const g = new THREE.Group();
    const r = (spot.a1 - spot.a0) / 2;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, spot.depth - 0.05, 28), mat("#f4f5f7", { rough: 0.35 }));
    const ringMat = new THREE.MeshStandardMaterial({ color: "#4f9dff", emissive: "#4f9dff", emissiveIntensity: 2 });
    rings.push(ringMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.6, r * 0.08, 8, 28), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = (spot.depth - 0.05) / 2;
    g.add(body, ring);
    // Stand the disc on the wall, facing out.
    const a = (spot.a0 + spot.a1) / 2;
    const z = (spot.z0 + spot.z1) / 2;
    const out = (spot.depth - 0.05) / 2 + 0.02;
    if (spot.wall === "R") {
      g.rotation.z = -Math.PI / 2;
      g.position.set(out, z, a);
    } else {
      g.rotation.x = Math.PI / 2;
      g.position.set(a, z, out);
    }
    b.add(g);
  };
  puck(WALL.puckMeeting);
  puck(WALL.puckRack);
  puck(WALL.puckBoard);
  onFrame(({ t, reducedMotion }) => rings.forEach((m, i) => (m.emissiveIntensity = reducedMotion ? 2 : 1.3 + Math.sin(t * 2 + i * 1.7) * 0.9)));
}

function buildWaterCooler(b: Builder) {
  const { u, v } = COOLER;
  b.box(u - 1.6, v - 1.6, 0, 3.2, 3.2, 8, mat("#e9ecf3", { rough: 0.4 }), 0.3);
  const water = new THREE.MeshStandardMaterial({ color: "#8cc4ff", transparent: true, opacity: 0.55, roughness: 0.1 });
  b.lathe(u, v, 8, [[0, 0], [1.3, 0.2], [1.4, 3], [0.9, 3.8], [0.4, 4.2], [0, 4.2]], water, 20);
  b.box(u - 0.8, v + 1.55, 5, 1.6, 0.3, 0.6, mat("#4f9dff"), 0.08);
  for (let k = 0; k < 3; k++) b.lathe(u - 4 + k * 0.1, v + 0.5, 0, [[0, 0], [0.4, 0], [0.55, 1.1], [0, 1.1]], mat("#f4f1ea", { rough: 0.6 }), 12);
}

/** The coffee bar under the windows: espresso machine, oat milk, cups. */
function buildCoffeeBar(b: Builder) {
  const { u0, u1, v0, v1, h } = COFFEE;
  b.box(u0, v0, 0, u1 - u0, v1 - v0, h - 0.5, mat("#2d3142", { rough: 0.5 }), 0.15);
  b.box(u0 - 0.3, v0, h - 0.5, u1 - u0 + 0.6, v1 - v0 + 0.4, 0.5, mat("#efece6", { rough: 0.25, metal: 0.05 }), 0.12);
  for (let u = u0 + 0.4; u < u1 - 4; u += 6) b.box(u, v1 - 0.05, 1.2, 5.4, 0.15, h - 2.6, mat("#3a3f52", { rough: 0.45 }), 0.08);
  // The espresso machine.
  const eu = u0 + 3;
  const steel = mat("#c9ced8", { metal: 0.8, rough: 0.25 });
  b.box(eu, v0 + 0.6, h, 6, 4, 5, steel, 0.3);
  b.box(eu, v0 + 0.6, h + 5, 6, 4, 0.4, mat("#9aa3b5", { metal: 0.6, rough: 0.4 }), 0.1);
  for (const du of [1.5, 4.5]) {
    b.cyl(eu + du, v0 + 4.8, h + 2.8, 0.55, 0.6, mat("#3a3f52", { metal: 0.7, rough: 0.3 }));
    b.limb([eu + du, v0 + 4.8, h + 3.1], [eu + du, v0 + 6.2, h + 3], 0.15, mat(COLORS.darker));
    b.lathe(eu + du, v0 + 4.8, h, [[0, 0], [0.4, 0], [0.5, 0.9], [0.45, 0.9], [0.35, 0.1], [0, 0.1]], mat("#ffffff", { rough: 0.25 }));
  }
  b.box(eu + 1.2, v0 + 4.55, h + 4.1, 3.6, 0.1, 0.5, glow("#3ecf8e", 1.2), 0.04);
  // Oat milk cartons, a stack of cups, a grinder, a menu board.
  for (let k = 0; k < 3; k++) {
    b.box(u0 + 11 + k * 1.7, v0 + 1.2, h, 1.4, 1.4, 3.2, mat(k === 1 ? "#f5e6c4" : "#e8d6a8", { rough: 0.6 }), 0.1);
    b.cyl(u0 + 11.7 + k * 1.7, v0 + 1.9, h + 3.2, 0.25, 0.35, mat("#3aa86b"), 10);
  }
  for (let k = 0; k < 4; k++) b.lathe(u0 + 17, v0 + 2.5, h + k * 0.5, [[0.4, 0], [0.55, 1.1], [0.5, 1.1], [0.35, 0.05]], mat("#f4f1ea", { rough: 0.5 }), 14);
  b.cyl(u0 + 20.5, v0 + 2.2, h, 1, 3.2, mat("#1d2130", { rough: 0.3, metal: 0.5 }), 16);
  b.cyl(u0 + 20.5, v0 + 2.2, h + 3.2, 0.9, 2, new THREE.MeshStandardMaterial({ color: "#6b4a2a", transparent: true, opacity: 0.75 }), 16, 1.2);
  // Two stools.
  for (const su of [u0 + 8, u0 + 15]) {
    b.cyl(su, v1 + 3, 0, 1.3, 0.3, mat("#2a2f40", { metal: 0.5 }), 20);
    b.cyl(su, v1 + 3, 0.3, 0.2, 6, mat("#a6adbb", { metal: 0.8, rough: 0.3 }), 10);
    b.cyl(su, v1 + 3, 6.3, 1.4, 0.7, mat(COLORS.wood, { rough: 0.5 }), 20);
  }
}

/** A server rack against the left wall, its lights blinking. */
function buildServers(b: Builder, onFrame: (fn: Ticker) => void) {
  const { v0, v1, depth: D, h: H } = SERVERS;
  const shell = mat("#1d2130", { rough: 0.35, metal: 0.5 });
  b.box(0, v0, 0, D, v1 - v0, H, shell, 0.2);
  b.box(D - 0.1, v0 + 0.4, 0.6, 0.3, v1 - v0 - 0.8, H - 1.2, mat("#121624", { rough: 0.4 }), 0.05);
  const leds: THREE.MeshStandardMaterial[] = [];
  const colors = ["#3ecf8e", "#4f9dff", "#f5b83d"];
  for (let r = 0; r < 9; r++) {
    const z = 1.6 + r * 2;
    b.box(D + 0.15, v0 + 0.8, z, 0.2, v1 - v0 - 1.6, 1.5, mat("#2a3044", { metal: 0.6, rough: 0.35 }), 0.06);
    for (let k = 0; k < 4; k++) {
      const m = new THREE.MeshStandardMaterial({ color: colors[(r + k) % 3], emissive: colors[(r + k) % 3], emissiveIntensity: 2 });
      leds.push(m);
      const led = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.3), m);
      led.position.set(D + 0.4, z + 0.75, v1 - 1.4 - k * 0.7);
      b.add(led, false);
    }
  }
  const light = new THREE.PointLight("#4f9dff", 10, 14, 2);
  light.position.set(D + 3, H * 0.5, (v0 + v1) / 2);
  b.group.add(light);
  onFrame(({ t, reducedMotion }) =>
    leds.forEach((m, i) => (m.emissiveIntensity = reducedMotion || Math.sin(t * (2 + (i % 5) * 0.7) + i * 1.3) > -0.2 ? 2.4 : 0.15)),
  );
}

/** The GPU cluster: three cabinets of glowing fans, warming the corner. */
function buildGpuCluster(b: Builder, onFrame: (fn: Ticker) => void) {
  const { v0, v1, depth: D, h: H } = GPUS;
  const n = 3;
  const cw = (v1 - v0) / n;
  const fans: THREE.Mesh[] = [];
  const ringMat = new THREE.MeshStandardMaterial({ color: "#ff8a4c", emissive: "#ff8a4c", emissiveIntensity: 1.6 });
  for (let i = 0; i < n; i++) {
    const cv = v0 + i * cw;
    b.box(0, cv + 0.2, 0, D, cw - 0.4, H, mat("#262a38", { rough: 0.35, metal: 0.5 }), 0.2);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const z = 2.4 + r * 3.6;
        const vv = cv + 1.6 + c * 2.6;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.1, 8, 24), ringMat);
        ring.rotation.y = Math.PI / 2;
        ring.position.set(D + 0.05, z, vv);
        b.add(ring, false);
        const fan = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 7), mat("#151926", { flat: true }));
        fan.rotation.z = Math.PI / 2;
        fan.position.set(D + 0.02, z, vv);
        b.add(fan, false);
        fans.push(fan);
      }
    }
    b.box(D - 0.1, cv + 0.6, H - 1.2, 0.3, cw - 1.2, 0.3, glow("#3ecf8e", 2), 0.05);
  }
  // A desk fan aimed at the cluster, losing.
  const fu = D + 6;
  const fv = v1 - 3;
  b.cyl(fu, fv, 0, 1.2, 0.3, mat("#e9ecf3"), 20);
  b.cyl(fu, fv, 0.3, 0.18, 5, mat("#e9ecf3"), 10);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.6, 24), mat("#e9ecf3", { rough: 0.4 }));
  head.rotation.z = Math.PI / 2;
  head.position.set(fu, 6.2, fv);
  b.add(head);
  const heat = new THREE.PointLight("#ff8a4c", 22, 20, 2);
  heat.position.set(D + 4, H * 0.6, (v0 + v1) / 2);
  b.group.add(heat);
  onFrame(({ t, reducedMotion }) => {
    fans.forEach((f, i) => (f.rotation.x = reducedMotion ? i : t * 10 + i));
    if (!reducedMotion) heat.intensity = 20 + Math.sin(t * 1.3) * 4;
  });
}

/** The glass meeting room in the back corner, always booked. */
function buildMeetingRoom(b: Builder, onFrame: (fn: Ticker) => void) {
  const { u1, v1, h } = MEETING;
  const frame = mat("#23262f", { rough: 0.45, metal: 0.4 });
  const glass = new THREE.MeshStandardMaterial({ color: "#bfd8ff", transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false });
  // Front wall (along u at v1) and side wall (along v at u1), with a door gap.
  const pane = (u: number, v: number, w: number, d: number) => (b.box(u, v, 0.1, w, d, h - 0.2, glass, 0.02).castShadow = false);
  pane(0, v1 - 0.15, u1 - 6, 0.3);
  pane(u1 - 0.15, 0, 0.3, v1);
  b.box(0, v1 - 0.3, h - 0.3, u1, 0.6, 0.6, frame, 0.05);
  b.box(u1 - 0.3, 0, h - 0.3, 0.6, v1, 0.6, frame, 0.05);
  for (const u of [u1 - 6.3, u1 - 0.3]) b.box(u, v1 - 0.3, 0, 0.6, 0.6, h, frame, 0.05);
  b.box(u1 - 0.3, v1 / 2, 0, 0.6, 0.6, h, frame, 0.05);
  // A frosted band so the glass reads as glass.
  const frost = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, roughness: 0.6, depthWrite: false });
  b.box(0, v1 - 0.2, 8, u1 - 6.3, 0.4, 1.2, frost, 0.02).castShadow = false;
  b.box(u1 - 0.2, 0, 8, 0.4, v1, 1.2, frost, 0.02).castShadow = false;
  b.pic("L", u1 - 5.2, v1 + 0.2, 15, 4, 1.4, printed(svgTexture(bookedArt(4, 1.4), 4, 1.4, 256)));
  // Table, chairs, a TV with the quarterly slide, and a meeting that never ends.
  b.box(4, 5, 6.4, 11, 8, 0.5, mat(COLORS.white, { rough: 0.4 }), 0.25);
  b.cyl(9.5, 9, 0, 0.5, 6.4, mat("#3a3f52", { metal: 0.6 }), 12);
  b.cyl(9.5, 9, 0, 2.6, 0.3, mat("#3a3f52", { metal: 0.6 }), 20);
  // The TV hangs high, so it is seen over the glass.
  const tv = WALL.meetingTv;
  spotBox(b, tv, mat(COLORS.darker), tv.depth, 0, 0, 0.1);
  const screen = face(tv, 0.3);
  b.pic("R", tv.depth + 0.02, screen.a, screen.top, screen.w, screen.h, unlit(signTexture(screen.w, screen.h, drawSlide)));
  b.place(chair(false, "#5a6274").group, 6.6, 16.4, 0, Math.PI);
  b.place(chair(false, "#5a6274").group, 12.6, 16.4, 0, Math.PI);
  const left = person(lookFor(31));
  b.place(left.group, 6.6, 16.4, 0, Math.PI);
  const right = person(lookFor(17));
  b.place(right.group, 12.6, 16.4, 0, Math.PI);
  const presenter = person(lookFor(5), "stand");
  b.place(presenter.group, 17.5, 7, 0, -Math.PI / 2 + 0.5);
  onFrame((f) => {
    left.frame(f);
    right.frame(f);
    presenter.frame(f);
  });
}

function buildBeanbags(b: Builder) {
  const bag = (u: number, v: number, color: string) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(3, 20, 14), mat(color, { rough: 0.95 }));
    m.scale.set(1, 0.6, 1);
    m.position.set(u, 1.6, v);
    b.add(m);
  };
  bag(6, 8, "#e2557a");
  bag(13, 5.5, "#4f9dff");
}

function buildPingPong(b: Builder) {
  const { u, v } = PING_PONG;
  const w = 15.2;
  const l = 27.4;
  const u0 = u - w / 2;
  const v0 = v - l / 2;
  const leg = mat("#2a2f40", { metal: 0.5, rough: 0.4 });
  for (const [lu, lv] of [[u0 + 1.5, v0 + 3], [u0 + w - 2.1, v0 + 3], [u0 + 1.5, v0 + l - 3.6], [u0 + w - 2.1, v0 + l - 3.6]] as const) b.box(lu, lv, 0, 0.6, 0.6, 7, leg, 0.1);
  b.box(u0, v0, 7, w, l, 0.5, mat("#1f6f5c", { rough: 0.45 }), 0.12);
  const line = mat("#ffffff", { rough: 0.5 });
  b.box(u - 0.1, v0 + 0.2, 7.5, 0.2, l - 0.4, 0.02, line, 0);
  b.box(u0 + 0.1, v0 + 0.1, 7.5, w - 0.2, 0.25, 0.02, line, 0);
  b.box(u0 + 0.1, v0 + l - 0.35, 7.5, w - 0.2, 0.25, 0.02, line, 0);
  // The net.
  b.box(u0 - 0.4, v - 0.08, 7.5, w + 0.8, 0.16, 1.5, new THREE.MeshStandardMaterial({ color: "#f4f5f7", transparent: true, opacity: 0.75 }), 0.02).castShadow = false;
  // Two paddles and a ball, nobody playing.
  for (const [pu, pv, c] of [[u - 4, v - 8, "#e2405a"], [u + 3, v + 9, "#1d2130"]] as const) {
    b.cyl(pu, pv, 7.5, 1.4, 0.15, mat(c, { rough: 0.6 }), 20);
    b.box(pu - 0.3, pv + 1.2, 7.5, 0.6, 1.8, 0.3, mat(COLORS.woodLight), 0.1);
  }
  b.sphere(u + 2, v - 4, 7.9, 0.35, mat("#ffffff", { rough: 0.3 }), 12);
}

/** Boxes still packed from the bedroom, where the ping-pong table will go. */
function buildMovingBoxes(b: Builder) {
  const card = mat("#c99a62", { rough: 0.9 });
  const tape = mat("#e8d6b0", { rough: 0.6 });
  const cbox = (u: number, v: number, z: number, w: number, d: number, h: number, yaw: number, label: boolean) => {
    const g = new Builder();
    g.box(-w / 2, -d / 2, 0, w, d, h, card, 0.08);
    g.box(-w / 2 - 0.02, -0.4, h - 0.02, w + 0.04, 0.8, 0.06, tape, 0.01);
    if (label) g.pic("L", -w / 2 + 0.4, d / 2 + 0.01, h - 0.6, w - 0.8, 1.6, printed(svgTexture(boxLabelArt(w - 0.8, 1.6), w - 0.8, 1.6, 256)));
    b.place(g.group, u, v, z, yaw);
  };
  const { u, v } = PING_PONG;
  cbox(u - 3, v + 4, 0, 5.4, 4.4, 4.2, 0.1, true);
  cbox(u + 3.4, v + 3, 0, 4, 4, 3.4, -0.25, false);
  cbox(u - 2.6, v + 4.2, 4.2, 4, 3.4, 3, 0.3, false);
  cbox(u + 1, v - 4, 0, 4.6, 4, 3.6, 0.05, true);
}

// ------------------------------------------------------------------ teams

/** A plain task chair for the team desks (lighter than the founder's). */
function taskChair(b: Builder, u: number, v: number, yaw: number, color: string, pushedIn: boolean) {
  const g = new Builder();
  const black = mat("#2a2f40", { rough: 0.45, metal: 0.3 });
  g.cyl(0, -0.4, 0.1, 2.1, 0.35, black, 5);
  g.cyl(0, -0.4, 0.45, 0.25, 4, mat("#a6adbb", { metal: 0.7, rough: 0.3 }), 10);
  g.box(-2.2, -2.4, 4.5, 4.4, 4.4, 0.9, mat(color, { rough: 0.7 }), 0.35);
  g.box(-2.1, -3.2, 5.6, 4.2, 0.8, 5.6, mat(color, { rough: 0.75 }), 0.35);
  b.place(g.group, u, v, 0, yaw);
  if (pushedIn) g.group.position.z += yaw === 0 ? 2.5 : -2.5;
}

/**
 * One pod per contract with employees: two desks back to back with a divider
 * in the team's colour, and up to four seats. Seats facing the camera fill
 * first; past four, the pod's counter carries the rest.
 */
function buildTeams(b: Builder, counts: readonly number[], onFrame: (fn: Ticker) => void) {
  const people: { frame: Ticker }[] = [];
  counts.forEach((n, g) => {
    if (n <= 0 || g >= 5) return;
    const [pu, pv] = PODS[g]!;
    const color = GIG_COLORS[g % GIG_COLORS.length]!;
    const { deskWidth: DW, deskDepth: DD, deskH: T, seatDu, chairV } = POD;
    // The team's zone: a rug in its colour, so each team reads as one group.
    const rw = DW + 4;
    const rl = chairV * 2 + 6;
    const rug = canvasTexture(256, Math.round((256 * rl) / rw), (ctx, w, h) => {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.3;
      ctx.beginPath();
      ctx.roundRect(4, 4, w - 8, h - 8, 26);
      ctx.fill();
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = 5;
      ctx.strokeStyle = color;
      ctx.stroke();
    });
    b.pic("T", pu - rw / 2, pv - rl / 2, 0.06, rw, rl, printed(rug, true));
    // Two desks back to back: the far one faces -v (its sitters face the camera).
    b.place(desk({ width: DW, depth: DD, height: T, style: "office" }).group, pu, pv, 0, 0);
    b.place(desk({ width: DW, depth: DD, height: T, style: "office" }).group, pu, pv, 0, Math.PI);
    b.box(pu - DW / 2 + 0.4, pv - 0.25, T, DW - 0.8, 0.5, 3.4, mat(color, { rough: 0.6 }), 0.2);
    // The team's flag on the divider.
    b.cyl(pu + DW / 2 - 1.2, pv, T + 3.4, 0.08, 3.6, mat("#a6adbb", { metal: 0.7 }), 8);
    b.box(pu + DW / 2 - 1.15, pv - 0.05, T + 5.4, 2.4, 0.1, 1.6, mat(color, { rough: 0.5 }), 0.03);
    const seats: [number, number, number][] = [
      [pu - seatDu, pv - chairV, 0],
      [pu + seatDu, pv - chairV, 0],
      [pu - seatDu, pv + chairV, Math.PI],
      [pu + seatDu, pv + chairV, Math.PI],
    ];
    seats.forEach(([su, sv, yaw], s) => {
      const taken = s < n;
      const side = yaw === 0 ? -1 : 1;
      taskChair(b, su, sv, yaw, taken ? color : "#5a6274", !taken);
      if (!taken) return;
      const m = monitor({ width: 4.8, height: 3, lift: 1.3, px: 256, glowColor: null });
      m.screen.draw((ctx, w, h) => drawEmployeeScreen(ctx, w, h, color, g * 4 + s));
      b.place(m.group, su, pv + side * 1.2, T, yaw + Math.PI);
      b.box(su - 1.9, pv + side * 3.6 - 0.6, T, 3.8, 1.2, 0.25, mat("#e9ecf3", { rough: 0.4 }), 0.08);
      const worker = person(lookFor(g * 4 + s + 2));
      b.place(worker.group, su, sv, 0, yaw);
      worker.setTyping(true);
      people.push(worker);
    });
  });
  onFrame((f) => people.forEach((p) => p.frame(f)));
}

// ------------------------------------------------------------------ the investor

const INVESTOR_LOOK: Look = { skin: "#f0c09a", hair: "#c9ccd4", top: "#2a2f40", pants: "#23262f", shoes: "#1d2130" };

/** While an offer is up, an investor in a suit waits by the founder's desk. */
function buildInvestor(b: Builder, onFrame: (fn: Ticker) => void) {
  const suit = person(INVESTOR_LOOK, "stand");
  b.place(suit.group, INVESTOR.u, INVESTOR.v, 0, -Math.PI / 2 + 0.4);
  onFrame(suit.frame);
  // A briefcase at his feet.
  b.box(INVESTOR.u + 1.2, INVESTOR.v + 2.6, 0, 3.4, 1, 2.6, mat("#6b4a33", { rough: 0.5 }), 0.2);
  b.box(INVESTOR.u + 2.4, INVESTOR.v + 2.95, 2.6, 1, 0.3, 0.6, mat("#c9a24a", { metal: 0.8 }), 0.1);
}
