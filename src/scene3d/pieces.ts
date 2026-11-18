/**
 * Reusable low-poly pieces. Each is built in its own group, in room units,
 * with its front facing +v; put it in a scene with `builder.place(piece.group,
 * u, v, z, yaw)` (yaw π/2 turns the front to +u, π turns it to -v).
 *
 * Origins, so pieces line up without measuring:
 * - room shell: the back corner, on the floor
 * - desk: the middle of its back edge, on the floor (back against a wall at v = 0)
 * - monitor, keyboard: the middle of the screen's foot, on the desk top
 * - chair, person: the middle of the seat, on the floor
 * - rack: the middle of its back, on the floor
 * - plant, lamp, bot: the middle of the footprint, on the floor
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Builder, COLORS, LiveTexture, W, glow, mat, plankTexture, unlit, wallTexture } from "./core";
import type { Limb, V3 } from "./core";
import type { FrameInfo } from "./host";

export interface Piece {
  group: THREE.Group;
}

// ------------------------------------------------------------------ room shell

export interface RoomShellOptions {
  /** Floor size along u and v. */
  size: [number, number];
  /** Wall height. */
  wall: number;
  thick?: number;
  floorThick?: number;
  /** Plank colours, or a plain floor colour, or a material of its own (carpet, concrete). */
  planks?: readonly string[];
  floorColor?: string;
  floorTop?: THREE.Material;
  /** Slab colours: the visible edges, and the hidden back and underside. Default brown wood. */
  slab?: [string, string];
  /** Left wall (along v, facing +u) and right wall (along u, facing +v): base and lower band. */
  wallLeft?: [string, string];
  wallRight?: [string, string];
  /** Plain wall materials instead of the painted texture: [left, right]. */
  wallMaterials?: [THREE.Material, THREE.Material];
  /** Colour of the wall tops and ends. */
  trim?: string;
  /** Skirting colour and height (height 0: none). */
  skirt?: string;
  skirtHeight?: number;
}

/**
 * The floor slab and the two back walls of a room seen from the open
 * corner. The slab runs under both walls and the walls stand on it, so no
 * two faces share a plane: the wall ends are trim colour above the floor
 * and the slab edge is one brown band below it, meeting on a clean line.
 */
export function roomShell(b: Builder, o: RoomShellOptions) {
  const [N, M] = o.size;
  const H = o.wall;
  const T = o.thick ?? 1.2;
  const F = o.floorThick ?? 1.4;
  let top: THREE.Material;
  if (o.floorTop) top = o.floorTop;
  else if (o.floorColor) top = mat(o.floorColor, { rough: 0.6 });
  else {
    const planks = plankTexture(o.planks);
    planks.wrapS = planks.wrapT = THREE.RepeatWrapping;
    planks.repeat.set(N / 27, M / 27);
    top = new THREE.MeshStandardMaterial({ map: planks, roughness: 0.55 });
  }
  const [sideC, darkC] = o.slab ?? ["#6b4a33", "#553a29"];
  const side = mat(sideC);
  const sideDark = mat(darkC);
  // Box faces in order: +u, -u, top, bottom, +v, -v.
  const floor = new THREE.Mesh(new THREE.BoxGeometry(N + T, F, M + T), [side, side, top, sideDark, side, sideDark]);
  floor.position.copy(W((N - T) / 2, (M - T) / 2, -F / 2));
  b.add(floor);
  let wallL: THREE.Material;
  let wallR: THREE.Material;
  if (o.wallMaterials) [wallL, wallR] = o.wallMaterials;
  else {
    const [l0, l1] = o.wallLeft ?? ["#d9cfe0", "#cbc0d3"];
    const [r0, r1] = o.wallRight ?? ["#e6dceb", "#d6cbdc"];
    wallL = new THREE.MeshStandardMaterial({ map: wallTexture(l0, l1, H), roughness: 0.9 });
    wallR = new THREE.MeshStandardMaterial({ map: wallTexture(r0, r1, H), roughness: 0.9 });
  }
  const cap = mat(o.trim ?? "#f4eff6", { rough: 0.9 });
  // The left wall stands on u in [-T, 0], v in [0, M]; the right wall on
  // u in [-T, N], v in [-T, 0] (it owns the back corner). Both from z = 0 up.
  const lw = new THREE.Mesh(new THREE.BoxGeometry(T, H, M), [wallL, cap, cap, cap, cap, cap]);
  lw.position.copy(W(-T / 2, M / 2, H / 2));
  b.add(lw);
  const rw = new THREE.Mesh(new THREE.BoxGeometry(N + T, H, T), [cap, cap, cap, cap, wallR, cap]);
  rw.position.copy(W((N - T) / 2, -T / 2, H / 2));
  b.add(rw);
  const sh = o.skirtHeight ?? 1.2;
  if (sh > 0) {
    // One run along each wall, the second starting where the first ends.
    const skirt = mat(o.skirt ?? o.trim ?? "#f7f2f8");
    b.box(0, 0, 0, N, 0.3, sh, skirt, 0.05);
    b.box(0, 0.3, 0, 0.3, M - 0.3, sh, skirt, 0.05);
  }
}

