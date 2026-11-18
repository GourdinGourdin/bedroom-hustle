/**
 * The World stage's landmarks: the equipment and lifestyle purchases that
 * stand on the globe. They are built deliberately out of scale, like the
 * buildings on a theme-park map, so each one reads at the globe's default
 * zoom: its own silhouette, its own colour, and a small label.
 *
 * Each builder draws in a site's own coordinates (the Builder's u, v on the
 * ground and z up along the globe's surface normal); `globe3d.ts` stands the
 * site on the globe, animates its arrival and pins its label.
 */
import * as THREE from "three";
import { Builder, COLORS, TEXTURE_FONT, canvasTexture, glow, mat } from "../../scene3d";
import type { FrameInfo } from "../../scene3d";
import type { LonLat } from "./geo";

export type Tick = (fn: (f: FrameInfo) => void) => void;

export interface Landmark {
  /** The equipment or lifestyle item's id in the balance. */
  id: string;
  /** The short name on its label. */
  label: string;
  /** Where it stands. Chosen clear of the office cities, market chips and hubs. */
  at: LonLat;
  /** On the sea (yacht, island) rather than on land. */
  sea?: boolean;
  /** Turn about the surface normal, in radians; at 0 its front (+v) faces south, towards the viewer. */
  turn: number;
  /**
   * How far, at most, it leans towards the top of the screen, in degrees.
   * Standing straight out of the globe, a landmark facing the camera is seen
   * from above; leaning it up, like a pop-up on a map, shows its front.
   */
  lean: number;
  /**
   * How far its front edge is from its middle, in scene units: it leans
   * about that edge, so the front stays on the ground, and its label hangs
   * just below it, clear of the landmark and of the market chips above.
   */
  foot: number;
  build(b: Builder, onFrame: Tick): void;
}

const TAU = Math.PI * 2;

// ------------------------------------------------------------------ shared bits

/** A square tower narrowing to the top (a four-sided cylinder turned to face the axes). */
function frustum(b: Builder, z: number, bottom: number, top: number, h: number, m: THREE.Material): THREE.Mesh {
  const mesh = b.cyl(0, 0, z, bottom * Math.SQRT2, h, m, 4, top * Math.SQRT2);
  mesh.rotation.y = Math.PI / 4;
  return mesh;
}

/** A flat-topped cylinder whose roof shows a texture (signs read from above). */
function roofed(b: Builder, u: number, v: number, z: number, r: number, h: number, side: THREE.Material, roof: THREE.Material, seg = 32): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), [side, roof, side]);
  mesh.position.set(u, z + h / 2, v);
  return b.add(mesh);
}

/**
 * The chunk of ground a land landmark stands on, like a diorama's base: a
 * slab of earth narrowing downwards, sunk into the globe, so a leaning
 * landmark never floats.
 */
function chunk(b: Builder, w: number, d: number, top: number, earth: string, rim: string) {
  const g = new THREE.Group();
  g.scale.set(w, 1, d);
  const piece = (y: number, h: number, rTop: number, rBottom: number, color: string) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop * Math.SQRT1_2, rBottom * Math.SQRT1_2, h, 4), mat(color, { flat: true, rough: 0.9 }));
    m.rotation.y = Math.PI / 4;
    m.position.y = y - h / 2;
    g.add(m);
  };
  piece(top, 0.22, 1.0, 0.97, rim);
  piece(top - 0.22, 1.9, 0.97, 0.8, earth);
  b.add(g);
}

/** A tree: a trunk and a low-poly crown. */
function tree(b: Builder, u: number, v: number, z: number, s: number, crown = "#3f9f58") {
  b.cyl(u, v, z, 0.03 * s, 0.22 * s, mat(COLORS.woodDark), 6);
  b.cyl(u, v, z + 0.14 * s, 0.17 * s, 0.4 * s, mat(crown, { flat: true }), 7, 0.0);
}

