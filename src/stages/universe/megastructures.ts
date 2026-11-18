/**
 * What the player builds on the star map: infrastructure and wonders, each
 * a big lit piece of its own so it reads at the camera framing current when
 * it is bought. Every piece is built at unit size (1 is its radius or its
 * length, as noted) and the star map scales it with the view.
 */
import * as THREE from "three";
import { COLORS, canvasTexture, glow, mat } from "../../scene3d";
import { glowSprite, rng } from "./space";

/** A material that ignores the lights: neon, plasma, glass glow. */
function neon(color: string, opacity = 1, additive = true): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1 || additive,
    opacity,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    depthWrite: !additive,
    toneMapped: false,
  });
}

// ------------------------------------------------------------------ orbital HQ

/**
 * The orbital HQ: a big wheel station (radius 1) with spokes, a lit rim, a
 * gold hub, and the zero-g ball pit in a glass bubble on top. The wheel
 * turns on `spin`.
 */
export function orbitalHq(): { group: THREE.Group; spin: THREE.Group } {
  const group = new THREE.Group();
  const spin = new THREE.Group();
  group.add(spin);
  const hull = mat("#e9ecf3", { rough: 0.45, metal: 0.3, emissive: "#5a6a90", ei: 0.35 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.17, 14, 64), hull);
  spin.add(ring);
  // Windows all round the rim, lit.
  const windows = new THREE.Mesh(new THREE.TorusGeometry(1, 0.075, 6, 64), neon(COLORS.cyan, 0.95));
  windows.position.z = 0.15;
  spin.add(windows);
  const windowsBack = windows.clone();
  windowsBack.position.z = -0.15;
  spin.add(windowsBack);
  for (let i = 0; i < 6; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2, 6), hull);
    spoke.rotation.z = (i * Math.PI) / 6;
    spin.add(spoke);
  }
  // Docking pods round the rim.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pod = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.34), mat("#cfd6e6", { metal: 0.4, rough: 0.4 }));
    pod.position.set(Math.cos(a) * 1.18, Math.sin(a) * 1.18, 0);
    pod.rotation.z = a;
    spin.add(pod);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.5, 20), mat(COLORS.gold, { emissive: COLORS.gold, ei: 0.5, rough: 0.35, metal: 0.4 }));
  hub.rotation.x = Math.PI / 2;
  group.add(hub);
  // The ball pit: a glass bubble full of coloured balls, floating.
  const pit = new THREE.Group();
  pit.position.set(0, 0, 0.55);
  const glass = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 24, 16),
    new THREE.MeshBasicMaterial({ color: "#bfefff", transparent: true, opacity: 0.18, depthWrite: false, toneMapped: false }),
  );
  pit.add(glass);
  const r = rng(31);
  const ballColors = [COLORS.pink, COLORS.gold, COLORS.cyan, COLORS.green, "#a68bff", "#ff6a5a"];
  for (let i = 0; i < 26; i++) {
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), glow(ballColors[i % ballColors.length]!, 0.9));
    const d = Math.cbrt(r()) * 0.3;
    const a = r() * Math.PI * 2;
    const b = Math.acos(2 * r() - 1);
    ball.position.set(Math.sin(b) * Math.cos(a) * d, Math.sin(b) * Math.sin(a) * d, Math.cos(b) * d);
    pit.add(ball);
  }
  group.add(pit);
  group.add(glowSprite("#7fd8ff", 4.2, 0.3));
  return { group, spin };
}

// ------------------------------------------------------------------ launch loop

/**
 * The launch loop: a glowing track 1 long along +x, arching up from its
 * start (inside Earth) to a launch gate at its end, with capsules racing
 * along it and flying off. `frame` places the capsules.
 */
