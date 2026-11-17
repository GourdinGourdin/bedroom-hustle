/**
 * Space pieces for the star map, built from the shared kit's conventions:
 * painted planet textures, glows, the starfield, rings, stations and the
 * anomaly. Each piece is a group centred on its origin, in map units, with
 * z up (Three's y).
 */
import * as THREE from "three";
import { COLORS, HERO, canvasTexture, chair, desk, glow, mat, monitor, person } from "../../scene3d";

// ------------------------------------------------------------------ helpers

/** A small seeded random generator, so the painted textures are the same on every visit. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A soft round spot fading to nothing: fleet lights, glows, stars. */
export function softDot(inner = "rgba(255,255,255,1)", px = 64): THREE.CanvasTexture {
  return canvasTexture(px, px, (ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    g.addColorStop(0, inner);
    g.addColorStop(0.25, inner.replace(/[\d.]+\)$/, "0.55)"));
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
}

/** An additive glow sprite of `color`, `size` map units across. */
export function glowSprite(color: string, size: number, opacity = 1): THREE.Sprite {
  const m = new THREE.SpriteMaterial({
    map: GLOW_TEX(),
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const s = new THREE.Sprite(m);
  s.scale.set(size, size, 1);
  return s;
}

let glowTex: THREE.CanvasTexture | null = null;
function GLOW_TEX() {
  if (!glowTex) {
    glowTex = canvasTexture(128, 128, (ctx, w) => {
      const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.18, "rgba(255,255,255,0.5)");
      g.addColorStop(0.45, "rgba(255,255,255,0.14)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, w);
    });
    glowTex.userData.shared = true;
  }
  return glowTex;
}

/** A thin flat ring on the plane, `r0` to `r1`, for halos and markers. */
export function flatRing(r0: number, r1: number, color: string, opacity: number): THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial> {
  const m = new THREE.Mesh(
    new THREE.RingGeometry(r0, r1, 72),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}

/** A circle of `r` on the plane as a line, `segments` long. */
export function circleLine(r: number, color: string, opacity: number, segments = 128): THREE.LineLoop {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
  }
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }),
  );
}

// ------------------------------------------------------------------ planets

type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void;

/** An equirectangular texture painted by `paint`, for wrapping a sphere. */
function planetTexture(seed: number, paint: Painter): THREE.CanvasTexture {
  return canvasTexture(512, 256, (ctx, w, h) => paint(ctx, w, h, rng(seed)));
}

/** An irregular blob, wrapped round the texture's left and right edges. */
function blob(ctx: CanvasRenderingContext2D, x: number, y: number, rad: number, r: () => number, w: number) {
  const n = 11;
  const radii = Array.from({ length: n }, () => rad * (0.6 + r() * 0.6));
  for (const dx of [-w, 0, w]) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = radii[i % n]!;
      const px = x + dx + Math.cos(a) * rr * 1.4;
      const py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.fill();
  }
}