/** A palm: a curved trunk, drooping fronds and coconuts. */
function palm(b: Builder, u: number, v: number, z: number, h: number, lean: number) {
  const dx = Math.cos(lean);
  const dy = Math.sin(lean);
  const tip: [number, number, number] = [u + dx * h * 0.3, v + dy * h * 0.3, z + h];
  b.tube([[u, v, z], [u + dx * h * 0.06, v + dy * h * 0.06, z + h * 0.5], tip], 0.05, mat("#8a6240", { flat: true }), 10);
  const leaf = mat("#2f9e5c", { flat: true });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * TAU + lean;
    const mid: [number, number, number] = [tip[0] + Math.cos(a) * 0.3, tip[1] + Math.sin(a) * 0.3, tip[2] + 0.08];
    const end: [number, number, number] = [tip[0] + Math.cos(a) * 0.55, tip[1] + Math.sin(a) * 0.55, tip[2] - 0.12];
    b.limb(tip, mid, 0.055, leaf);
    b.limb(mid, end, 0.045, leaf);
  }
  for (let i = 0; i < 3; i++) b.sphere(tip[0] + Math.cos(i * 2.1) * 0.07, tip[1] + Math.sin(i * 2.1) * 0.07, tip[2] - 0.06, 0.05, mat("#6b4a2a"), 8);
}

/**
 * A round sign at (u, v, z) that always turns its face to the viewer, rocking
 * a little, so it is never seen edge-on: the HQ's logo, the plant's warning.
 */
function facingSign(b: Builder, onFrame: Tick, u: number, v: number, z: number, r: number, face: THREE.Texture, rim: THREE.Material) {
  const m = new THREE.MeshStandardMaterial({ map: face, emissive: "#ffffff", emissiveMap: face, emissiveIntensity: 0.18, roughness: 0.35 });
  const coin = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.17, 40), [rim, m, m]);
  coin.rotation.x = Math.PI / 2;
  const pivot = new THREE.Group();
  pivot.position.set(u, z, v);
  pivot.add(coin);
  b.add(pivot);
  const parentQ = new THREE.Quaternion();
  onFrame((f) => {
    pivot.parent?.getWorldQuaternion(parentQ);
    pivot.quaternion.copy(parentQ.invert());
    if (!f.reducedMotion) pivot.rotateY(Math.sin(f.t * 1.2 + u) * 0.3);
  });
}

/** The company's logo: a green disc with a dark "H" in a gold rim, the same mark as the office sign. */
function logoTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#f5b83d";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#3ecf8e";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.42, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#14202b";
    const s = w / 256;
    ctx.fillRect(78 * s, 66 * s, 30 * s, 124 * s);
    ctx.fillRect(148 * s, 66 * s, 30 * s, 124 * s);
    ctx.fillRect(100 * s, 114 * s, 56 * s, 28 * s);
  });
}

/** The radiation sign: black trefoil on yellow, for the plant's roof. */
function trefoilTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx, w, h) => {
    const c = w / 2;
    ctx.fillStyle = "#3a3d44";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#ffd23a";
    ctx.beginPath();
    ctx.arc(c, c, w * 0.47, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#16181d";
    for (let i = 0; i < 3; i++) {
      const a = -Math.PI / 2 + (i * TAU) / 3;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a - 0.52) * w * 0.12, c + Math.sin(a - 0.52) * w * 0.12);
      ctx.arc(c, c, w * 0.38, a - 0.52, a + 0.52);
      ctx.arc(c, c, w * 0.12, a + 0.52, a - 0.52, true);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(c, c, w * 0.075, 0, TAU);
    ctx.fill();
  });
}

/** The helipad: a dark disc with a yellow ring and a white H. */
function helipadTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#2a2f3a";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#ffd23a";
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w * 0.38, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.round(h * 0.5)}px ${TEXTURE_FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("H", w / 2, h / 2 + h * 0.03);
  });
}

// ------------------------------------------------------------------ equipment