export function launchLoop(): { group: THREE.Group; frame: (t: number, still: boolean) => void } {
  const group = new THREE.Group();
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.25, 0.2, 0),
    new THREE.Vector3(0.7, 0.18, 0),
    new THREE.Vector3(1, 0.08, 0),
  );
  const track = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.012, 8, false), mat("#e9ecf3", { emissive: "#7fd8ff", ei: 0.9, metal: 0.4, rough: 0.3 }));
  group.add(track);
  const halo = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.035, 8, false), neon("#47e0ff", 0.22));
  group.add(halo);
  // Struts every so often, holding the track's rails.
  for (let i = 1; i < 12; i++) {
    const p = curve.getPoint(i / 12);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 16), glow("#bfefff", 1.2));
    ring.position.copy(p);
    ring.lookAt(p.clone().add(curve.getTangent(i / 12)));
    group.add(ring);
  }
  // The launch gate at the end: a big lit ring the capsules shoot through.
  const end = curve.getPoint(1);
  const gate = new THREE.Group();
  gate.position.copy(end);
  gate.lookAt(end.clone().add(curve.getTangent(1)));
  gate.add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 10, 40), mat("#e9ecf3", { metal: 0.5, rough: 0.35 })));
  gate.add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.006, 6, 40), neon(COLORS.gold)));
  group.add(gate);
  const gateGlow = glowSprite(COLORS.gold, 0.3, 0.6);
  gateGlow.position.copy(end);
  group.add(gateGlow);
  // Capsules: bright heads with a glow each.
  const capsules = Array.from({ length: 4 }, () => {
    const c = new THREE.Group();
    c.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.04, 4, 8), neon("#ffffff", 1, false)));
    c.add(glowSprite("#ffd56a", 0.13, 0.9));
    group.add(c);
    return c;
  });
  const beyond = curve.getTangent(1).normalize();
  const tmp = new THREE.Vector3();
  return {
    group,
    frame: (t, still) => {
      capsules.forEach((c, i) => {
        const p = still ? 0.2 + i * 0.22 : (t / 3.4 + i / capsules.length) % 1;
        // Along the track for most of the trip, then off into space past the gate.
        if (p < 0.78) {
          const s = p / 0.78;
          curve.getPoint(s * s, tmp);
          c.position.copy(tmp);
          c.lookAt(tmp.add(curve.getTangent(s * s)));
          c.scale.setScalar(1);
        } else {
          const s = (p - 0.78) / 0.22;
          c.position.copy(end).addScaledVector(beyond, s * 0.5);
          c.scale.setScalar(1 - s);
        }
      });
    },
  };
}

// ------------------------------------------------------------------ the logo asteroid

/** The company's logo: a green disc with a dark H, as on the office wall. */
function logoTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx, w) => {
    const c = w / 2;
    ctx.fillStyle = "#3ecf8e";
    ctx.beginPath();
    ctx.arc(c, c, c - 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0f2a20";
    ctx.lineWidth = 30;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(c - 44, c - 62);
    ctx.lineTo(c - 44, c + 62);
    ctx.moveTo(c + 44, c - 62);
    ctx.lineTo(c + 44, c + 62);
    ctx.moveTo(c - 44, c);
    ctx.lineTo(c + 44, c);
    ctx.stroke();
  });
}

/**
 * An asteroid (radius 1) with the logo carved into its face and lit up.
 * `face` turns the carved side towards a point in world space (the camera).
 */
export function logoAsteroid(): { group: THREE.Group; rock: THREE.Mesh; face: (towards: THREE.Vector3) => void } {
  const group = new THREE.Group();
  const geometry = new THREE.DodecahedronGeometry(1, 1);
  const p = geometry.attributes.position!;
  const r = rng(17);
  for (let i = 0; i < p.count; i++) {
    const k = 0.85 + r() * 0.22;
    p.setXYZ(i, p.getX(i) * k * 1.15, p.getY(i) * k * 0.9, p.getZ(i) * k);
  }
  geometry.computeVertexNormals();
  const rock = new THREE.Mesh(geometry, mat("#8f8478", { rough: 0.95, flat: true, emissive: "#3a3530", ei: 0.6 }));
  group.add(rock);
  const carved = new THREE.Group();
  const logo = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshBasicMaterial({ map: logoTexture(), transparent: true, toneMapped: false }));
  logo.position.z = 1.02;
  carved.add(logo);
  const rim = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 48), neon(COLORS.green, 0.8));
  rim.position.z = 1.01;
  carved.add(rim);
  const shine = glowSprite(COLORS.green, 2.6, 0.45);
  shine.position.z = 1.1;
  carved.add(shine);
  group.add(carved);
  return {
    group,
    rock,
    face: (towards) => carved.lookAt(towards),
  };
}

// ------------------------------------------------------------------ the Mars elevator

/**
 * A space elevator 1 long, hanging from the top (the planet's centre) down
 * -y to a counterweight station, with climber cars going up and down.
 */