function bands(ctx: CanvasRenderingContext2D, w: number, h: number, colors: string[], r: () => number) {
  let y = 0;
  while (y < h) {
    const bh = 6 + r() * 22;
    ctx.fillStyle = colors[Math.floor(r() * colors.length)]!;
    ctx.fillRect(0, y, w, bh + 1);
    y += bh;
  }
  // Soft swirls along the bands.
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.04 + r() * 0.06})`;
    const yy = r() * h;
    ctx.beginPath();
    ctx.ellipse(r() * w, yy, 20 + r() * 50, 2 + r() * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function craters(ctx: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, dark: string, light: string) {
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = h * 0.12 + r() * h * 0.76;
    const s = 3 + r() * r() * 22;
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(x, y, s * 1.3, s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = light;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(x + 1, y + 1, s * 1.3, s, 0, Math.PI * 0.1, Math.PI * 1.1);
    ctx.stroke();
  }
}

const PAINTERS: Record<string, Painter> = {
  earth: (ctx, w, h, r) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#2a6fd0");
    g.addColorStop(0.5, "#1f62c4");
    g.addColorStop(1, "#2a6fd0");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = i % 3 === 0 ? "#c9b27a" : i % 3 === 1 ? "#3aa86b" : "#4fb36f";
      blob(ctx, r() * w, h * 0.22 + r() * h * 0.56, 18 + r() * 34, r, w);
    }
    ctx.fillStyle = "#3aa86b";
    for (let i = 0; i < 14; i++) blob(ctx, r() * w, h * 0.25 + r() * h * 0.5, 5 + r() * 10, r, w);
    ctx.fillStyle = "#f2f6ff";
    ctx.fillRect(0, 0, w, h * 0.07);
    ctx.fillRect(0, h * 0.93, w, h * 0.07);
    // City lights' warm specks: the company's offices, everywhere.
    ctx.fillStyle = "rgba(255,214,120,0.9)";
    for (let i = 0; i < 70; i++) ctx.fillRect(r() * w, h * 0.25 + r() * h * 0.5, 2, 2);
  },
  clouds: (ctx, w, h, r) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 26; i++) {
      const y = h * 0.15 + r() * h * 0.7;
      const x = r() * w;
      for (const dx of [-w, 0, w]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y, 20 + r() * 50, 3 + r() * 6, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },
  moon: (ctx, w, h, r) => {
    ctx.fillStyle = "#b9bcc6";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#9da1ad";
    for (let i = 0; i < 6; i++) blob(ctx, r() * w, h * 0.3 + r() * h * 0.4, 14 + r() * 24, r, w);
    craters(ctx, w, h, r, 60, "#8e929e", "rgba(255,255,255,0.35)");
  },
  mars: (ctx, w, h, r) => {
    ctx.fillStyle = "#c8643c";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#a44b2c";
    for (let i = 0; i < 10; i++) blob(ctx, r() * w, h * 0.2 + r() * h * 0.6, 10 + r() * 26, r, w);
    ctx.fillStyle = "#e08a5a";
    for (let i = 0; i < 8; i++) blob(ctx, r() * w, h * 0.2 + r() * h * 0.6, 6 + r() * 16, r, w);
    craters(ctx, w, h, r, 18, "rgba(120,50,30,0.45)", "rgba(255,200,170,0.25)");
    ctx.fillStyle = "#f5ece6";
    ctx.fillRect(0, 0, w, h * 0.06);
    ctx.fillRect(0, h * 0.95, w, h * 0.05);
  },
  rock: (ctx, w, h, r) => {
    ctx.fillStyle = "#8a7f74";
    ctx.fillRect(0, 0, w, h);
    craters(ctx, w, h, r, 40, "#6d645b", "rgba(255,255,255,0.2)");
  },
  jupiter: (ctx, w, h, r) => {
    bands(ctx, w, h, ["#d9b48a", "#c48b5c", "#efdcc0", "#b07548", "#e7c9a1"], r);
    ctx.fillStyle = "#c0533a";
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.64, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#e8b08a";
    ctx.lineWidth = 3;
    ctx.stroke();
  },
  europa: (ctx, w, h, r) => {
    ctx.fillStyle = "#e9eef4";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(170,110,80,0.7)";
    for (let i = 0; i < 26; i++) {
      ctx.lineWidth = 1 + r() * 2;
      ctx.beginPath();
      let x = r() * w;
      let y = r() * h;
      ctx.moveTo(x, y);
      for (let k = 0; k < 6; k++) {
        x += (r() - 0.3) * 60;
        y += (r() - 0.5) * 30;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  },
  saturn: (ctx, w, h, r) => bands(ctx, w, h, ["#e9d29a", "#d8b878", "#f3e2b4", "#c9a45e"], r),
  titan: (ctx, w, h, r) => {
    bands(ctx, w, h, ["#e09a3c", "#d48a30", "#eaa94e"], r);
    ctx.fillStyle = "rgba(60,40,20,0.35)";
    for (let i = 0; i < 6; i++) blob(ctx, r() * w, h * 0.3 + r() * h * 0.4, 8 + r() * 14, r, w);
  },
  exo: (ctx, w, h, r) => {
    ctx.fillStyle = "#4a7a8c";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#7a5a8c";
    for (let i = 0; i < 9; i++) blob(ctx, r() * w, h * 0.2 + r() * h * 0.6, 10 + r() * 24, r, w);
    ctx.fillStyle = "#e8e2f0";
    ctx.fillRect(0, 0, w, h * 0.08);
  },
  sun: (ctx, w, h, r) => {
    ctx.fillStyle = "#ffb43c";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      ctx.fillStyle = r() < 0.5 ? "rgba(255,240,170,0.5)" : "rgba(230,110,30,0.35)";
      ctx.beginPath();
      ctx.arc(r() * w, r() * h, 2 + r() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  },
  dwarf: (ctx, w, h, r) => {
    ctx.fillStyle = "#ff6a3d";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) {
      ctx.fillStyle = r() < 0.5 ? "rgba(255,190,140,0.5)" : "rgba(170,30,30,0.35)";
      ctx.beginPath();
      ctx.arc(r() * w, r() * h, 2 + r() * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

const textures = new Map<string, THREE.CanvasTexture>();
function paintedTexture(kind: keyof typeof PAINTERS): THREE.CanvasTexture {
  let t = textures.get(kind);
  if (!t) {
    t = planetTexture(kind.length * 977 + kind.charCodeAt(0), PAINTERS[kind]!);
    t.userData.shared = true;
    textures.set(kind, t);
  }
  return t;
}

const materials = new Map<string, THREE.Material>();
function shared<T extends THREE.Material>(key: string, make: () => T): T {
  let m = materials.get(key) as T | undefined;
  if (!m) {
    m = make();
    m.userData.shared = true;
    materials.set(key, m);
  }
  return m;
}

/** A planet or moon: a painted sphere that spins on `spin`, with an optional atmosphere haze. */
export interface Body {
  group: THREE.Group;
  /** The part that spins. */
  spin: THREE.Object3D;
  /** The part that does not spin (bases, halos), at the planet's centre, natural size. */
  fixed: THREE.Group;
  radius: number;
}

export function planet(kind: "earth" | "moon" | "mars" | "rock" | "jupiter" | "europa" | "saturn" | "titan" | "exo", radius: number, atmosphere?: string): Body {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin);
  const material = shared(`planet-${kind}`, () => new THREE.MeshStandardMaterial({ map: paintedTexture(kind), roughness: 0.85, metalness: 0 }));
  const geometry = kind === "rock" ? new THREE.DodecahedronGeometry(radius, 1) : new THREE.SphereGeometry(radius, 48, 32);
  if (kind === "rock") {
    // Knock the rock out of round.
    const p = geometry.attributes.position!;
    const r = rng(7);
    for (let i = 0; i < p.count; i++) {
      const k = 0.82 + r() * 0.3;
      p.setXYZ(i, p.getX(i) * k * 1.25, p.getY(i) * k * 0.85, p.getZ(i) * k);
    }
    geometry.computeVertexNormals();
  }
  const mesh = new THREE.Mesh(geometry, material);
  spin.add(mesh);
  if (kind === "earth") {
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.025, 48, 32),
      shared("clouds", () => new THREE.MeshStandardMaterial({ map: paintedTexture("clouds"), transparent: true, depthWrite: false, roughness: 1 })),
    );
    spin.add(clouds);
  }
  if (atmosphere) {
    const halo = glowSprite(atmosphere, radius * 3.1, 0.55);
    group.add(halo);
  }
  const fixed = new THREE.Group();
  group.add(fixed);
  return { group, spin, fixed, radius };
}

/** A star: an unlit, glowing sphere with a wide halo. */
export function starBody(kind: "sun" | "dwarf", radius: number, halo: string): Body {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin);
  const material = shared(`star-${kind}`, () => new THREE.MeshBasicMaterial({ map: paintedTexture(kind), color: kind === "sun" ? "#ffffff" : "#ffd0c0", toneMapped: false }));
  spin.add(new THREE.Mesh(new THREE.SphereGeometry(radius, 40, 28), material));
  group.add(glowSprite(halo, radius * 4.2, 0.6));
  group.add(glowSprite("#ffffff", radius * 2.6, 0.5));
  const fixed = new THREE.Group();
  group.add(fixed);
  return { group, spin, fixed, radius };
}

/** Saturn's rings, flat on the planet's equator; `brand` repaints them in the company's colours. */
export function rings(inner: number, outer: number, brand: boolean): THREE.Mesh {
  const tex = canvasTexture(512, 512, (ctx, w) => {
    const c = w / 2;
    const r = rng(brand ? 5 : 3);
    for (let rad = c; rad > c * (inner / outer); rad -= 2) {
      const t = rad / c;
      const a = 0.35 + r() * 0.5;
      ctx.strokeStyle = brand
        ? `hsla(${300 + t * 90}, 95%, ${60 + r() * 10}%, ${a})`
        : `rgba(${220 + r() * 30}, ${190 + r() * 30}, ${140 + r() * 30}, ${a})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(c, c, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  const m = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
    roughness: 0.9,
    emissive: brand ? "#ff4fb0" : "#000000",
    emissiveMap: brand ? tex : null,
    emissiveIntensity: brand ? 1.6 : 0,
  });
  const mesh = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 128), m);
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

