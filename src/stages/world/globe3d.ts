/**
 * The World stage's globe in lit low-poly 3D. The land is a faceted sphere
 * whose points rise above a separate water sphere where the hand-drawn
 * continents of `geo.ts` are, so the coast is where the two meet. Markets
 * light up when entered, offices stand as towers in their cities, and the
 * purchases appear on and around the globe. It turns slowly, can be dragged,
 * and turns to face a market hit by a headline.
 */
import * as THREE from "three";
import { Builder, COLORS, GIG_COLORS, Rebuildable, glow, mat } from "../../scene3d";
import type { FrameInfo, SceneHost, SceneHostOptions, SceneLabel, SceneUpdate } from "../../scene3d";
import { CABLES, MARKETS, PLACES, isAntarctica, isDesert, isGreenland, isLand, marketAt, mountain } from "./geo";
import type { LonLat } from "./geo";

/** One market as the globe shows it, in gig order. */
export interface GlobeMarket {
  unlocked: boolean;
  /** Offices owned in the market. */
  offices: number;
  /** True for the market worked by hand. */
  working: boolean;
  /** How far the hand-worked deal is, from 0 to 1. */
  progress: number;
}

export interface GlobeData {
  markets: readonly GlobeMarket[];
  /** Ids of the equipment and lifestyle items owned. */
  owned: readonly string[];
  /** The headline in force: its market's index, boost or freeze, and the share of its time left. */
  headline: { market: number; kind: "boost" | "freeze"; left: number } | null;
}

/** The globe's radius in scene units. */
const R = 10;
/** How far up the camera looks down on the globe, in degrees. */
const ELEVATION = 14;
/** One full turn of the automatic rotation, in seconds. */
const TURN_SECONDS = 90;
/** Offices drawn per market; past this the towers grow taller instead. */
const TOWER_SLOTS = 12;
const DEG = Math.PI / 180;
/** How far below the middle a headline's market sits once the globe faces it, in degrees. */
const HEADLINE_DROP = 16;

const B = R + 1.2;
export const GLOBE_OPTIONS: SceneHostOptions = {
  camera: { bounds: { min: [-B, -2, -B], max: [B, 2, B] }, elevation: ELEVATION, azimuth: 90, padding: 0.01, sway: 0.6 },
  lights: { keyFrom: [-22, 26, 16], fillFrom: [26, 12, 4], keyIntensity: 2.3, fillIntensity: 0.55, sky: "#dfe9ff", ground: "#2c3550", hemi: 1.1 },
  background: "#0f1322",
  exposure: 1.15,
  bloom: 0.5,
  occlusion: false,
};

// ------------------------------------------------------------------ geometry helpers

/** The unit direction of a point on the globe (Three's y is north, lon 0 faces +z). */
function dir(lon: number, lat: number, out = new THREE.Vector3()): THREE.Vector3 {
  const c = Math.cos(lat * DEG);
  return out.set(c * Math.sin(lon * DEG), Math.sin(lat * DEG), c * Math.cos(lon * DEG));
}

const UP = new THREE.Vector3(0, 1, 0);

/** Stands an object on the globe at a place: its local +y along the surface normal. */
function standOn<T extends THREE.Object3D>(o: T, at: LonLat, radius: number, turn = 0): T {
  const n = dir(at[0], at[1]);
  o.position.copy(n).multiplyScalar(radius);
  o.quaternion.setFromUnitVectors(UP, n);
  if (turn) o.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(UP, turn));
  return o;
}