/** Data centre in Iceland: a dark server hall on an ice shelf, cyan racks and roof fans. */
function datacentre(b: Builder, onFrame: Tick) {
  chunk(b, 2.7, 1.7, -0.35, "#6f7a8c", "#9aa7b8");
  b.box(-1.35, -0.85, -0.4, 2.7, 1.7, 0.5, mat("#e9f3fc", { rough: 0.55 }), 0.14);
  const hall = mat("#283247", { rough: 0.45, metal: 0.2 });
  b.box(-1.15, -0.55, 0.08, 1.75, 1.1, 0.6, hall, 0.06);
  // Cyan rack lights down the long walls.
  const strip = glow("#47e0ff", 2.2);
  for (let i = 0; i < 7; i++) {
    const u = -1.06 + i * 0.24;
    b.box(u, 0.54, 0.16, 0.1, 0.03, 0.44, strip, 0.01);
    b.box(u, -0.57, 0.16, 0.1, 0.03, 0.44, strip, 0.01);
  }
  // Roof fans, turning.
  const housing = mat("#9aa6b8", { metal: 0.5, rough: 0.35 });
  const blade = mat("#e7edf6", { rough: 0.4 });
  const fans: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const u = -0.85 + i * 0.58;
    b.cyl(u, 0, 0.66, 0.24, 0.1, housing, 20);
    b.cyl(u, 0, 0.72, 0.2, 0.03, mat("#141a26"), 20);
    const fan = new THREE.Group();
    fan.position.set(u, 0.78, 0);
    for (let k = 0; k < 3; k++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.07), blade);
      m.rotation.y = (k * TAU) / 6;
      fan.add(m);
    }
    b.add(fan, false);
    fans.push(fan);
  }
  // A tall rack tower at the end, a grid of blinking lights.
  b.box(0.68, -0.4, 0.08, 0.5, 0.8, 1.3, mat("#1b2232", { rough: 0.4, metal: 0.3 }), 0.05);
  const leds: THREE.MeshStandardMaterial[] = [];
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      const m = glow(col === 1 && row % 2 ? "#3ecf8e" : "#47e0ff", 2.4);
      leds.push(m);
      b.box(0.74 + col * 0.14, 0.39, 0.2 + row * 0.19, 0.1, 0.03, 0.09, m, 0.01);
      b.box(0.74 + col * 0.14, -0.42, 0.2 + row * 0.19, 0.1, 0.03, 0.09, m, 0.01);
    }
  }
  b.cyl(0.93, 0, 1.38, 0.03, 0.35, mat(COLORS.steel, { metal: 0.7, rough: 0.3 }), 8);
  const beacon = glow("#47e0ff", 3);
  b.sphere(0.93, 0, 1.76, 0.07, beacon, 10);
  // Snow on the shelf.
  const snow = mat("#ffffff", { rough: 0.8 });
  for (let i = 0; i < 5; i++) b.sphere(-1.15 + i * 0.5, i % 2 ? 0.72 : -0.72, 0.1, 0.12 + 0.03 * (i % 3), snow, 8);
  onFrame((f) => {
    if (!f.reducedMotion) fans.forEach((fan, i) => (fan.rotation.y = f.t * (4 + i)));
    leds.forEach((m, i) => (m.emissiveIntensity = f.reducedMotion ? 2.2 : 1.2 + 1.8 * (Math.sin(f.t * (3 + (i % 5)) + i * 1.7) > 0 ? 1 : 0)));
    beacon.emissiveIntensity = f.reducedMotion ? 3 : 1.5 + 2.5 * (0.5 + 0.5 * Math.sin(f.t * 3));
  });
}