// ------------------------------------------------------------------ the sky

/**
 * The far sky, painted once: thousands of small stars of mixed warmth and
 * a soft violet and blue haze. Tiled behind the scene; it slides when the
 * map is turned.
 */
export function skyTexture(): THREE.CanvasTexture {
  const t = canvasTexture(1024, 1024, (ctx, w, h) => {
    const r = rng(42);
    ctx.fillStyle = "#05060c";
    ctx.fillRect(0, 0, w, h);
    const haze = (x: number, y: number, rad: number, color: string) => {
      for (const dx of [-w, 0, w])
        for (const dy of [-h, 0, h]) {
          const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rad);
          g.addColorStop(0, color);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(x + dx - rad, y + dy - rad, rad * 2, rad * 2);
        }
    };
    haze(260, 300, 420, "rgba(90,60,170,0.20)");
    haze(760, 700, 380, "rgba(40,90,170,0.18)");
    haze(820, 180, 260, "rgba(170,60,130,0.10)");
    for (let i = 0; i < 2600; i++) {
      const x = r() * w;
      const y = r() * h;
      const b = r();
      const s = b > 0.985 ? 1.6 : b > 0.9 ? 1.1 : 0.7;
      const hue = r();
      const a = 0.25 + b * 0.7;
      ctx.fillStyle = hue < 0.15 ? `rgba(255,210,170,${a})` : hue < 0.3 ? `rgba(170,200,255,${a})` : `rgba(240,240,255,${a})`;
      ctx.beginPath();
      ctx.arc(x, y, s, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Nearer stars as points in a unit cylinder, turned with the map so it reads as space with depth. */
export function starDust(count: number): THREE.Points {
  const r = rng(11);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = r() * Math.PI * 2;
    const d = Math.sqrt(r()) * 1.15;
    pos[i * 3] = Math.cos(a) * d;
    pos[i * 3 + 1] = (r() - 0.5) * 1.1;
    pos[i * 3 + 2] = Math.sin(a) * d;
    const k = 0.35 + r() * 0.65;
    const warm = r();
    col[i * 3] = k * (warm < 0.2 ? 1 : 0.85);
    col[i * 3 + 1] = k * 0.9;
    col[i * 3 + 2] = k * (warm < 0.2 ? 0.75 : 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const m = new THREE.PointsMaterial({
    size: 2.2,
    sizeAttenuation: false,
    map: softDot(),
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  return new THREE.Points(g, m);
}

/** The asteroid belt: low-poly rocks scattered in a ring, as one instanced mesh, and a dusty band under them. */
export function asteroidBelt(inner: number, outer: number, count: number) {
  const r = rng(23);
  const rocks = Array.from({ length: count }, () => {
    const a = r() * Math.PI * 2;
    const d = inner + (outer - inner) * (0.5 + (r() - 0.5) * (r() + 0.4));
    return { x: Math.cos(a) * d, y: (r() - 0.5) * 3, z: Math.sin(a) * d, s: 0.25 + r() * r() * 1.1, rx: r() * 6, ry: r() * 6 };
  });
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  const mesh = new THREE.InstancedMesh(geometry, mat("#8f8478", { rough: 0.95, flat: true }), count);
  const dummy = new THREE.Object3D();
  /** Sets every rock's size for a zoom factor (rocks grow as the camera pulls back). */
  const scale = (k: number) => {
    rocks.forEach((rock, i) => {
      dummy.position.set(rock.x, rock.y, rock.z);
      dummy.rotation.set(rock.rx, rock.ry, 0);
      dummy.scale.setScalar(rock.s * k);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  scale(1);
  const band = new THREE.Mesh(
    new THREE.RingGeometry(inner, outer, 160),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(256, 256, (ctx, w) => {
        const c = w / 2;
        const g = ctx.createRadialGradient(c, c, (c * inner) / outer, c, c, c);
        g.addColorStop(0, "rgba(200,180,150,0)");
        g.addColorStop(0.5, "rgba(200,180,150,0.22)");
        g.addColorStop(1, "rgba(200,180,150,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, w);
      }),
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  band.rotation.x = -Math.PI / 2;
  return { mesh, band, scale };
}

// ------------------------------------------------------------------ company pieces

/** Little lit domes and a mast on top of a colonised body: the colony itself. */
export function colonyBase(radius: number, color: string): THREE.Group {
  const g = new THREE.Group();
  const dome = shared(`dome-${color}`, () => new THREE.MeshStandardMaterial({ color: "#e8f2ff", emissive: color, emissiveIntensity: 1.4, roughness: 0.3 }));
  const spots: [number, number, number][] = [
    [0, 0, 0.34],
    [0.42, 0.3, 0.22],
    [-0.38, 0.36, 0.24],
    [0.1, -0.45, 0.2],
  ];
  for (const [a, b, s] of spots) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(radius * s, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), dome);
    // Sit on the sphere's top, tilted to its surface.
    const n = new THREE.Vector3(a, 1.6, b).normalize();
    m.position.copy(n).multiplyScalar(radius * 0.96);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    g.add(m);
  }
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.03, radius * 0.03, radius * 0.7, 6), mat(COLORS.steel, { metal: 0.6, rough: 0.4 }));
  mast.position.set(0, radius * 1.3, 0);
  g.add(mast);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.08, 10, 8), glow(color, 3));
  tip.position.set(0, radius * 1.67, 0);
  g.add(tip);
  return g;
}

/** The orbital headquarters: a ring station with spokes, a hub and a lit logo. */
export function station(radius: number): THREE.Group {
  const g = new THREE.Group();
  const hull = mat("#e9ecf3", { rough: 0.45, metal: 0.3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.16, 12, 48), hull);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  const lights = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.05, 6, 48), glow(COLORS.cyan, 0.9));
  lights.rotation.x = Math.PI / 2;
  lights.position.y = radius * 0.13;
  g.add(lights);
  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.05, radius * 0.05, radius * 2, 6), hull);
    spoke.rotation.z = Math.PI / 2;
    spoke.rotation.y = (i * Math.PI) / 4;
    g.add(spoke);
  }
  const hub = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.3, 16, 12), mat(COLORS.gold, { emissive: COLORS.gold, ei: 0.35, rough: 0.4 }));
  g.add(hub);
  // The ball pit, in a glass bubble on top. Mandatory fun.
  const pit = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.2, 12, 10), glow(COLORS.pink, 0.7));
  pit.position.y = radius * 0.32;
  g.add(pit);
  return g;
}

