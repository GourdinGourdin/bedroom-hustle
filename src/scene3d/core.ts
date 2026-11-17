/**
 * The kit's building blocks: room coordinates, named materials, textures and
 * a builder for low-poly shapes.
 *
 * Room units are 10 cm. Scenes are authored on the floor plan with three
 * axes: u runs along the right-hand back wall (down-right on screen), v runs
 * along the left-hand back wall (down-left on screen), z is up. The back
 * corner is u = 0, v = 0, and the camera looks from +u +v.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export type V3 = readonly [number, number, number];

/** Room (u, v, z) to Three (x, y, z). */
export const W = (u: number, v: number, z: number): THREE.Vector3 => new THREE.Vector3(u, z, v);

// ------------------------------------------------------------------ materials

export interface MatOptions {
  /** Roughness, 0 (mirror) to 1 (chalk). Default 0.7. */
  rough?: number;
  metal?: number;
  /** Emissive colour; with `ei` its strength. */
  emissive?: string;
  ei?: number;
  /** Faceted shading, for leaves and hair. */
  flat?: boolean;
}

const matCache = new Map<string, THREE.MeshStandardMaterial>();

/**
 * A shared lit material. Same colour and options give the same material, so
 * call it freely. Do not change a material from `mat` at run time: use
 * `glow` (or a `new THREE.MeshStandardMaterial`) for anything animated.
 */
export function mat(color: string, o: MatOptions = {}): THREE.MeshStandardMaterial {
  const key = JSON.stringify([color, o]);
  let m = matCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.rough ?? 0.7,
      metalness: o.metal ?? 0,
      emissive: o.emissive ?? "#000000",
      emissiveIntensity: o.ei ?? 1,
      flatShading: o.flat ?? false,
    });
    m.userData.shared = true;
    matCache.set(key, m);
  }
  return m;
}

/** A light-emitting material of its own (LEDs, screens' glow, neon): safe to animate. */
export function glow(color: string, intensity = 2): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });
}

/** Unlit material showing a texture as it is: screens, the view through a window. */
export function unlit(map: THREE.Texture, transparent = false): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({ map, transparent, toneMapped: false });
}

/** Lit material showing a texture: posters, rugs, labels. */
export function printed(map: THREE.Texture, transparent = false): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ map, roughness: 0.85, transparent, alphaTest: transparent ? 0.02 : 0 });
}

/**
 * The kit's named colours. Use these first so every scene shares one look;
 * a stage adds its own colours on top.
 */
export const COLORS = {
  wood: "#a8744a",
  woodLight: "#d8b07c",
  woodDark: "#6b4a33",
  dark: "#262a38",
  darker: "#181b26",
  plastic: "#e9ecf3",
  steel: "#a6adbb",
  brass: "#c9a24a",
  white: "#efece6",
  paper: "#f4f1ea",
  green: "#3ecf8e",
  gold: "#f5b83d",
  blue: "#4f9dff",
  pink: "#ff6fa8",
  violet: "#a68bff",
  red: "#e2405a",
  cyan: "#47e0ff",
  leaf: "#3aa86b",
  terracotta: "#c8643c",
} as const;

/** Five well-separated colours for gigs, in gig order (agents, GPUs, desks). */
export const GIG_COLORS = ["#3ecf8e", "#f5b83d", "#4f9dff", "#ff6fa8", "#a68bff", "#47e0ff", "#ff8a4c"] as const;

// ------------------------------------------------------------------ textures

/** A canvas texture drawn once by `draw`, in sRGB. */
export function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/**
 * SVG markup (in a `w` x `h` box) drawn into a texture `px` pixels wide.
 * It fills in when the image has decoded, a frame or two later.
 */
export function svgTexture(inner: string, w: number, h: number, px = 512): THREE.CanvasTexture {
  const ph = Math.round((px * h) / w);
  const tex = canvasTexture(px, ph, () => undefined);
  const img = new Image();
  img.onload = () => {
    const canvas = tex.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    tex.needsUpdate = true;
  };
  img.src =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${ph}" viewBox="0 0 ${w} ${h}">${inner}</svg>`);
  return tex;
}