/** Nuclear plant: two great cooling towers puffing steam, and a reactor with the sign on its roof. */
function reactor(b: Builder, onFrame: Tick) {
  chunk(b, 2.7, 1.9, -0.35, "#9a5a36", "#c47a4a");
  b.box(-1.35, -0.95, -0.4, 2.7, 1.9, 0.5, mat("#c8c2b2", { rough: 0.9 }), 0.12);
  const concrete = mat("#ebe7de", { rough: 0.85 });
  const stripe = mat("#e2405a", { rough: 0.6 });
  // Hyperboloid towers: an outer wall up and an inner wall back down.
  const shell: [number, number][] = [
    [0.66, 0], [0.53, 0.55], [0.42, 1.25], [0.44, 1.65], [0.5, 2.05], [0.45, 2.05], [0.39, 1.65], [0.37, 1.25], [0.48, 0.55], [0.6, 0.02],
  ];
  const towers: [number, number][] = [[-0.66, -0.4], [0.3, -0.5]];
  for (const [u, v] of towers) {
    b.lathe(u, v, 0.05, shell, concrete, 28);
    b.lathe(u, v, 0.05, [[0.465, 1.82], [0.505, 2.06], [0.45, 2.06], [0.44, 1.82]], stripe, 28);
  }
  // The reactor: a drum with the radiation sign on its roof, and a little dome.
  const trefoil = trefoilTexture();
  roofed(b, 0.62, 0.42, 0.08, 0.46, 0.55, concrete, new THREE.MeshStandardMaterial({ map: trefoil, roughness: 0.6 }), 32);
  b.cyl(0.62, 0.42, 0.63, 0.035, 0.75, mat(COLORS.steel, { metal: 0.7, rough: 0.3 }), 8);
  facingSign(b, onFrame, 0.62, 0.42, 1.75, 0.42, trefoil, mat("#ffd23a", { rough: 0.5 }));
  b.sphere(-0.35, 0.55, 0.12, 0.3, mat("#c9ccd6", { rough: 0.45 }), 18);
  b.cyl(-0.35, 0.55, 0.08, 0.3, 0.08, mat("#c9ccd6", { rough: 0.45 }), 18);
  // Steam rising out of both towers.
  const steam = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, roughness: 1, depthWrite: false });
  const puffs: { m: THREE.Mesh; u: number; v: number; k: number }[] = [];
  towers.forEach(([u, v], ti) => {
    for (let i = 0; i < 5; i++) puffs.push({ m: b.sphere(u, v, 2, 0.2, steam, 10), u, v, k: i / 5 + ti * 0.1 });
  });
  for (const p of puffs) p.m.castShadow = false;
  onFrame((f) => {
    for (const p of puffs) {
      const t = f.reducedMotion ? p.k : (f.t * 0.3 + p.k) % 1;
      p.m.position.set(p.u + t * 0.25, 2.2 + t * 1.0, p.v - t * 0.45);
      p.m.scale.setScalar(0.6 + t * 1.0);
    }
  });
}

// ------------------------------------------------------------------ lifestyle