/** A space elevator: a tether straight up from the surface to a counterweight station. */
export function elevator(radius: number): THREE.Group {
  const g = new THREE.Group();
  const height = radius * 2.6;
  const tether = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.018, radius * 0.018, height, 6), mat("#cfe6ff", { emissive: "#7fb8ff", ei: 0.25, metal: 0.4, rough: 0.3 }));
  tether.position.y = radius + height / 2;
  g.add(tether);
  const top = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.5, radius * 0.22, radius * 0.5), mat("#e9ecf3", { rough: 0.4, metal: 0.4 }));
  top.position.y = radius + height;
  g.add(top);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.08, 10, 8), glow(COLORS.red, 3));
  lamp.position.y = radius + height + radius * 0.18;
  g.add(lamp);
  // A climber car part way up.
  const car = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.16, radius * 0.22, radius * 0.16), glow(COLORS.gold, 1.6));
  car.name = "car";
  g.add(car);
  g.userData.height = height;
  return g;
}

/** A launch tower on the surface, pointing up. */
export function launchTower(radius: number): THREE.Group {
  const g = new THREE.Group();
  const steel = mat("#c9ced8", { metal: 0.5, rough: 0.4 });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.08, radius * 0.5, radius * 0.08), steel);
  tower.position.set(radius * 0.1, radius * 1.2, 0);
  g.add(tower);
  const rocket = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.04, radius * 0.06, radius * 0.4, 10), mat("#f4f1ea"));
  rocket.position.set(0, radius * 1.18, 0);
  g.add(rocket);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(radius * 0.04, radius * 0.1, 10), mat(COLORS.red));
  nose.position.set(0, radius * 1.43, 0);
  g.add(nose);
  return g;
}