/** A small repeatable number from 0 to 1. */
function hash(a: number, b = 0): number {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

// ------------------------------------------------------------------ terrain (built once per visit)

interface Terrain {
  /** Positions of the faceted land sphere, three points per face. */
  positions: Float32Array;
  /** The natural colour of each face. */
  natural: Float32Array;
  /** The market of each face (-1: none or sea). */
  faceMarket: Int8Array;
  /** Land points per market, for the city lights. */
  lights: THREE.Vector3[][];
}

let terrainCache: Terrain | null = null;

const C = (hex: string) => new THREE.Color(hex);
const BIOME = {
  seabed: C("#1d5a8a"),
  grass: C("#7cc865"),
  forest: C("#43a35a"),
  jungle: C("#2f9450"),
  boreal: C("#4d9470"),
  tundra: C("#a7b994"),
  desert: C("#ecc683"),
  savanna: C("#bfc56a"),
  rock: C("#8c7861"),
  snow: C("#f3f6fb"),
  ice: C("#eaf2fb"),
};

function heightAt(lon: number, lat: number, land: boolean): number {
  if (!land) return R * 0.988;
  if (isAntarctica(lon, lat)) return R * (1.012 + 0.004 * hash(lon, lat));
  const m = mountain(lon, lat);
  return R * (1.007 + 0.003 * hash(lon * 3.1, lat * 1.7) + 0.015 * m);
}

function biome(lon: number, lat: number, m: number): THREE.Color {
  if (isAntarctica(lon, lat) || isGreenland(lon, lat) || lat > 76) return BIOME.ice;
  if (m > 0.78) return BIOME.snow;
  if (m > 0.4) return BIOME.rock;
  if (isDesert(lon, lat)) return BIOME.desert;
  const a = Math.abs(lat);
  if (lat > 64) return BIOME.tundra;
  if (lat > 50) return BIOME.boreal;
  if (a < 11) return BIOME.jungle;
  if (a < 20) return BIOME.savanna;
  if (a < 42) return BIOME.grass;
  return BIOME.forest;
}

function buildTerrain(): Terrain {
  const ico = new THREE.IcosahedronGeometry(1, 52);
  const src = ico.getAttribute("position") as THREE.BufferAttribute;
  const count = src.count;
  const positions = new Float32Array(count * 3);
  const natural = new Float32Array(count * 3);
  const faceMarket = new Int8Array(count / 3);
  const lights: THREE.Vector3[][] = MARKETS.map(() => []);
  const cache = new Map<string, { h: number; land: boolean; lon: number; lat: number }>();
  const p = new THREE.Vector3();
  const pointAt = (i: number) => {
    p.fromBufferAttribute(src, i).normalize();
    const key = `${p.x.toFixed(4)},${p.y.toFixed(4)},${p.z.toFixed(4)}`;
    let v = cache.get(key);
    if (!v) {
      const lat = Math.asin(p.y) / DEG;
      const lon = Math.atan2(p.x, p.z) / DEG;
      const land = isLand(lon, lat);
      v = { h: heightAt(lon, lat, land), land, lon, lat };
      cache.set(key, v);
      if (land && hash(lon * 7.3, lat * 5.1) < 0.05) {
        const mk = marketAt(lon, lat);
        if (mk >= 0 && mountain(lon, lat) < 0.5) lights[mk]!.push(p.clone().multiplyScalar(v.h + 0.02));
      }
    }
    return { ...v, x: p.x, y: p.y, z: p.z };
  };
  const col = new THREE.Color();
  for (let f = 0; f < count / 3; f++) {
    const pts = [pointAt(f * 3), pointAt(f * 3 + 1), pointAt(f * 3 + 2)];
    pts.forEach((q, k) => positions.set([q.x * q.h, q.y * q.h, q.z * q.h], (f * 3 + k) * 3));
    const landCount = pts.filter((q) => q.land).length;
    // The face's middle, for its colour and market.
    const cx = (pts[0]!.x + pts[1]!.x + pts[2]!.x) / 3;
    const cy = (pts[0]!.y + pts[1]!.y + pts[2]!.y) / 3;
    const cz = (pts[0]!.z + pts[1]!.z + pts[2]!.z) / 3;
    const l = Math.hypot(cx, cy, cz);
    const lat = Math.asin(cy / l) / DEG;
    const lon = Math.atan2(cx, cz) / DEG;
    if (landCount >= 2) {
      const m = mountain(lon, lat);
      col.copy(biome(lon, lat, m));
      const j = 0.93 + 0.12 * hash(lon * 1.3, lat * 2.9);
      col.multiplyScalar(j);
      faceMarket[f] = marketAt(lon, lat);
    } else {
      col.copy(BIOME.seabed);
      faceMarket[f] = -1;
    }
    for (let k = 0; k < 3; k++) natural.set([col.r, col.g, col.b], (f * 3 + k) * 3);
  }
  ico.dispose();
  return { positions, natural, faceMarket, lights };
}

function terrain(): Terrain {
  terrainCache ??= buildTerrain();
  return terrainCache;
}

/** The colour of a market not entered yet: greyed and dimmed, so lit markets stand out. */
const LOCKED_GREY = C("#7b8396");

function paintLand(colors: THREE.BufferAttribute, t: Terrain, unlocked: readonly boolean[]) {
  const arr = colors.array as Float32Array;
  const c = new THREE.Color();
  for (let f = 0; f < t.faceMarket.length; f++) {
    const m = t.faceMarket[f]!;
    const dim = m >= 0 && !unlocked[m];
    for (let k = 0; k < 3; k++) {
      const i = (f * 3 + k) * 3;
      c.setRGB(t.natural[i]!, t.natural[i + 1]!, t.natural[i + 2]!);
      if (dim) c.lerp(LOCKED_GREY, 0.62).multiplyScalar(0.8);
      arr[i] = c.r;
      arr[i + 1] = c.g;
      arr[i + 2] = c.b;
    }
  }
  colors.needsUpdate = true;
}

/** A shell over one market's land, for the headline highlight. */
function regionShell(t: Terrain, market: number): THREE.BufferGeometry {
  const out: number[] = [];
  for (let f = 0; f < t.faceMarket.length; f++) {
    if (t.faceMarket[f] !== market) continue;
    for (let k = 0; k < 3; k++) {
      const i = (f * 3 + k) * 3;
      out.push(t.positions[i]! * 1.004, t.positions[i + 1]! * 1.004, t.positions[i + 2]! * 1.004);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(out, 3));
  g.computeVertexNormals();
  return g;
}

// ------------------------------------------------------------------ the sky

function atmosphere(): THREE.Mesh {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { color: { value: new THREE.Color("#6fb4ff") } },
    vertexShader: `varying vec3 vN; void main() { vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 color; varying vec3 vN; void main() { float r = pow(1.0 - abs(vN.z), 3.0); gl_FragColor = vec4(color * r * 1.1, r); }`,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 64, 48), m);
}