/** Glass headquarters: a gold-banded glass spire on a plinth, a lobby waterfall, and the logo turning on top. */
function hq(b: Builder, onFrame: Tick) {
  const stone = mat("#eef0f4", { rough: 0.6 });
  const gold = mat(COLORS.gold, { metal: 0.85, rough: 0.25 });
  chunk(b, 1.7, 1.7, -0.35, "#7a5a40", "#5fae5a");
  b.box(-0.85, -0.85, -0.4, 1.7, 1.7, 0.55, stone, 0.08);
  b.box(-0.87, -0.87, 0.08, 1.74, 1.74, 0.07, gold, 0.02);
  // Lobby, lit from inside.
  b.box(-0.6, -0.6, 0.15, 1.2, 1.2, 0.42, mat("#d9f0ff", { rough: 0.1, metal: 0.2, emissive: "#a8dcff", ei: 0.6 }), 0.05);
  // The spire: pale mirrored glass with gold bands, far taller than any office tower.
  const glass = mat("#8cc8ff", { rough: 0.06, metal: 0.65, emissive: "#2c6fb6", ei: 0.45, flat: true });
  const bottom = 0.5;
  const top = 0.27;
  const z0 = 0.57;
  const h = 2.4;
  frustum(b, z0, bottom, top, h, glass);
  const goldFlat = mat(COLORS.gold, { metal: 0.85, rough: 0.25, flat: true });
  for (let i = 1; i <= 4; i++) {
    const k = i / 5;
    const w = bottom + (top - bottom) * k + 0.02;
    frustum(b, z0 + h * k - 0.025, w, w - 0.003, 0.05, goldFlat);
  }
  // Gold edges up the corners.
  for (const [cu, cv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    b.limb([cu * bottom, cv * bottom, z0], [cu * top, cv * top, z0 + h], 0.025, goldFlat);
  }
  // Crown, spire and the turning logo.
  frustum(b, z0 + h, top + 0.04, 0.12, 0.3, goldFlat);
  b.cyl(0, 0, z0 + h + 0.3, 0.035, 0.45, mat(COLORS.steel, { metal: 0.8, rough: 0.3 }), 8);
  facingSign(b, onFrame, 0, 0, z0 + h + 1.25, 0.58, logoTexture(), gold);
  // The lobby waterfall: a glowing water wall over a pool, foam sliding down it.
  b.box(-0.32, 0.6, 0.15, 0.64, 0.08, 1.05, glow("#6fd2ff", 1.1), 0.02);
  b.box(-0.42, 0.6, 0.15, 0.84, 0.24, 0.06, glow("#4fbfff", 0.9), 0.02);
  const foam = mat("#ffffff", { emissive: "#ffffff", ei: 0.6 });
  const drops = [0, 1, 2, 3].map((i) => b.box(-0.26 + i * 0.15, 0.66, 0.5, 0.08, 0.04, 0.12, foam, 0.01));
  onFrame((f) => {
    drops.forEach((d, i) => {
      const t = f.reducedMotion ? (i * 0.27) % 1 : (f.t * 0.7 + i * 0.27) % 1;
      d.position.y = 1.1 - t * 0.9;
    });
  });
}

/** Campus with a slide: a ring building on a lawn and a giant spiral slide in the courtyard. */
function campus(b: Builder, onFrame: Tick) {
  b.cyl(0, 0, -2.3, 0.95, 1.95, mat("#7a5a40", { flat: true, rough: 0.9 }), 9, 1.2);
  b.cyl(0, 0, -0.4, 1.22, 0.48, mat("#7fd06f"), 44);
  b.cyl(0, 0, 0.06, 1.12, 0.03, mat("#9ade84"), 44);
  const white = mat("#f6f7fa", { rough: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.19, 10, 56), white);
  ring.rotation.x = Math.PI / 2;
  ring.scale.z = 1.15;
  ring.position.y = 0.2;
  b.add(ring);
  const roof = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.12, 6, 56), mat("#2d4f86", { metal: 0.4, rough: 0.3 }));
  roof.rotation.x = Math.PI / 2;
  roof.position.y = 0.36;
  roof.scale.z = 0.35;
  b.add(roof);
  // The slide: a yellow tower in the courtyard with a pink spiral wrapped round it.
  b.cyl(0, 0, 0.08, 0.12, 1.75, mat("#ffd23a", { rough: 0.5 }), 10);
  b.box(-0.24, -0.24, 1.8, 0.48, 0.48, 0.12, mat("#ff8a4c", { rough: 0.5 }), 0.04);
  b.cyl(0, 0, 1.92, 0.3, 0.3, mat("#ff6fa8", { rough: 0.5 }), 4, 0.0).rotation.y = Math.PI / 4;
  const slide: [number, number, number][] = [];
  const turns = 2.6;
  for (let i = 0; i <= 52; i++) {
    const k = i / 52;
    const a = k * turns * TAU;
    slide.push([Math.cos(a) * 0.38, Math.sin(a) * 0.38, 1.8 - k * 1.55]);
  }
  slide.push([0.55, -0.12, 0.2]);
  b.tube(slide, 0.07, mat(COLORS.pink, { rough: 0.35 }), 140);
  // Trees and bean bags round the lawn.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU + 0.3;
    tree(b, Math.cos(a) * 1.04, Math.sin(a) * 1.04, 0.08, 0.8 + 0.25 * (i % 2));
  }
  const bags = [COLORS.violet, COLORS.cyan, COLORS.gold];
  bags.forEach((c, i) => {
    const s = b.sphere(Math.cos(i * 2.1 + 0.6) * 0.5, Math.sin(i * 2.1 + 0.6) * 0.5, 0.12, 0.1, mat(c), 10);
    s.scale.y = 0.6;
  });
  void onFrame;
}