export function marsElevator(): { group: THREE.Group; frame: (t: number, still: boolean) => void } {
  const group = new THREE.Group();
  const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), mat("#ffe0c8", { emissive: "#ff9a6a", ei: 0.9, metal: 0.3, rough: 0.4 }));
  tether.position.y = -0.5;
  group.add(tether);
  const halo = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8, 1, true), neon("#ff8a5a", 0.2));
  halo.position.y = -0.5;
  group.add(halo);
  // The counterweight: a station with solar wings.
  const station = new THREE.Group();
  station.position.y = -1;
  const hull = mat("#e9ecf3", { rough: 0.4, metal: 0.4, emissive: "#4a5068", ei: 0.4 });
  station.add(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.14), hull));
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.025, 0.145), neon(COLORS.gold, 0.9, false));
  station.add(band);
  for (const side of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.008, 0.09), mat("#2a5dc8", { emissive: "#5fb4ff", ei: 0.7, metal: 0.6, rough: 0.3 }));
    wing.position.x = side * 0.22;
    station.add(wing);
  }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), glow(COLORS.red, 3));
  lamp.position.y = -0.07;
  station.add(lamp);
  station.add(glowSprite("#ffb08a", 0.5, 0.45));
  group.add(station);
  // Climber cars.
  const cars = Array.from({ length: 3 }, () => {
    const car = new THREE.Group();
    car.add(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.05), glow(COLORS.gold, 1.8)));
    car.add(glowSprite("#ffd56a", 0.16, 0.8));
    group.add(car);
    return car;
  });
  return {
    group,
    frame: (t, still) => {
      cars.forEach((car, i) => {
        const p = still ? 0.3 + i * 0.22 : 0.5 + 0.5 * Math.sin(t * 0.5 + i * 2.1);
        car.position.y = -0.08 - p * 0.84;
      });
    },
  };
}

// ------------------------------------------------------------------ Jupiter's ring

/**
 * A neon ring for a gas giant, `inner` to `outer` times the planet's
 * radius (1), flat on the planet's equator, painted in the company's
 * colours with the name running round it.
 */