function stars(): THREE.Points {
  const pts: number[] = [];
  const sizes: number[] = [];
  const back = dir(180, -ELEVATION).multiplyScalar(80);
  const right = new THREE.Vector3(1, 0, 0);
  const up = new THREE.Vector3(0, Math.cos(ELEVATION * DEG), -Math.sin(ELEVATION * DEG));
  for (let i = 0; i < 420; i++) {
    const x = (hash(i, 1) - 0.5) * 90;
    const y = (hash(i, 2) - 0.5) * 90;
    const p = back.clone().addScaledVector(right, x).addScaledVector(up, y);
    pts.push(p.x, p.y, p.z);
    sizes.push(hash(i, 3));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  const m = new THREE.PointsMaterial({ color: "#c9d6ff", size: 1.6, sizeAttenuation: false, transparent: true, opacity: 0.75, depthWrite: false });
  return new THREE.Points(g, m);
}

// ------------------------------------------------------------------ pieces on the globe

/** An office tower, standing on its base; `units` makes it taller. */
function tower(b: Builder, units: number, color: string, k: number) {
  const h = 0.6 + 0.16 * Math.min(units - 1, 9);
  const w = 0.34 + 0.06 * hash(k, 9);
  const glass = mat("#24324f", { rough: 0.2, metal: 0.4 });
  b.box(-w / 2, -w / 2, -0.2, w, w, h + 0.2, glass, 0.03);
  // Lit window bands and a crown in the market's colour.
  const lit = mat("#cfe3ff", { emissive: "#9cc6ff", ei: 0.9 });
  for (let z = 0.12; z < h - 0.12; z += 0.16) b.box(-w / 2 - 0.006, -w / 2 - 0.006, z, w + 0.012, w + 0.012, 0.035, lit, 0.005);
  b.box(-w / 2 - 0.02, -w / 2 - 0.02, h - 0.02, w + 0.04, w + 0.04, 0.1, mat(color, { emissive: color, ei: 1.8 }), 0.03);
}

/** A ring drawn as triangles in order round it, so a draw range shows a share of it. */
function progressRing(inner: number, outer: number, seg = 64): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const a = Math.PI / 2 - (i / seg) * Math.PI * 2;
    pos.push(Math.cos(a) * inner, 0, -Math.sin(a) * inner, Math.cos(a) * outer, 0, -Math.sin(a) * outer);
  }
  for (let i = 0; i < seg; i++) {
    const a = i * 2;
    idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

/** A route over the globe through places, just above the sea. */
function route(points: readonly LonLat[], radius: number): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i + 1 < points.length; i++) {
    const a = dir(...points[i]!);
    const b = dir(...points[i + 1]!);
    const steps = Math.max(4, Math.ceil(a.angleTo(b) / (3 * DEG)));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      out.push(new THREE.Vector3().copy(a).lerp(b, t).normalize().multiplyScalar(radius));
    }
  }
  out.push(dir(...points[points.length - 1]!).multiplyScalar(radius));
  return out;
}