/** Superyacht with a helipad: a long white hull, three decks, a helicopter and a wake. */
function yacht(b: Builder, onFrame: Tick) {
  const L = 2.7;
  const Wd = 0.78;
  const hullShape = (l: number, w: number) => {
    const s = new THREE.Shape();
    s.moveTo(-l / 2, -w / 2);
    s.lineTo(l * 0.12, -w / 2);
    s.quadraticCurveTo(l * 0.42, -w / 2, l / 2, 0);
    s.quadraticCurveTo(l * 0.42, w / 2, l * 0.12, w / 2);
    s.lineTo(-l / 2, w / 2);
    s.closePath();
    return s;
  };
  const extrude = (shape: THREE.Shape, z: number, depth: number, m: THREE.Material) => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 2, curveSegments: 10 });
    const mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = z;
    return b.add(mesh);
  };
  const white = mat("#fafbfd", { rough: 0.3 });
  const tint = mat("#1b2840", { rough: 0.15, metal: 0.4 });
  extrude(hullShape(L, Wd), -0.12, 0.16, mat("#1d3a6b", { rough: 0.4 }));
  extrude(hullShape(L + 0.02, Wd + 0.02), 0.06, 0.3, white);
  extrude(hullShape(L - 0.2, Wd - 0.16), 0.38, 0.02, mat("#c99561", { rough: 0.6 }));
  // Decks with window bands, stepping back.
  const decks: [number, number, number, number][] = [
    [-0.7, 0.3, 1.45, 0.3],
    [-0.5, 0.25, 1.05, 0.62],
    [-0.3, 0.2, 0.6, 0.92],
  ];
  for (const [u, half, len, z] of decks) {
    b.box(u, -half, z, len, half * 2, 0.24, white, 0.05);
    b.box(u + 0.04, -half - 0.012, z + 0.06, len - 0.04, half * 2 + 0.024, 0.1, tint, 0.02);
  }
  b.cyl(0.1, 0, 1.12, 0.025, 0.4, mat(COLORS.steel, { metal: 0.7 }), 8);
  b.sphere(0.1, 0, 1.55, 0.08, white, 12);
  b.box(-0.05, -0.18, 1.3, 0.3, 0.36, 0.03, mat(COLORS.steel), 0.01);
  // Helipad on the stern with a helicopter on it.
  const pad = new THREE.MeshStandardMaterial({ map: helipadTexture(), roughness: 0.6 });
  roofed(b, -1.05, 0, 0.4, 0.33, 0.04, mat("#2a2f3a"), pad, 32);
  const heli = mat("#e2405a", { rough: 0.35 });
  const body = b.sphere(-1.05, 0, 0.58, 0.13, heli, 14);
  body.scale.set(1.4, 0.9, 0.9);
  b.limb([-1.2, 0, 0.6], [-1.45, 0, 0.66], 0.03, heli);
  b.box(-1.0, -0.06, 0.6, 0.1, 0.12, 0.05, tint, 0.02);
  const rotor = new THREE.Group();
  rotor.position.set(-1.05, 0.73, 0);
  for (let k = 0; k < 2; k++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.012, 0.04), mat(COLORS.dark));
    m.rotation.y = (k * Math.PI) / 2;
    rotor.add(m);
  }
  b.add(rotor, false);
  // The wake: two white trails fanning out behind.
  const wakeMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const wake = new THREE.Shape();
  wake.moveTo(-L / 2 + 0.05, -0.32);
  wake.lineTo(-L / 2 - 1.6, -0.95);
  wake.lineTo(-L / 2 - 1.6, -0.7);
  wake.lineTo(-L / 2 + 0.05, -0.12);
  wake.lineTo(-L / 2 + 0.05, 0.12);
  wake.lineTo(-L / 2 - 1.6, 0.7);
  wake.lineTo(-L / 2 - 1.6, 0.95);
  wake.lineTo(-L / 2 + 0.05, 0.32);
  wake.closePath();
  const wm = new THREE.Mesh(new THREE.ShapeGeometry(wake), wakeMat);
  wm.rotation.x = -Math.PI / 2;
  wm.position.y = 0.0;
  b.add(wm, false);
  const bow = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.42, 20, 1, -1.1, 2.2), wakeMat);
  bow.rotation.x = -Math.PI / 2;
  bow.position.set(L / 2 - 0.25, 0.0, 0);
  b.add(bow, false);
  onFrame((f) => {
    if (f.reducedMotion) return;
    rotor.rotation.y = f.t * 9;
    b.group.position.y = Math.sin(f.t * 1.5) * 0.035;
    b.group.rotation.x = Math.sin(f.t * 1.1) * 0.025;
    wakeMat.opacity = 0.45 + 0.15 * Math.sin(f.t * 2.2);
  });
}