// ------------------------------------------------------------------ desk

export interface DeskOptions {
  width?: number;
  depth?: number;
  /** Height of the top surface. Default 7.6 (76 cm). */
  height?: number;
  /** "wood": legs and a drawer block; "standing": a white top on a motorised frame; "office": white top, metal legs. */
  style?: "wood" | "standing" | "office";
  color?: string;
}

/** A desk with its back edge on v = 0; the top surface is at `height`. */
export function desk(o: DeskOptions = {}): Piece & { top: number } {
  const b = new Builder();
  const w = o.width ?? 21;
  const d = o.depth ?? 7.5;
  const h = o.height ?? 7.6;
  const top = 0.6;
  const u0 = -w / 2;
  const u1 = w / 2;
  const style = o.style ?? "wood";
  if (style === "standing") {
    const frame = mat("#2d3142", { rough: 0.35, metal: 0.6 });
    for (const u of [u0 + 1.2, u1 - 2.4]) {
      b.box(u - 0.2, 0.4, 0, 1.6, d - 0.8, 0.6, frame, 0.2);
      b.box(u, 2.6, 0.6, 1.2, 2.2, h - top - 0.6, mat("#3a3f52", { rough: 0.3, metal: 0.6 }), 0.15);
    }
    b.box(u0 + 2, 3, h - top - 1.2, w - 4, 1.2, 1, frame, 0.1);
    b.box(u0, 0, h - top, w, d, top, mat(o.color ?? "#f1e3cc", { rough: 0.45 }), 0.2);
    // The height control, with a blue light.
    b.box(u1 - 5, d - 0.2, h - top - 0.5, 2.2, 0.5, 0.5, mat("#1d2130"), 0.1);
    b.sphere(u1 - 3.2, d + 0.3, h - top - 0.25, 0.12, new THREE.MeshBasicMaterial({ color: "#4f9dff" }), 8);
  } else if (style === "office") {
    const leg = mat("#3a3f52", { rough: 0.3, metal: 0.6 });
    for (const u of [u0 + 0.5, u1 - 1.3]) {
      b.box(u, 0.4, 0, 0.8, 0.8, h - top, leg, 0.1);
      b.box(u, d - 1.2, 0, 0.8, 0.8, h - top, leg, 0.1);
    }
    b.box(u0, 0, h - top, w, d, top, mat(o.color ?? "#f2efe9", { rough: 0.45 }), 0.2);
  } else {
    const wood = mat(o.color ?? COLORS.wood, { rough: 0.6 });
    b.box(u1 - 1, 0.4, 0, 0.8, 0.8, h - top, wood, 0.1);
    b.box(u1 - 1, d - 1.2, 0, 0.8, 0.8, h - top, wood, 0.1);
    b.box(u0 + 0.2, 0.3, 0, 4.8, d - 0.6, h - top, wood, 0.15);
    for (const y of [0.4, 2.7, 5]) {
      b.box(u0 + 0.6, d - 0.4, h - top - y - 2, 4, 0.2, 2, mat("#b98557", { rough: 0.55 }), 0.08);
      b.box(u0 + 2, d - 0.25, h - top - y - 1.1, 1.2, 0.3, 0.3, mat("#e6d2b0", { metal: 0.5, rough: 0.3 }), 0.12);
    }
    b.box(u0, 0, h - top, w, d, top, mat(COLORS.woodLight, { rough: 0.5 }), 0.2);
  }
  return { group: b.group, top: h };
}