type Tick = (fn: (f: FrameInfo) => void) => void;

/** The equipment and landmarks, rebuilt on a purchase. Spinning ones go in `globe`, orbiting ones in `space`. */
function buildOwned(globe: Builder, space: Builder, owned: ReadonlySet<string>, onFrame: Tick) {
  const surface = (at: LonLat, lift = 0, turn = 0) => {
    const b = new Builder();
    standOn(b.group, at, R * 1.012 + lift, turn);
    globe.add(b.group);
    return b;
  };

  if (owned.has("datacentre")) {
    const b = surface(PLACES.datacentre);
    b.box(-0.45, -0.25, 0, 0.9, 0.5, 0.32, mat(COLORS.plastic, { rough: 0.4 }), 0.05);
    b.box(-0.42, 0.25, 0.08, 0.84, 0.02, 0.08, glow("#47e0ff", 2.5), 0.01);
    for (let i = 0; i < 3; i++) b.cyl(-0.28 + i * 0.28, 0, 0.32, 0.08, 0.08, mat(COLORS.steel, { metal: 0.6, rough: 0.3 }), 12);
  }

  if (owned.has("cables")) {
    const m = glow("#47e0ff", 0.9);
    for (const c of CABLES) {
      const curve = new THREE.CatmullRomCurve3(route(c, R * 1.004));
      globe.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.022, 5, false), m), false);
    }
  }

  if (owned.has("satellites")) {
    const orbits = [
      { tilt: 0.5, turn: 0.2, r: R * 1.32, n: 2, speed: 0.16 },
      { tilt: -0.75, turn: 1.4, r: R * 1.38, n: 2, speed: -0.12 },
      { tilt: 1.15, turn: 2.6, r: R * 1.26, n: 2, speed: 0.2 },
    ];
    for (const o of orbits) {
      const plane = new THREE.Group();
      plane.rotation.set(o.tilt, o.turn, 0);
      space.group.add(plane);
      const line = new THREE.Mesh(
        new THREE.TorusGeometry(o.r, 0.012, 4, 160),
        new THREE.MeshBasicMaterial({ color: "#8fb8ff", transparent: true, opacity: 0.28, depthWrite: false }),
      );
      line.rotation.x = Math.PI / 2;
      plane.add(line);
      const spinner = new THREE.Group();
      plane.add(spinner);
      for (let i = 0; i < o.n; i++) {
        const sb = new Builder();
        const a = (i / o.n) * Math.PI * 2;
        sb.group.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r);
        sb.group.rotation.y = -a;
        sb.box(-0.13, -0.13, -0.13, 0.26, 0.26, 0.26, mat(COLORS.brass, { metal: 0.8, rough: 0.3 }), 0.03);
        const panel = mat("#2a4da8", { metal: 0.4, rough: 0.25, emissive: "#16306e", ei: 0.6 });
        sb.box(-0.06, 0.15, -0.09, 0.12, 0.62, 0.18, panel, 0.01);
        sb.box(-0.06, -0.77, -0.09, 0.12, 0.62, 0.18, panel, 0.01);
        sb.sphere(0, 0, 0.17, 0.05, glow("#ff6fa8", 3), 8);
        spinner.add(sb.group);
      }
      onFrame((f) => {
        if (!f.reducedMotion) spinner.rotation.y += f.dt * o.speed;
      });
    }
  }

  if (owned.has("reactor")) {
    const b = surface(PLACES.reactor);
    const concrete = mat("#e4e1da", { rough: 0.85 });
    b.lathe(-0.25, 0, 0, [[0.36, 0], [0.27, 0.35], [0.24, 0.55], [0.28, 0.8], [0.25, 0.8], [0, 0.8]], concrete, 24);
    b.sphere(0.3, 0.12, 0.05, 0.2, mat("#c9ccd6", { rough: 0.5 }), 16);
    b.cyl(0.3, 0.12, -0.15, 0.2, 0.2, mat("#c9ccd6", { rough: 0.5 }), 16);
    const puffs: THREE.Mesh[] = [];
    const steam = new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.7, roughness: 1 });
    for (let i = 0; i < 4; i++) puffs.push(b.sphere(-0.25, 0, 0.9 + i * 0.22, 0.16, steam, 10));
    onFrame((f) => {
      puffs.forEach((p, i) => {
        const t = f.reducedMotion ? i / 4 : (f.t * 0.35 + i / 4) % 1;
        p.position.y = 0.85 + t * 0.9;
        p.scale.setScalar(0.7 + t * 1.2);
      });
      steam.opacity = 0.65;
    });
  }

  if (owned.has("hq")) {
    const b = surface(PLACES.hq);
    b.box(-0.22, -0.22, -0.1, 0.44, 0.44, 1.45, mat("#6aa7e8", { rough: 0.12, metal: 0.55 }), 0.04);
    b.box(-0.25, -0.25, 1.35, 0.5, 0.5, 0.12, mat(COLORS.gold, { metal: 0.85, rough: 0.25 }), 0.03);
    b.cyl(0, 0, 1.47, 0.03, 0.4, mat(COLORS.steel, { metal: 0.8, rough: 0.3 }), 8);
    b.sphere(0, 0, 1.9, 0.07, glow("#ff4d6d", 3), 10);
  }

  if (owned.has("campus")) {
    const b = surface(PLACES.campus);
    b.cyl(0, 0, -0.12, 0.62, 0.14, mat("#7ed07a"), 32);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.1, 8, 40), mat("#f2f4f7", { rough: 0.35 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.1;
    b.add(ring);
    const slide: [number, number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const a = i * 0.45;
      slide.push([Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.75 - i * 0.025]);
    }
    b.tube(slide, 0.045, mat(COLORS.pink, { rough: 0.4 }), 60);
    b.cyl(0, 0, 0, 0.04, 0.8, mat(COLORS.steel), 8);
  }

  if (owned.has("yacht")) {
    const b = new Builder();
    standOn(b.group, PLACES.yacht, R * 1.0, 0.6);
    globe.add(b.group);
    const hull = mat("#f7f8fb", { rough: 0.3 });
    b.box(-0.55, -0.17, -0.06, 1.1, 0.34, 0.18, hull, 0.08);
    b.lathe(0.55, 0, -0.06, [[0, 0], [0.17, 0], [0.17, 0.18], [0, 0.18]], hull, 3);
    b.box(-0.35, -0.12, 0.12, 0.55, 0.24, 0.13, mat("#1e2a44", { rough: 0.2, metal: 0.3 }), 0.04);
    b.box(-0.3, -0.1, 0.25, 0.35, 0.2, 0.08, hull, 0.03);
    b.cyl(-0.47, 0, 0.12, 0.09, 0.02, mat(COLORS.gold, { metal: 0.6 }), 16);
    const bob = b.group.position.clone();
    const n = bob.clone().normalize();
    onFrame((f) => {
      if (f.reducedMotion) return;
      b.group.position.copy(bob).addScaledVector(n, Math.sin(f.t * 1.6) * 0.025);
    });
  }

  if (owned.has("island")) {
    const b = surface(PLACES.island, -0.13);
    b.lathe(0, 0, 0, [[0, 0.22], [0.42, 0.14], [0.55, 0.02], [0.6, -0.1], [0, -0.1]], mat("#f1d79a"), 20);
    b.tube([[0.05, 0, 0.15], [0.08, 0.04, 0.45], [0.02, 0.06, 0.78]], 0.035, mat("#8a6240"), 12);
    const leaf = mat("#3aa86b", { flat: true });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      b.limb([0.02, 0.06, 0.8], [0.02 + Math.cos(a) * 0.32, 0.06 + Math.sin(a) * 0.32, 0.66], 0.045, leaf);
    }
    b.lathe(0.28, -0.18, 0.12, [[0, 0], [0.12, 0], [0.12, 0.18], [0, 0.26]], mat(COLORS.wood), 6);
  }

  if (owned.has("too-big")) {
    const halo = new THREE.Mesh(new THREE.TorusGeometry(R * 1.2, 0.09, 8, 200), glow(COLORS.gold, 1.5));
    halo.rotation.x = Math.PI / 2 - 0.35;
    space.group.add(halo);
  }
}