/** Private island: a sandy island in a turquoise lagoon, palms, a white villa and a pool. */
function island(b: Builder, onFrame: Tick) {
  b.cyl(0, 0, -0.08, 2.0, 0.1, mat("#5fdcd2", { rough: 0.25 }), 48);
  b.cyl(0, 0, -0.07, 1.62, 0.1, mat("#8ae9dc", { rough: 0.25 }), 48);
  b.lathe(0, 0, 0, [[0, 0.32], [0.95, 0.26], [1.3, 0.12], [1.45, 0.02], [0, 0.02]], mat("#f3dca0", { flat: true }), 28);
  b.lathe(0.25, -0.15, 0.2, [[0, 0.38], [0.45, 0.3], [0.8, 0.08], [0, 0.08]], mat("#54b46a", { flat: true }), 9);
  // The villa: white, flat-roofed, glass all round, with its pool.
  const villa = mat("#fbfbf8", { rough: 0.4 });
  b.box(-0.85, 0.05, 0.25, 0.75, 0.5, 0.08, villa, 0.02);
  b.box(-0.8, 0.1, 0.33, 0.65, 0.4, 0.2, mat("#7fc4ef", { rough: 0.08, metal: 0.4, emissive: "#3c86c4", ei: 0.4 }), 0.02);
  b.box(-0.9, 0.0, 0.53, 0.85, 0.6, 0.07, villa, 0.02);
  b.box(-0.82, 0.62, 0.27, 0.6, 0.3, 0.04, glow("#38c7ff", 0.9), 0.02);
  // Palms.
  palm(b, 0.55, -0.2, 0.42, 1.25, 0.4);
  palm(b, 0.2, 0.45, 0.25, 1.05, 2.1);
  palm(b, -0.3, -0.75, 0.15, 0.95, -1.6);
  palm(b, 0.9, 0.5, 0.15, 0.8, 1.0);
  // A jetty out to the lagoon.
  b.box(0.9, -0.9, 0.06, 0.9, 0.16, 0.05, mat(COLORS.wood), 0.01).rotation.y = 0.6;
  void onFrame;
}

// ------------------------------------------------------------------ the list

/**
 * The landmarks that stand on the globe, with their places. Satellites,
 * cables and "too big to regulate" go round the whole globe and are built in
 * `globe3d.ts`.
 */
export const LANDMARKS: readonly Landmark[] = [
  { id: "datacentre", label: "Data centre", at: [-18.5, 64.8], turn: 0, lean: 30, foot: 0.85, build: datacentre },
  { id: "reactor", label: "Nuclear plant", at: [125, -24.5], turn: 0, lean: 36, foot: 0.95, build: reactor },
  { id: "hq", label: "World HQ", at: [-106, 28.5], turn: 0, lean: 36, foot: 0.85, build: hq },
  { id: "campus", label: "Campus", at: [-123, 57.5], turn: 0.0, lean: 28, foot: 1.2, build: campus },
  { id: "yacht", label: "Superyacht", at: [68, -20], sea: true, turn: 0.25, lean: 14, foot: 0.4, build: yacht },
  { id: "island", label: "Private island", at: [-150, -14], sea: true, turn: 0.0, lean: 0, foot: 1.5, build: island },
];