/** A Dyson swarm: a few hundred glinting panels on tilted orbits round the star. */
export function dysonSwarm(radius: number, count: number): { group: THREE.Group; frame: (t: number) => void } {
  const group = new THREE.Group();
  const r = rng(99);
  const panels = new THREE.InstancedMesh(
    new THREE.BoxGeometry(radius * 0.16, radius * 0.02, radius * 0.1),
    new THREE.MeshStandardMaterial({ color: "#2a5dc8", emissive: "#5fb4ff", emissiveIntensity: 1.1, metalness: 0.6, roughness: 0.3 }),
    count,
  );
  const orbits = Array.from({ length: count }, (_, i) => ({
    ring: i % 5,
    a: r() * Math.PI * 2,
    d: radius * (1.55 + (i % 5) * 0.16 + r() * 0.08),
    speed: 0.12 + r() * 0.05,
  }));
  const tilts = [0.2, -0.5, 0.9, -1.1, 1.4].map((x) => new THREE.Euler(x, x * 0.7, 0));
  const dummy = new THREE.Object3D();
  const v = new THREE.Vector3();
  group.add(panels);
  return {
    group,
    frame: (t) => {
      orbits.forEach((o, i) => {
        const a = o.a + t * o.speed;
        v.set(Math.cos(a) * o.d, 0, Math.sin(a) * o.d).applyEuler(tilts[o.ring]!);
        dummy.position.copy(v);
        dummy.lookAt(0, 0, 0);
        dummy.updateMatrix();
        panels.setMatrixAt(i, dummy.matrix);
      });
      panels.instanceMatrix.needsUpdate = true;
    },
  };
}