export function neonRing(inner: number, outer: number): { group: THREE.Group; disc: THREE.Mesh } {
  const group = new THREE.Group();
  const tex = canvasTexture(1024, 1024, (ctx, w) => {
    const c = w / 2;
    const r = rng(5);
    const r0 = c * (inner / outer);
    for (let rad = c; rad > r0; rad -= 3) {
      const t = (rad - r0) / (c - r0);
      ctx.strokeStyle = `hsla(${290 + t * 70}, 95%, ${58 + r() * 12}%, ${0.4 + r() * 0.45})`;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(c, c, rad, 0, Math.PI * 2);
      ctx.stroke();
    }
    // The company's name, round and round, in a dark lane.
    const lane = r0 + (c - r0) * 0.5;
    ctx.strokeStyle = "rgba(20,8,30,0.85)";
    ctx.lineWidth = (c - r0) * 0.24;
    ctx.beginPath();
    ctx.arc(c, c, lane, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `800 ${Math.round((c - r0) * 0.17)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const word = "hustl.ai  ✦  ";
    const steps = 6;
    for (let k = 0; k < steps; k++) {
      ctx.save();
      ctx.translate(c, c);
      ctx.rotate((k / steps) * Math.PI * 2);
      const chars = [...word];
      chars.forEach((ch, j) => {
        ctx.save();
        ctx.rotate((j / chars.length) * ((Math.PI * 2) / steps));
        ctx.fillText(ch, 0, -lane);
        ctx.restore();
      });
      ctx.restore();
    }
  });
  const disc = new THREE.Mesh(
    new THREE.RingGeometry(inner, outer, 160),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
  );
  disc.rotation.x = -Math.PI / 2;
  group.add(disc);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(outer, 0.05, 8, 160), neon("#ff4fd8", 0.95));
  edge.rotation.x = -Math.PI / 2;
  group.add(edge);
  const edgeIn = new THREE.Mesh(new THREE.TorusGeometry(inner, 0.035, 8, 160), neon("#a68bff", 0.9));
  edgeIn.rotation.x = -Math.PI / 2;
  group.add(edgeIn);
  return { group, disc };
}

// ------------------------------------------------------------------ the starlight bottle

/**
 * The star-lifting rig: a stream of plasma pulled from a star (at the top,
 * y = 0) down through magnetic coils into a giant glass bottle 1 tall
 * whose top is at y = -0.25. The bottle fills, is capped, and starts again.
 */
export function starlightBottle(): { group: THREE.Group; frame: (t: number, still: boolean) => void } {
  const group = new THREE.Group();
  const H = 1;
  const top = -0.25;
  // The bottle's profile: base, shoulder, neck, lip.
  const profile = [
    [0, 0],
    [0.3, 0],
    [0.33, 0.04],
    [0.33, 0.58],
    [0.28, 0.7],
    [0.13, 0.8],
    [0.11, 0.92],
    [0.13, 0.95],
    [0.13, 1],
    [0, 1],
  ].map(([x, y]) => new THREE.Vector2(x! * H, y! * H));
  const bottle = new THREE.Group();
  bottle.position.y = top - H;
  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 40),
    new THREE.MeshBasicMaterial({ color: "#ffd8c0", transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
  );
  bottle.add(glass);
  const outline = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.LatheGeometry(profile, 10), 30), new THREE.LineBasicMaterial({ color: "#ffe2c8", transparent: true, opacity: 0.6, toneMapped: false }));
  bottle.add(outline);
  // The starlight inside, rising.
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1, 32), neon("#ff8a3d", 0.85, false));
  bottle.add(fill);
  const fillGlow = glowSprite("#ff8a3d", 1.4, 0.5);
  bottle.add(fillGlow);
  // A label: the company's logo on a white band.
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.336, 0.336, 0.16, 32, 1, true),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(512, 64, (ctx, w, h) => {
        ctx.fillStyle = "#f4f1ea";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1b1f2e";
        ctx.font = "800 34px sans-serif";
        ctx.textBaseline = "middle";
        for (let x = 10; x < w; x += 256) ctx.fillText("STARLIGHT™ 1L", x, h / 2 + 2);
      }),
      toneMapped: false,
    }),
  );
  label.position.y = 0.3;
  bottle.add(label);
  group.add(bottle);
  // The stream: a tapering column of plasma from the star to the neck.
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.11, -top, 16, 1, true), neon("#ffb070", 0.7));
  stream.position.y = top / 2;
  group.add(stream);
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.04, -top, 8, 1, true), neon("#ffffff", 0.9));
  core.position.y = top / 2;
  group.add(core);
  // The rig's coils round the stream.
  const coils = [0.3, 0.55, 0.8].map((k) => {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11 - k * 0.05, 0.018, 8, 32), mat("#cfd6e6", { metal: 0.6, rough: 0.35, emissive: "#47e0ff", ei: 0.5 }));
    coil.rotation.x = Math.PI / 2;
    coil.position.y = top * k;
    group.add(coil);
    return coil;
  });
  // Blobs of plasma travelling down.
  const blobs = Array.from({ length: 5 }, () => {
    const s = glowSprite("#ffd0a0", 0.14, 0.95);
    group.add(s);
    return s;
  });
  return {
    group,
    frame: (t, still) => {
      const level = still ? 0.6 : 0.12 + 0.78 * ((t / 14) % 1);
      fill.scale.y = level * 0.62;
      fill.position.y = (level * 0.62) / 2 + 0.01;
      fillGlow.position.y = level * 0.31;
      blobs.forEach((b, i) => {
        const p = still ? i / blobs.length : (t * 0.6 + i / blobs.length) % 1;
        b.position.y = top * p;
      });
      coils.forEach((c, i) => {
        const m = c.material as THREE.MeshStandardMaterial;
        m.emissiveIntensity = still ? 0.6 : 0.4 + 0.5 * Math.max(0, Math.sin(t * 4 - i * 1.2));
      });
    },
  };
}

// ------------------------------------------------------------------ the Dyson swarm

/**
 * A Dyson swarm round a star of radius 1: a few hundred glinting panels on
 * tilted orbits out to `outer`, each orbit drawn as a faint ring.
 */
export function dysonSwarm(outer: number, count: number): { group: THREE.Group; frame: (t: number) => void } {
  const group = new THREE.Group();
  const r = rng(99);
  const panels = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.28, 0.03, 0.18),
    new THREE.MeshStandardMaterial({ color: "#2a5dc8", emissive: "#5fb4ff", emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.3 }),
    count,
  );
  const shells = [0, 1, 2, 3, 4, 5];
  const radii = shells.map((k) => 1.9 + ((outer - 1.9) * k) / (shells.length - 1));
  const tilts = [0.15, -0.55, 0.95, -1.15, 1.4, -0.3].map((x, i) => new THREE.Euler(x, i * 0.9, x * 0.4));
  const orbits = Array.from({ length: count }, (_, i) => ({
    shell: i % shells.length,
    a: r() * Math.PI * 2,
    d: radii[i % shells.length]! * (0.97 + r() * 0.06),
    speed: (0.1 + r() * 0.05) * (i % 2 ? 1 : -1),
  }));
  for (const k of shells) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radii[k]!, 0, Math.sin(a) * radii[k]!).applyEuler(tilts[k]!));
    }
    group.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: "#7fc4ff", transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false })));
  }
  group.add(glowSprite("#7fc4ff", outer * 2.6, 0.16));
  const dummy = new THREE.Object3D();
  const v = new THREE.Vector3();
  group.add(panels);
  const frame = (t: number) => {
    orbits.forEach((o, i) => {
      const a = o.a + t * o.speed;
      v.set(Math.cos(a) * o.d, 0, Math.sin(a) * o.d).applyEuler(tilts[o.shell]!);
      dummy.position.copy(v);
      dummy.lookAt(0, 0, 0);
      dummy.updateMatrix();
      panels.setMatrixAt(i, dummy.matrix);
    });
    panels.instanceMatrix.needsUpdate = true;
  };
  frame(0);
  return { group, frame };
}

// ------------------------------------------------------------------ the wormhole

/**
 * A wormhole mouth (radius 1) with a toll booth, a barrier, a blinking
 * beacon and a queue of ships waiting to pay. The mouth turns on `swirl`;
 * `frame` blinks the beacon.
 */
export function wormhole(): { group: THREE.Group; swirl: THREE.Mesh; frame: (t: number, still: boolean) => void } {
  const group = new THREE.Group();
  const swirlTex = canvasTexture(512, 512, (ctx, w) => {
    const c = w / 2;
    ctx.fillStyle = "rgba(10,4,30,0.85)";
    ctx.beginPath();
    ctx.arc(c, c, c * 0.96, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 360; i++) {
      const t = i / 360;
      const a = t * Math.PI * 11;
      const rad = c * (1 - t) * 0.95;
      ctx.strokeStyle = `hsla(${250 + t * 80}, 90%, ${55 + t * 30}%, ${0.2 + t * 0.6})`;
      ctx.lineWidth = 10 * (1 - t) + 1.5;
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
    new THREE.CircleGeometry(1, 64),
    new THREE.MeshBasicMaterial({ map: swirlTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }),
  );
  group.add(swirl);
  group.add(new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 12, 64), neon("#a68bff")));
  group.add(new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.025, 8, 64), neon("#ff4fd8", 0.8)));
  group.add(glowSprite("#a68bff", 4.2, 0.35));
  // The toll booth, beside the mouth.
  const booth = new THREE.Group();
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.3), mat("#f4f1ea", { emissive: "#5a5a6a", ei: 0.4 }));
  booth.add(cabin);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.38), mat(COLORS.red, { emissive: COLORS.red, ei: 0.4 }));
  roof.position.y = 0.235;
  booth.add(roof);
  const window_ = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.13, 0.22), glow(COLORS.gold, 1.6));
  window_.position.y = 0.06;
  booth.add(window_);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.13),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(256, 80, (ctx, w, h) => {
        ctx.fillStyle = "#ffcf4d";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#1b1f2e";
        ctx.font = "900 52px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("TOLL", w / 2, h / 2 + 3);
      }),
      toneMapped: false,
    }),
  );
  sign.position.set(0, 0.36, 0.16);
  booth.add(sign);
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.04, 0.04), mat(COLORS.red, { emissive: COLORS.red, ei: 0.5 }));
  bar.position.set(-0.52, -0.05, 0);
  booth.add(bar);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glow("#ffb020", 3));
  beacon.position.y = 0.31;
  booth.add(beacon);
  const beaconGlow = glowSprite("#ffb020", 0.7, 0.9);
  beaconGlow.position.y = 0.31;
  booth.add(beaconGlow);
  booth.position.set(1.45, -0.6, 0.15);
  group.add(booth);
  // The queue: ships waiting their turn, nose to tail.
  for (let i = 0; i < 4; i++) {
    const ship = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), mat("#e9ecf3", { emissive: "#6a7290", ei: 0.4 }));
    hull.rotation.z = Math.PI / 2;
    ship.add(hull);
    const engine = glowSprite("#47e0ff", 0.16, 0.9);
    engine.position.x = 0.12;
    ship.add(engine);
    ship.position.set(1.35 + i * 0.3, -0.92 - (i % 2) * 0.04, 0.2);
    group.add(ship);
  }
  return {
    group,
    swirl,
    frame: (t, still) => {
      const on = still || Math.sin(t * 5) > 0;
      (beaconGlow.material as THREE.SpriteMaterial).opacity = on ? 0.95 : 0.15;
      beacon.visible = on;
    },
  };
}