// ------------------------------------------------------------------ monitor

export interface MonitorOptions {
  /** Screen size. */
  width?: number;
  height?: number;
  /** Gap between the desk and the bottom of the screen. */
  lift?: number;
  /** Texture width in pixels. */
  px?: number;
  /** A soft light the screen casts on the desk and the person (full quality only). */
  glowColor?: string | null;
}

/**
 * A monitor on a stand. Draw on `screen` (a LiveTexture in pixels) whenever
 * what it shows changes; the frame is the screen's top-left corner.
 */
export function monitor(o: MonitorOptions = {}): Piece & { screen: LiveTexture; light: THREE.PointLight | null } {
  const b = new Builder();
  const w = o.width ?? 9.4;
  const h = o.height ?? 5.8;
  const lift = o.lift ?? 1.8;
  const dark = mat(COLORS.darker, { rough: 0.35, metal: 0.3 });
  b.box(-Math.min(1.6, w / 5), -0.2, 0, Math.min(3.2, (w * 2) / 5), 2.2, 0.25, dark, 0.1);
  b.box(-0.4, -0.5, 0.25, 0.8, 0.5, lift - 0.25, dark, 0.1);
  b.box(-w / 2, -0.5, lift - 0.3, w, 0.5, h + 0.6, dark, 0.15);
  const sw = w - 0.5;
  const sh = h - 0.1;
  const px = o.px ?? 768;
  const screen = new LiveTexture(px, Math.round((px * sh) / sw));
  b.pic("L", -sw / 2, 0, lift + h, sw, sh, unlit(screen.texture));
  let light: THREE.PointLight | null = null;
  if (o.glowColor !== null) {
    light = new THREE.PointLight(o.glowColor ?? "#8fb0ff", 18, 16, 2);
    light.position.copy(W(0, 2.6, lift + h * 0.45));
    b.group.add(light);
  }
  return { group: b.group, screen, light };
}

// ------------------------------------------------------------------ keyboard

/** A keyboard with separate keys; `rgb` lights them in a moving rainbow. */
export function keyboard(rgb = false): Piece & { frame: (f: FrameInfo) => void } {
  const b = new Builder();
  const kw = 5.2;
  const kd = 1.8;
  b.box(-kw / 2, -kd / 2, 0, kw, kd, 0.35, mat(rgb ? "#1d2130" : "#d6d9e0", { rough: 0.4 }), 0.1);
  const keyGeo = new RoundedBoxGeometry(0.32, 0.16, 0.28, 1, 0.05);
  const keyMats: THREE.MeshStandardMaterial[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      const hue = (c * 28 + r * 20) % 360;
      const m = rgb
        ? new THREE.MeshStandardMaterial({ color: "#20232e", emissive: new THREE.Color(`hsl(${hue}, 90%, 60%)`), emissiveIntensity: 0.55, roughness: 0.4 })
        : mat("#f6f7fa", { rough: 0.5 });
      if (rgb) keyMats.push(m);
      const k = new THREE.Mesh(keyGeo, m);
      k.position.copy(W(-kw / 2 + 0.25 + c * 0.39 + 0.16, -kd / 2 + 0.2 + r * 0.36 + 0.14, 0.43));
      b.add(k, false);
    }
  }
  const frame = ({ t, reducedMotion }: FrameInfo) => {
    if (!rgb) return;
    const shift = reducedMotion ? 0 : t * 60;
    keyMats.forEach((m, i) => m.emissive.setHSL((((i % 12) * 28 + shift) % 360) / 360, 0.9, 0.55));
  };
  return { group: b.group, frame };
}

// ------------------------------------------------------------------ chair