/** A swirling wormhole mouth with a toll booth and barrier beside it. */
export function wormhole(radius: number): { group: THREE.Group; swirl: THREE.Mesh } {
  const group = new THREE.Group();
  const swirlTex = canvasTexture(256, 256, (ctx, w) => {
    const c = w / 2;
    for (let i = 0; i < 260; i++) {
      const t = i / 260;
      const a = t * Math.PI * 9;
      const rad = c * (1 - t) * 0.95;
      ctx.strokeStyle = `hsla(${250 + t * 80}, 90%, ${55 + t * 30}%, ${0.15 + t * 0.6})`;
      ctx.lineWidth = 6 * (1 - t) + 1;
      ctx.beginPath();
      ctx.arc(c, c, rad, a, a + 1.4);
      ctx.stroke();
    }
    const g = ctx.createRadialGradient(c, c, 0, c, c, c * 0.3);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(1, "rgba(160,120,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });
  const swirl = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 48),
    new THREE.MeshBasicMaterial({ map: swirlTex, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  group.add(swirl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.08, 10, 48), glow(COLORS.violet, 1.2));
  group.add(rim);
  group.add(glowSprite("#a68bff", radius * 3.4, 0.3));
  // The toll booth: a little cabin and a striped barrier.
  const booth = new THREE.Group();
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.4, radius * 0.5, radius * 0.4), mat("#f4f1ea"));
  booth.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.5, radius * 0.08, radius * 0.5), mat(COLORS.red));
  roof.position.y = radius * 0.29;
  booth.add(roof);
  const window_ = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.42, radius * 0.16, radius * 0.3), glow(COLORS.gold, 1.4));
  window_.position.y = radius * 0.08;
  booth.add(window_);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.9, radius * 0.06, radius * 0.06), mat(COLORS.red));
  bar.position.set(radius * 0.62, radius * 0.05, 0);
  booth.add(bar);
  booth.position.set(radius * 1.15, -radius * 0.7, 0);
  group.add(booth);
  return { group, swirl };
}