/** The font for text painted into textures (screens, signs, labels). */
export const TEXTURE_FONT = `"Nunito Variable", Nunito, "Helvetica Neue", Arial, sans-serif`;

/**
 * A texture redrawn with Canvas 2D on demand: monitors, dashboards, signs
 * whose text changes. `draw` paints in the canvas's own pixels.
 */
export class LiveTexture {
  readonly texture: THREE.CanvasTexture;
  readonly ctx: CanvasRenderingContext2D;
  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.texture = canvasTexture(width, height, () => undefined);
    this.ctx = (this.texture.image as HTMLCanvasElement).getContext("2d")!;
  }
  draw(fn: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
    fn(this.ctx, this.width, this.height);
    this.texture.needsUpdate = true;
  }
}

/** Wooden floor planks, seen from above. */
export function plankTexture(colors: readonly string[] = ["#c9996a", "#d0a473", "#c5946a"], seam = "#8c5f3c"): THREE.CanvasTexture {
  return canvasTexture(1024, 1024, (ctx) => {
    const n = 18;
    const ph = 1024 / n;
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = colors[i % colors.length]!;
      ctx.fillRect(0, i * ph, 1024, ph);
      for (let g = 0; g < 14; g++) {
        ctx.strokeStyle = `rgba(120,80,45,${0.05 + ((g * 37 + i * 11) % 10) / 120})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        const y = i * ph + 3 + ((g * 13 + i * 7) % (ph - 6));
        ctx.moveTo(0, y);
        for (let x = 0; x <= 1024; x += 64) ctx.lineTo(x, y + Math.sin(x / 90 + g + i) * 1.6);
        ctx.stroke();
      }
      ctx.fillStyle = seam;
      ctx.fillRect(0, i * ph, 1024, 2);
      const off = ((i * 173) % 300) + 40;
      for (let x = off; x < 1024; x += 330) ctx.fillRect(x, i * ph, 2, ph);
    }
  });
}

/** A painted wall `wallH` units high: soft vertical stripes over a darker lower band (dado) and a white rail. */
export function wallTexture(base: string, dado: string, wallH: number, rail = "#f7f2f8"): THREE.CanvasTexture {
  return canvasTexture(1024, 600, (ctx) => {
    const H = 600;
    const unit = H / wallH;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 1024, H);
    ctx.fillStyle = "rgba(255,255,255,0.13)";
    for (let x = unit; x < 1024; x += 2.2 * unit) ctx.fillRect(x, 0, 0.9 * unit, H - 7 * unit);
    ctx.fillStyle = dado;
    ctx.fillRect(0, H - 7.4 * unit, 1024, 7.4 * unit);
    ctx.fillStyle = rail;
    ctx.fillRect(0, H - 7.6 * unit, 1024, 0.45 * unit);
  });
}

// ------------------------------------------------------------------ builder

/**
 * Adds low-poly shapes to a group, in room units. Positions are the
 * builder's own coordinates: a piece built in a fresh Builder is local to its
 * group, which `place` then puts in the room.
 */
export class Builder {
  readonly group: THREE.Group;
  constructor(group = new THREE.Group()) {
    this.group = group;
  }
  /** Adds any object; meshes cast shadows unless `shadow` is false, and always receive them. */
  add<T extends THREE.Object3D>(o: T, shadow = true): T {
    o.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = shadow;
        c.receiveShadow = true;
      }
    });
    this.group.add(o);
    return o;
  }
  /** Puts a piece's group at (u, v, z), turned by `yaw` radians (0: front faces +v; π/2: front faces +u). */
  place<T extends THREE.Object3D>(o: T, u: number, v: number, z = 0, yaw = 0): T {
    o.position.copy(W(u, v, z));
    o.rotation.y = yaw;
    this.group.add(o);
    return o;
  }
  /** A child builder whose group sits inside this one. */
  child(): Builder {
    const b = new Builder();
    this.group.add(b.group);
    return b;
  }
  /** A rounded box by its min corner (u, v, z) and size (w along u, d along v, h up). */
  box(u: number, v: number, z: number, w: number, d: number, h: number, m: THREE.Material | THREE.Material[], r = 0.12): THREE.Mesh {
    const rr = Math.min(r, w / 2 - 0.001, d / 2 - 0.001, h / 2 - 0.001);
    const g = rr > 0.01 ? new RoundedBoxGeometry(w, h, d, 2, rr) : new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(g, m);
    mesh.position.copy(W(u + w / 2, v + d / 2, z + h / 2));
    return this.add(mesh);
  }
  /** An upright cylinder standing on (u, v, z); `rTop` makes a cone. */
  cyl(u: number, v: number, z: number, r: number, h: number, m: THREE.Material, seg = 24, rTop = r): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop, r, h, seg), m);
    mesh.position.copy(W(u, v, z + h / 2));
    return this.add(mesh);
  }
  sphere(u: number, v: number, z: number, r: number, m: THREE.Material, seg = 16): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(6, Math.round(seg * 0.75))), m);
    mesh.position.copy(W(u, v, z));
    return this.add(mesh);
  }
  /** A rod with rounded ends between two points; `set` moves it later (arms, cables). */
  limb(a: V3, b: V3, r: number, m: THREE.Material): Limb {
    const l = new Limb(r, m);
    l.set(a, b);
    this.add(l.group);
    return l;
  }
  /** A smooth tube through points: cables, pipes. */
  tube(points: V3[], r: number, m: THREE.Material, seg = 40): THREE.Mesh {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => W(...p)));
    return this.add(new THREE.Mesh(new THREE.TubeGeometry(curve, seg, r, 8, false), m));
  }
  /** A turned shape (mug, lamp shade, pot) from a profile of [radius, height] points. */
  lathe(u: number, v: number, z: number, profile: [number, number][], m: THREE.Material, seg = 24): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), seg), m);
    mesh.position.copy(W(u, v, z));
    return this.add(mesh);
  }
  /**
   * A flat picture. "L" lies on a wall facing +v (top-left corner at (u, v, z),
   * width along +u); "R" lies on a wall facing +u (width along -v); "T" lies
   * flat facing up (width along +u, height along +v).
   */
  pic(kind: "L" | "R" | "T", u: number, v: number, z: number, w: number, h: number, m: THREE.Material): THREE.Mesh {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    const e = 0.03;
    if (kind === "L") mesh.position.copy(W(u + w / 2, v + e, z - h / 2));
    else if (kind === "R") {
      mesh.position.copy(W(u + e, v - w / 2, z - h / 2));
      mesh.rotation.y = Math.PI / 2;
    } else {
      mesh.position.copy(W(u + w / 2, v + h / 2, z + e));
      mesh.rotation.x = -Math.PI / 2;
    }
    return this.add(mesh, false);
  }
}

/** A capsule-like rod between two points that can be moved every frame. */
export class Limb {
  readonly group = new THREE.Group();
  private shaft: THREE.Mesh;
  private a: THREE.Mesh;
  private b: THREE.Mesh;
  constructor(r: number, m: THREE.Material) {
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), m);
    this.a = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m);
    this.b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m);
    this.group.add(this.shaft, this.a, this.b);
  }
  set(a: V3, b: V3) {
    const pa = W(...a);
    const pb = W(...b);
    this.a.position.copy(pa);
    this.b.position.copy(pb);
    const len = pa.distanceTo(pb);
    this.shaft.position.copy(pa).add(pb).multiplyScalar(0.5);
    this.shaft.scale.set(1, Math.max(0.001, len), 1);
    this.shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pb.clone().sub(pa).normalize());
  }
}

/**
 * Frees the GPU memory of everything under `root`: geometries, and materials
 * and textures that are not shared (`mat` materials are kept for reuse).
 */
export function disposeTree(root: THREE.Object3D) {
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (m.userData.shared) continue;
      const map = (m as THREE.MeshStandardMaterial).map;
      if (map && !map.userData.shared) map.dispose();
      m.dispose();
    }
  });
}