/** An office chair on five wheels; the sitter faces +v. `gaming` gives a tall back with red trim. */
export function chair(gaming = false, color?: string): Piece {
  const b = new Builder();
  const black = mat("#2a2f40", { rough: 0.4, metal: 0.3 });
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2 + 0.3;
    const eu = Math.cos(a) * 2.3;
    const ev = -0.4 + Math.sin(a) * 2.3;
    b.limb([0, -0.4, 0.8], [eu, ev, 0.55], 0.18, black);
    b.sphere(eu, ev, 0.3, 0.3, mat("#151926", { rough: 0.5 }), 10);
  }
  b.cyl(0, -0.4, 0.8, 0.3, 3.8, mat("#3a3f52", { metal: 0.7, rough: 0.3 }), 12);
  const seatC = color ?? (gaming ? "#1d2130" : "#5a6274");
  b.box(-2.3, -2.4, 4.6, 4.6, 4.6, 0.9, mat(seatC, { rough: 0.7 }), 0.35);
  const bw = 4.6;
  const backH = gaming ? 8.6 : 6.6;
  const backTop = gaming ? 14.2 : 12.2;
  b.box(-bw / 2, -3.3, backTop - backH, bw, 0.9, backH, mat(gaming ? "#23283a" : seatC, { rough: 0.75 }), 0.4);
  if (gaming) {
    const red = mat(COLORS.red, { rough: 0.6 });
    b.box(-bw / 2 - 0.15, -3.4, backTop - backH + 0.4, 0.7, 1.1, backH - 1.2, red, 0.3);
    b.box(bw / 2 - 0.55, -3.4, backTop - backH + 0.4, 0.7, 1.1, backH - 1.2, red, 0.3);
    b.box(-1, -3.8, backTop - 2.4, 2, 0.6, 1.4, mat("#2f3548", { rough: 0.8 }), 0.3);
  }
  b.limb([0, -2.7, 5.4], [0, -2.7, 6.2], 0.35, mat("#3a3f52", { metal: 0.6 }));
  for (const du of [-2.5, 2.5]) {
    b.limb([du, -0.6, 5.5], [du, -0.6, 7.6], 0.2, black);
    b.box(du - 0.35, -1.8, 7.5, 0.7, 3, 0.4, mat(gaming ? COLORS.red : "#2a2f40", { rough: 0.6 }), 0.18);
  }
  return { group: b.group };
}

// ------------------------------------------------------------------ person

export interface Look {
  skin: string;
  hair: string;
  /** Hoodie, shirt or jacket colour. */
  top: string;
  pants: string;
  shoes?: string;
  headphones?: boolean;
}

/** The main character's look, the same in every scene. */
export const HERO: Look = { skin: "#f0c09a", hair: "#3a261c", top: "#e0703f", pants: "#2f3d63", shoes: "#f2efe9", headphones: true };

const SKINS = ["#f0c09a", "#c98e64", "#8d5a3b", "#f3d2b3", "#a8704a"];
const HAIRS = ["#3a261c", "#1b1b22", "#a0522d", "#d8b25a", "#6b6b78", "#4a2c1d"];
const TOPS = ["#4f9dff", "#3ecf8e", "#a68bff", "#ff6fa8", "#f5b83d", "#5f6b85", "#e2405a", "#2fb5b0"];
const PANTS = ["#2f3d63", "#3a3f52", "#4a3a2a", "#1d2130", "#55607a"];

/** A varied but repeatable look for the i-th extra person (colleagues, employees). */
export function lookFor(i: number): Look {
  const k = Math.abs(Math.floor(i));
  return {
    skin: SKINS[(k * 3) % SKINS.length]!,
    hair: HAIRS[(k * 5 + 1) % HAIRS.length]!,
    top: TOPS[(k * 7 + 2) % TOPS.length]!,
    pants: PANTS[(k * 2 + 1) % PANTS.length]!,
    shoes: "#f2efe9",
    headphones: k % 4 === 3,
  };
}

export interface PersonPiece extends Piece {
  /** Typing at a desk (sitting only) or resting. */
  setTyping(on: boolean): void;
  frame(f: FrameInfo): void;
}

/**
 * A person facing +v, sitting (hands at desk height, ready to type) or
 * standing. Origin: under the middle of the seat (sitting) or between the
 * feet (standing).
 */