/** The office towers of every market, rebuilt when a count changes. */
function buildTowers(b: Builder, offices: readonly number[]) {
  MARKETS.forEach((m, mi) => {
    const n = offices[mi] ?? 0;
    const shown = Math.min(n, TOWER_SLOTS);
    for (let i = 0; i < shown; i++) {
      const units = Math.ceil((n - i) / TOWER_SLOTS);
      const tb = new Builder();
      tower(tb, units, GIG_COLORS[mi % GIG_COLORS.length]!, mi * 31 + i);
      standOn(tb.group, m.cities[i % m.cities.length]!, R * 1.012, hash(mi, i) * Math.PI);
      b.add(tb.group);
    }
  });
}

// ------------------------------------------------------------------ the scene

/** Builds the globe into the host and returns its per-frame update. */
export function setupGlobe(host: SceneHost): SceneUpdate<GlobeData> {
  const t = terrain();

  // root → tilt (leans the globe towards the camera) → spin (turns it).
  const tiltB = host.root.child();
  const spinB = tiltB.child();
  const space = host.root.child();

  // The water: a smooth sphere; the faceted land rises above it.
  const water = new THREE.Mesh(
    new THREE.IcosahedronGeometry(R, 24),
    new THREE.MeshStandardMaterial({ color: "#2f7fd6", roughness: 0.5, metalness: 0.05 }),
  );
  spinB.add(water, false);

  const landGeo = new THREE.BufferGeometry();
  landGeo.setAttribute("position", new THREE.BufferAttribute(t.positions.slice(), 3));
  const landColors = new THREE.BufferAttribute(new Float32Array(t.natural.length), 3);
  landGeo.setAttribute("color", landColors);
  landGeo.computeVertexNormals();
  const land = new THREE.Mesh(landGeo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, flatShading: true }));
  spinB.add(land);

  host.root.add(atmosphere(), false);
  host.root.add(stars(), false);

  // City lights, one set per market, shown once it is entered.
  const lightMat = glow("#ffd27a", 2.4);
  const lightGeo = new THREE.BoxGeometry(0.065, 0.065, 0.065);
  const cityLights = t.lights.map((pts, mi) => {
    const cities = MARKETS[mi]!.cities.map((c) => dir(...c).multiplyScalar(R * 1.03));
    const all = [...cities, ...pts];
    const inst = new THREE.InstancedMesh(lightGeo, lightMat, all.length);
    const m4 = new THREE.Matrix4();
    all.forEach((p, i) => inst.setMatrixAt(i, m4.makeScale(i < cities.length ? 1.8 : 1, i < cities.length ? 1.8 : 1, i < cities.length ? 1.8 : 1).setPosition(p)));
    inst.visible = false;
    spinB.add(inst, false);
    return inst;
  });

  // Headline highlights: a tinted shell over the market.
  const shellMat = new THREE.MeshBasicMaterial({ color: "#ffc94d", transparent: true, opacity: 0.4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const shells = MARKETS.map((_, mi) => {
    const s = new THREE.Mesh(regionShell(t, mi), shellMat);
    s.visible = false;
    spinB.add(s, false);
    return s;
  });
  // Ripples spreading from the hub over the globe's surface.
  const beamGroup = new THREE.Group();
  const ripples = [0, 1, 2].map(() => {
    const m = new THREE.MeshBasicMaterial({ color: "#ffc94d", transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
    const r = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 64), m);
    r.rotation.x = -Math.PI / 2;
    r.position.y = 0.25;
    beamGroup.add(r);
    return r;
  });
  beamGroup.visible = false;
  spinB.group.add(beamGroup);

  // The hand-worked market: a ring at its hub that fills with the deal.
  const ringBg = new THREE.Mesh(progressRing(0.85, 1.15), new THREE.MeshBasicMaterial({ color: "#0f1322", transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  const ringFg = new THREE.Mesh(progressRing(0.85, 1.15), new THREE.MeshBasicMaterial({ color: "#52e0a5", side: THREE.DoubleSide, toneMapped: false }));
  ringFg.position.y = 0.01;
  const ring = new THREE.Group();
  ring.add(ringBg, ringFg);
  ring.visible = false;
  spinB.group.add(ring);
  const ringIndex = ringFg.geometry.index!.count;

  // Market chips, pinned above each hub and shown on the side facing the camera.
  const anchors = MARKETS.map((m) => {
    const o = new THREE.Object3D();
    // Just north of the hub, so the chip clears the progress ring.
    o.position.copy(dir(m.hub[0], m.hub[1] + 7.5).multiplyScalar(R * 1.04));
    spinB.group.add(o);
    return o;
  });
  const chips: SceneLabel[] = MARKETS.map((_, i) => {
    const l = host.label("scene3d-label world-chip");
    l.follow(anchors[i]!);
    l.show(false);
    return l;
  });
  const chipText: string[] = MARKETS.map(() => "");

  const towers = new Rebuildable(host, spinB);
  const ownedBuild = new Rebuildable(host, spinB);
  const spaceBuild = new Rebuildable(host, space);

  // Rotation: automatic, dragged, or turning to face a headline.
  const baseTilt = (24 - ELEVATION) * DEG;
  const state = {
    spin: 50 * DEG,
    tilt: baseTilt,
    velocity: 0,
    dragging: false,
    lastDrag: -Infinity,
    face: -1,
    faceHeld: false,
    t: 0,
  };
  const canvas = host.renderer.domElement;
  canvas.style.touchAction = "none";
  canvas.style.cursor = "grab";
  let last: { x: number; y: number; time: number } | null = null;
  canvas.addEventListener("pointerdown", (e) => {
    last = { x: e.clientX, y: e.clientY, time: performance.now() };
    state.dragging = true;
    state.velocity = 0;
    canvas.style.cursor = "grabbing";
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!state.dragging || !last) return;
    const k = (Math.PI * 1.1) / Math.max(320, canvas.clientWidth);
    const dx = (e.clientX - last.x) * k;
    const dy = (e.clientY - last.y) * k;
    const now = performance.now();
    const dt = Math.max(16, now - last.time) / 1000;
    state.spin += dx;
    state.tilt = Math.max(-35 * DEG, Math.min(50 * DEG, state.tilt + dy));
    state.velocity = Math.max(-4, Math.min(4, state.velocity * 0.5 + (dx / dt) * 0.5));
    if (dx !== 0 || dy !== 0) {
      state.lastDrag = state.t;
      state.faceHeld = false;
    }
    last = { x: e.clientX, y: e.clientY, time: now };
  });
  const release = () => {
    // A press held still before letting go does not fling the globe.
    if (last && performance.now() - last.time > 80) state.velocity = 0;
    state.dragging = false;
    last = null;
    canvas.style.cursor = "grab";
  };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  const camDir = new THREE.Vector3(0, Math.sin(ELEVATION * DEG), Math.cos(ELEVATION * DEG));
  const tmp = new THREE.Vector3();
  let unlockedKey = "";
  let lastFocus = -1;

  return (data, f) => {
    state.t = f.t;
    const unlocked = MARKETS.map((_, i) => data.markets[i]?.unlocked ?? false);
    const key = unlocked.join(",");
    if (key !== unlockedKey) {
      unlockedKey = key;
      paintLand(landColors, t, unlocked);
      cityLights.forEach((c, i) => (c.visible = unlocked[i]!));
    }

    const offices = MARKETS.map((_, i) => data.markets[i]?.offices ?? 0);
    towers.update(offices.join(","), (b) => buildTowers(b, offices));
    const owned = new Set(data.owned);
    const ownedKey = [...owned].sort().join(",");
    ownedBuild.update(ownedKey, (b, onFrame) => {
      // Orbiting things are rebuilt with the rest; their animations ride on this build.
      spaceBuild.update(ownedKey, (sb) => buildOwned(b, sb, owned, onFrame));
    });
    ownedBuild.frame(f);
    spaceBuild.frame(f);

    // Headline: face its market, tint it and raise a beam.
    const h = data.headline;
    const focus = h ? h.market : -1;
    if (focus !== lastFocus) {
      lastFocus = focus;
      state.face = focus;
      state.faceHeld = focus >= 0;
    }
    shells.forEach((s, i) => (s.visible = h !== null && h.market === i));
    beamGroup.visible = h !== null;
    if (h) {
      const color = h.kind === "boost" ? "#ffc94d" : "#a9e6ff";
      shellMat.color.set(color);
      const pulse = f.reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(f.t * 4);
      shellMat.opacity = 0.42 + 0.25 * pulse;
      standOn(beamGroup, MARKETS[h.market]!.hub, R * 1.0);
      ripples.forEach((r, i) => {
        const k = f.reducedMotion ? (i + 1) / 3.5 : (f.t * 0.45 + i / 3) % 1;
        r.scale.setScalar(1.2 + k * 5);
        const m = r.material as THREE.MeshBasicMaterial;
        m.color.set(color);
        m.opacity = 0.85 * (1 - k);
      });
    }

    // The market worked by hand.
    const wi = data.markets.findIndex((m) => m.working);
    ring.visible = wi >= 0 && wi < MARKETS.length;
    if (ring.visible) {
      standOn(ring, MARKETS[wi]!.hub, R * 1.035);
      const p = Math.max(0, Math.min(1, data.markets[wi]!.progress));
      ringFg.geometry.setDrawRange(0, Math.round((ringIndex / 6) * p) * 6);
    }

    // Rotation.
    const dt = f.dt;
    if (state.faceHeld && state.face >= 0) {
      const target = -MARKETS[state.face]!.hub[0] * DEG;
      let d = (target - state.spin) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      // A little below the middle, so the news banner over the view does not cover it.
      const tiltTarget = Math.max(-30 * DEG, Math.min(50 * DEG, (MARKETS[state.face]!.hub[1] - ELEVATION + HEADLINE_DROP) * DEG));
      const k = f.reducedMotion ? 1 : 1 - Math.exp(-dt * 2.2);
      state.spin += d * k;
      state.tilt += (tiltTarget - state.tilt) * k;
      state.velocity = 0;
    } else if (!state.dragging) {
      if (Math.abs(state.velocity) > 0.001) {
        state.spin += state.velocity * dt;
        state.velocity *= Math.exp(-dt * 3);
      }
      const idle = f.t - state.lastDrag > 3;
      if (!f.reducedMotion && idle) {
        state.spin += (dt * Math.PI * 2) / TURN_SECONDS;
        state.tilt += (baseTilt - state.tilt) * (1 - Math.exp(-dt * 0.6));
      }
    }
    spinB.group.rotation.y = state.spin;
    tiltB.group.rotation.x = state.tilt;

    // Chips on the visible side.
    host.root.group.updateMatrixWorld();
    MARKETS.forEach((m, i) => {
      const mk = data.markets[i];
      const hit = h !== null && h.market === i;
      const visible = !!mk && (mk.unlocked || hit);
      anchors[i]!.getWorldPosition(tmp);
      const facing = tmp.normalize().dot(camDir);
      const show = visible && facing > 0.3;
      const text = hit ? `${h!.kind === "boost" ? "Boost" : "Frozen"} · ${m.short}` : mk && mk.offices > 0 ? `${m.short} · ${mk.offices}` : m.short;
      const cls = hit ? `scene3d-label world-chip is-${h!.kind}` : "scene3d-label world-chip";
      if (text !== chipText[i]) {
        chipText[i] = text;
        chips[i]!.el.textContent = text;
      }
      if (chips[i]!.el.className !== cls) chips[i]!.el.className = cls;
      chips[i]!.show(show);
      chips[i]!.el.style.opacity = String(Math.min(1, (facing - 0.3) * 4));
    });
  };
}