/**
 * The simulation: a glowing glass cube with a tiny bedroom inside, a guy at
 * his desk learning AI. Built from the kit's own furniture, in room units
 * (a 34-unit room), centred on the origin.
 */
export function simulationCube(): { group: THREE.Group; frame: (t: number, still: boolean, facing: number) => void } {
  const group = new THREE.Group();
  const S = 34;
  const inner = new THREE.Group();
  inner.position.set(-S / 2, -S / 2, -S / 2);
  group.add(inner);
  // Floor and two walls, like the Room stage.
  const floor = new THREE.Mesh(new THREE.BoxGeometry(S, 1, S), mat("#c9996a"));
  floor.position.set(S / 2, -0.5, S / 2);
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(S, S * 0.62, 0.8), mat("#8d7fc4"));
  wallL.position.set(S / 2, S * 0.31, 0.4);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.8, S * 0.62, S), mat("#7a6db5"));
  wallR.position.set(0.4, S * 0.31, S / 2);
  inner.add(floor, wallL, wallR);
  // The bed.
  const bed = new THREE.Mesh(new THREE.BoxGeometry(11, 3.4, 18), mat("#4f6fbf"));
  bed.position.set(S - 7, 1.7, 10);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(8, 1.4, 4), mat("#f4f1ea"));
  pillow.position.set(S - 7, 4, 3.4);
  inner.add(bed, pillow);
  // The desk, the screen and the guy.
  const d = desk({ width: 13, depth: 6.5, height: 7.6, style: "wood" });
  d.group.position.set(12, 0, 1);
  inner.add(d.group);
  const m = monitor({ width: 7, height: 4.4, glowColor: COLORS.cyan });
  m.group.position.set(12, d.top, 2.2);
  inner.add(m.group);
  m.screen.draw((ctx, w, h) => {
    ctx.fillStyle = "#0e1424";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#47e0ff";
    ctx.font = `bold ${Math.round(h * 0.16)}px sans-serif`;
    ctx.fillText("learn AI", w * 0.08, h * 0.3);
    ctx.fillStyle = "#3ecf8e";
    for (let i = 0; i < 4; i++) ctx.fillRect(w * 0.08, h * (0.45 + i * 0.12), w * (0.3 + ((i * 37) % 50) / 100), h * 0.05);
  });
  const c = chair(false);
  c.group.position.set(12, 0, 9.5);
  c.group.rotation.y = Math.PI;
  inner.add(c.group);
  const guy = person(HERO, "sit");
  guy.group.position.set(12, 0, 9.5);
  guy.group.rotation.y = Math.PI;
  guy.setTyping(true);
  inner.add(guy.group);
  // The cube itself: glowing edges and faint glass.
  const box = new THREE.BoxGeometry(S * 1.12, S * 1.12, S * 1.12);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: "#7fe8ff", toneMapped: false }));
  group.add(edges);
  const glass = new THREE.Mesh(
    box,
    new THREE.MeshBasicMaterial({ color: "#47e0ff", transparent: true, opacity: 0.06, depthWrite: false, side: THREE.BackSide, toneMapped: false }),
  );
  group.add(glass);
  group.add(glowSprite("#47e0ff", S * 3.2, 0.35));
  return {
    group,
    frame: (t, still, facing) => {
      if (!still) guy.frame({ t, dt: 1 / 60, reducedMotion: false, quality: "full" });
      // `facing` turns the open corner of the room towards the camera.
      group.rotation.y = facing + (still ? 0 : Math.sin(t * 0.25) * 0.2);
    },
  };
}