export function person(look: Look = HERO, pose: "sit" | "stand" = "sit"): PersonPiece {
  const b = new Builder();
  const top = mat(look.top, { rough: 0.85 });
  const pants = mat(look.pants, { rough: 0.8 });
  const skin = mat(look.skin, { rough: 0.6 });
  const shoes = mat(look.shoes ?? "#f2efe9", { rough: 0.5 });
  const sit = pose === "sit";
  // Upper body height: hips at 6 when sitting, 8 standing.
  const zo = sit ? 0 : 2.2;
  for (const du of [-0.95, 0.95]) {
    if (sit) {
      b.limb([du, -0.8, 6.1], [du, 3.4, 5.9], 0.85, pants);
      b.limb([du, 3.6, 5.4], [du, 3.9, 0.9], 0.7, pants);
      b.box(du - 0.75, 2.8, 0, 1.5, 2.4, 0.9, shoes, 0.35);
    } else {
      b.limb([du, 0, 7.9], [du, 0.1, 0.9], 0.78, pants);
      b.box(du - 0.75, -0.8, 0, 1.5, 2.4, 0.9, shoes, 0.35);
    }
  }
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(1.9, 3.2, 6, 16), top);
  torso.scale.set(1, 1, 0.8);
  torso.position.copy(W(0, sit ? -0.55 : 0, 8.5 + zo));
  torso.rotation.x = sit ? 0.18 : 0;
  b.add(torso);

  const arms: { el: V3; fore: Limb; hand: THREE.Mesh; d: number }[] = [];
  for (const d of [-1, 1]) {
    if (sit) {
      const sh: V3 = [d * 1.8, -0.2, 10.6];
      const el: V3 = [d * 2.1, 2.6, 8.7];
      b.limb(sh, el, 0.72, top);
      const fore = b.limb(el, [d * 1.1, 6, 8.5], 0.62, top);
      const hand = b.sphere(d * 1.1, 6.6, 8.5, 0.5, skin, 12);
      arms.push({ el, fore, hand, d });
    } else {
      b.limb([d * 2.0, 0, 12.6], [d * 2.4, 0.2, 9.6], 0.7, top);
      b.limb([d * 2.4, 0.2, 9.6], [d * 2.3, 0.6, 7.6], 0.6, top);
      b.sphere(d * 2.3, 0.7, 7.1, 0.5, skin, 12);
    }
  }
  const headPos = W(0, sit ? 0.6 : 0.1, 13.1 + zo);
  const head = new THREE.Group();
  head.position.copy(headPos);
  b.add(head);
  const hb = new Builder(head);
  hb.add(new THREE.Mesh(new THREE.SphereGeometry(1.55, 20, 14), skin));
  const hair = new THREE.Mesh(new THREE.SphereGeometry(1.66, 12, 9), mat(look.hair, { rough: 0.9, flat: true }));
  hair.scale.set(1, 0.95, 1);
  hair.position.set(0, 0.25, -0.45);
  hb.add(hair);
  const eye = mat("#1d2130", { rough: 0.3 });
  for (const d of [-1, 1]) hb.sphere(d * 0.55, 1.42, 0.05, 0.17, eye, 8);
  if (look.headphones) {
    // The band runs ear to ear over the crown (the head's local x is left to
    // right, y up, z forward), leaning a little back, clear of the hair.
    const dark = mat("#1d2130", { rough: 0.4 });
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.84, 0.15, 8, 28, Math.PI), dark);
    band.scale.set(1, 1.1, 1);
    band.rotation.x = -0.18;
    hb.add(band);
    for (const d of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.45, 18), dark);
      cup.rotation.z = Math.PI / 2;
      cup.position.set(d * 1.72, -0.1, 0);
      hb.add(cup);
      const acc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 16), mat("#4a5068", { rough: 0.4 }));
      acc.rotation.z = Math.PI / 2;
      acc.position.set(d * 1.97, -0.1, 0);
      hb.add(acc);
    }
  }

  let typing = false;
  let blend = 0;
  return {
    group: b.group,
    setTyping(on) {
      typing = on && sit;
    },
    frame({ t, dt, reducedMotion }) {
      // Ease between resting and typing so starting a gig does not snap.
      blend += ((typing ? 1 : 0) - blend) * Math.min(1, dt * 6);
      for (const [k, { el, fore, hand, d }] of arms.entries()) {
        const amp = reducedMotion ? 0.06 : 0.2;
        const tap = blend * amp * Math.max(0, Math.sin(t * 14 + k * 2.1));
        // Resting: hands drawn back a little and lower, the forearms just clear of a 7.6 desk top.
        const v = 6 - (1 - blend) * 1.2;
        const z = 8.5 - (1 - blend) * 0.25 + tap;
        fore.set(el, [d * 1.1, v, z]);
        hand.position.copy(W(d * 1.1, v + 0.6, z));
      }
      // A slow look around while idle; a nod to the screen while typing.
      head.rotation.y = reducedMotion ? 0 : (1 - blend) * 0.25 * Math.sin(t * 0.6);
      head.rotation.x = blend * 0.08;
    },
  };
}

// ------------------------------------------------------------------ plant, lamp

/** A potted plant, about 14 units tall. */
export function plant(potColor: string = COLORS.terracotta): Piece {
  const b = new Builder();
  b.lathe(0, 0, 0, [[0, 0], [1.6, 0], [2.1, 3.6], [1.9, 3.6], [1.85, 3.3], [0, 3.3]], mat(potColor, { rough: 0.8 }), 20);
  b.cyl(0, 0, 3.3, 1.85, 0.05, mat("#4a3020", { rough: 1 }));
  b.cyl(0, 0, 3.3, 0.14, 9.5, mat("#6b4a2a", { rough: 0.9 }), 8);
  const leaves: [number, number, number, number, number][] = [
    [-0.5, 0.6, 6, -40, 1.5], [0.6, -0.4, 7, 35, 1.6], [-0.3, -0.6, 9, -15, 1.7], [0.5, 0.5, 10, 50, 1.5],
    [0, 0, 12.4, 5, 1.8], [-0.6, 0.2, 11, -55, 1.6], [0.7, -0.1, 8.5, 70, 1.4], [0.1, 0.4, 13.8, -25, 1.4],
  ];
  leaves.forEach(([du, dv, z, ang, sz], i) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 7, 5), mat(i % 3 === 0 ? "#2f8f5b" : i % 3 === 1 ? "#3aa86b" : "#287a4e", { rough: 0.6, flat: true }));
    leaf.scale.set(sz * 0.55, 0.12, sz * 1.1);
    const yaw = Math.atan2(du, dv) + i * 0.7;
    leaf.rotation.set(0, yaw, 0);
    leaf.rotateX(-0.5 - (ang / 180) * 0.3);
    const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
    leaf.position.copy(W(0, 0, z)).add(dir.multiplyScalar(sz * 0.9));
    b.add(leaf);
    b.limb([0, 0, z - 0.8], [Math.sin(yaw) * sz * 0.4, Math.cos(yaw) * sz * 0.4, z - 0.2], 0.06, mat("#4a6b2a"));
  });
  return { group: b.group };
}

/** A floor lamp with a warm light that casts its own soft shadows in full quality. */
export function floorLamp(height = 15.5, intensity = 55): Piece & { light: THREE.PointLight } {
  const b = new Builder();
  b.cyl(0, 0, 0, 1.4, 0.35, mat("#3a3f52", { rough: 0.4, metal: 0.5 }), 32);
  b.cyl(0, 0, 0.3, 0.13, height - 0.1, mat(COLORS.brass, { metal: 0.85, rough: 0.3 }), 12);
  const shade = b.lathe(0, 0, height, [[2.4, 0], [1.6, 3.6]], new THREE.MeshBasicMaterial({ color: "#ffe2b0", side: THREE.DoubleSide }), 32);
  shade.castShadow = false;
  const light = new THREE.PointLight("#ffc06e", intensity, 0, 2);
  light.position.copy(W(0, 0, height + 1.7));
  light.castShadow = true;
  light.shadow.mapSize.set(512, 512);
  light.shadow.bias = -0.002;
  light.shadow.radius = 6;
  b.group.add(light);
  return { group: b.group, light };
}

// ------------------------------------------------------------------ rack and bots

export interface RackOptions {
  cols: number;
  rows: number;
  /** Outer size: width along u, height, depth along v. */
  width: number;
  height: number;
  depth: number;
  /** Plinth height under the first shelf. */
  base?: number;
  color?: string;
  inner?: string;
  /** A soft light strip under each shelf, lighting the cubby below (a colour, or none). */
  strip?: string;
}