/**
 * The anomaly: a wireframe signal turning in a glow, rings breathing out
 * from it and a beam down to the plane. `frame` animates it; `fade` sets
 * how visible it is (0 to 1).
 */
export function anomalyPiece(): { group: THREE.Group; frame: (t: number, still: boolean) => void; fade: (k: number) => void; beam: THREE.Mesh } {
  const group = new THREE.Group();
  const color = "#ff5ad8";
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false, transparent: true }));
  group.add(core);
  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1, 0)),
    new THREE.LineBasicMaterial({ color, toneMapped: false, transparent: true }),
  );
  group.add(cage);
  const cage2 = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.35, 0)),
    new THREE.LineBasicMaterial({ color: "#47e0ff", toneMapped: false, transparent: true, opacity: 0.8 }),
  );
  group.add(cage2);
  const halo = glowSprite(color, 7, 0.9);
  group.add(halo);
  const ringsTex = canvasTexture(128, 128, (ctx, w) => {
    ctx.strokeStyle = "rgba(255,255,255,1)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(w / 2, w / 2, w / 2 - 4, 0, Math.PI * 2);
    ctx.stroke();
  });
  const waves = [0, 1, 2].map(() => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: ringsTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    );
    group.add(s);
    return s;
  });
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 1, 8, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  group.add(beam);
  let visible = 1;
  const fade = (k: number) => {
    visible = k;
    group.visible = k > 0.001;
  };
  return {
    group,
    beam,
    fade,
    frame: (t, still) => {
      const spin = still ? 0.6 : t;
      cage.rotation.set(spin * 0.9, spin * 1.3, 0);
      cage2.rotation.set(-spin * 0.6, spin * 0.4, spin * 0.3);
      const pulse = still ? 1 : 1 + 0.18 * Math.sin(t * 6);
      core.scale.setScalar(pulse);
      halo.scale.setScalar(7 * pulse);
      (halo.material as THREE.SpriteMaterial).opacity = 0.9 * visible;
      (core.material as THREE.MeshBasicMaterial).opacity = visible;
      (cage.material as THREE.LineBasicMaterial).opacity = visible;
      (cage2.material as THREE.LineBasicMaterial).opacity = 0.8 * visible;
      (beam.material as THREE.MeshBasicMaterial).opacity = 0.45 * visible;
      waves.forEach((w, i) => {
        const p = still ? 0.35 + i * 0.2 : (t * 0.7 + i / 3) % 1;
        w.scale.setScalar(2 + p * 10);
        (w.material as THREE.SpriteMaterial).opacity = (1 - p) * 0.8 * visible;
      });
    },
  };
}