export interface Cell {
  /** Centre along u, centre along v, bottom, in the rack's own units. */
  u: number;
  v: number;
  z: number;
  w: number;
  h: number;
}

/**
 * Open shelving with `cols` x `rows` cubbies, its back at v = 0. Put one
 * thing per cubby (`cell(i)`, filled left to right then top to bottom) and
 * things can never overlap.
 */
export function rack(o: RackOptions): Piece & { cell: (i: number) => Cell; capacity: number } {
  const b = new Builder();
  const { cols, rows, width: Wd, height: H, depth: D } = o;
  const base = o.base ?? 1.2;
  const top = 1.1;
  const t = 0.5;
  const wood = mat(o.color ?? "#5a4a6a", { rough: 0.6 });
  const inner = mat(o.inner ?? "#3d3250", { rough: 0.8 });
  const u0 = -Wd / 2;
  const cw = (Wd - t) / cols;
  const rowH = (H - base - top) / rows;
  const cell = (i: number): Cell => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return { u: u0 + t / 2 + cw * (col + 0.5), v: D / 2 + 0.2, z: H - top - rowH * (row + 1) + t, w: cw - t, h: rowH - t };
  };
  b.box(u0, 0, 0, Wd, 0.5, H, inner, 0.05);
  b.box(u0, 0.5, 0, Wd, D - 0.5, base + t, wood, 0.1);
  for (let r = 1; r < rows; r++) b.box(u0, 0.5, base + rowH * r, Wd, D - 0.5, t, wood, 0.08);
  b.box(u0, 0.5, H - top, Wd, D - 0.5, top, wood, 0.12);
  for (let c = 0; c <= cols; c++) b.box(u0 + cw * c, 0.5, base, t, D - 0.5, H - base - top, wood, 0.08);
  if (o.strip) {
    const lit = glow(o.strip, 1.2);
    for (let r = 0; r < rows; r++) b.box(u0 + t, D - 0.9, H - top - rowH * r - 0.12, Wd - 2 * t, 0.25, 0.12, lit, 0.03).castShadow = false;
  }
  return { group: b.group, cell, capacity: cols * rows };
}

/** An AI agent as a little robot, about 4.7 tall and 2.5 wide; its LED blinks. */
export function bot(color: string, phase = 0): Piece & { frame: (f: FrameInfo) => void } {
  const b = new Builder();
  const shell = mat("#eef0f5", { rough: 0.35 });
  const dark = mat("#232838", { rough: 0.5 });
  b.box(-0.9, -0.7, 0, 0.55, 1.4, 0.45, dark, 0.15);
  b.box(0.35, -0.7, 0, 0.55, 1.4, 0.45, dark, 0.15);
  b.box(-1.15, -1.0, 0.45, 2.3, 2.1, 1.3, shell, 0.3);
  b.box(-1.2, -1.05, 0.85, 2.4, 2.2, 0.35, mat(color, { rough: 0.4 }), 0.12);
  b.box(-1.25, -1.2, 1.85, 2.5, 2.5, 1.75, shell, 0.45);
  b.box(-0.95, 1.0, 2.15, 1.9, 0.4, 1.15, mat("#121626", { rough: 0.2, metal: 0.3 }), 0.25);
  const eye = glow(color, 1.1);
  b.box(-0.53, 1.35, 2.48, 0.42, 0.12, 0.5, eye, 0.05);
  b.box(0.11, 1.35, 2.48, 0.42, 0.12, 0.5, eye, 0.05);
  b.limb([0, 0, 3.6], [0, 0, 4.3], 0.07, mat("#8b93a8", { metal: 0.6, rough: 0.3 }));
  const led = glow(color, 3);
  b.sphere(0, 0, 4.45, 0.24, led, 12);
  return {
    group: b.group,
    frame({ t, reducedMotion }) {
      led.emissiveIntensity = reducedMotion || Math.sin((t + phase) * 3.2) > -0.3 ? 3 : 0.15;
      // Eyes blink now and then.
      const blink = !reducedMotion && (t + phase * 3.7) % 4.3 < 0.12;
      eye.emissiveIntensity = blink ? 0.1 : 1.1;
    },
  };
}
