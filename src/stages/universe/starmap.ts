/**
 * The Universe stage's star map, built on the shared 3D kit's host. The map
 * is a plane of orbits seen at an angle, with the Sun at its centre. The
 * camera frames Earth at first and pulls back each time a colony is founded
 * (a fade with reduced motion). The player turns the map by dragging; the
 * content turns about the middle of the view, so the frame always fits.
 *
 * Colonies show lit domes and a halo once founded; fleets are lights
 * shuttling on arcs between Earth and their colony (at most a few per
 * route, the chip says how many); the colony worked by hand has one bright
 * ship travelling out as the work progresses. An anomaly is a pulsing
 * signal on the map with a countdown ring to click. Every equipment and
 * wonder adds something to the map.
 */
import * as THREE from "three";
import { GIG_COLORS, W, keepInLight } from "../../scene3d";
import type { FrameInfo, SceneHost, SceneHostOptions, SceneLabel, SceneUpdate } from "../../scene3d";
import {
  BELT, BELT_ROCK, EARTH, EUROPA_ORBIT, JUPITER, MARS, MOON_ORBIT, ORBITS, PROXIMA, PROXIMA_B_ORBIT, RADIUS, SATURN, SUN, TITAN_ORBIT,
  TRAPPIST, YOUR_STAR, displayScale, frameFor,
} from "./layout";
import type { Frame, P3, Satellite } from "./layout";
import {
  anomalyPiece, asteroidBelt, circleLine, colonyBase, dysonSwarm, elevator, flatRing, glowSprite, launchTower, planet, rings, rng, skyTexture,
  simulationCube, softDot, starBody, starDust, station, wormhole,
} from "./space";
import type { Body } from "./space";

/** Turning the map: written by the view's pointer handlers, read every frame. */
export interface MapNav {
  /** Radians the map is turned. */
  angle: number;
  /** Radians per second, while coasting after a drag. */
  spin: number;
  dragging: boolean;
}

export interface StarMapData {
  /** Per colony, in colony order: founded yet. */
  founded: readonly boolean[];
  /** Fleets per colony. */
  fleets: readonly number[];
  /** Seconds one fleet run takes, per colony (sets how fast its lights travel). */
  durations: readonly number[];
  /** The colony worked by hand, as an index, or -1. */
  working: number;
  progress: number;
  /** Ids of equipment and wonders owned. */
  owned: readonly string[];
  /** The anomaly up now, if any. */
  anomaly: { remaining: number; duration: number; payout: string } | null;
  /** Claims the anomaly (the shell's signature trigger). */
  claim: () => void;
  nav: MapNav;
}

/** The map starts turned so the Sun is in front of Earth: its lit side faces the camera. */
export const START_ANGLE = Math.PI * 0.9;

/** Short place names for the chips on the map, in colony order. */
export const PLACE_NAMES = ["Moon", "Mars", "Asteroid belt", "Europa", "Titan", "Proxima b", "TRAPPIST-1"] as const;

export const STAR_MAP_OPTIONS: SceneHostOptions = {
  camera: { bounds: boundsOf(frameFor(1)), elevation: 40, azimuth: 45, padding: 0.04, sway: 0.8 },
  lights: { sky: "#6f7fb8", ground: "#141420", hemi: 0.55, keyColor: "#fff1dc", keyIntensity: 0.35, keyFrom: [0, 0, 400], fillIntensity: 0.7, fillFrom: [300, 300, 200] },
  background: "#05060c",
  exposure: 1.15,
  bloom: 0.6,
  occlusion: false,
};

/** The box handed to the host for a frame: a circle of radius r fits it exactly from the camera's 45° azimuth. */
function boundsOf(f: Frame) {
  const a = f.r / Math.SQRT2;
  return { min: [f.u - a, f.v - a, -f.z] as const, max: [f.u + a, f.v + a, f.z] as const };
}

const v3 = (p: P3) => W(p[0], p[1], p[2]);

/** How big each body is kept as a share of the view's radius. */
const SHARE = { sun: 0.032, earth: 0.03, moon: 0.014, mars: 0.022, rock: 0.017, jupiter: 0.04, europa: 0.015, saturn: 0.034, titan: 0.015, dwarf: 0.03, exo: 0.015 };

/** Fleet lights drawn per route at most; the chip gives the real count. */
const LIGHTS_PER_ROUTE = 12;
const TRAIL = 3;
const ROUTE_POINTS = 48;

const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

interface Colony {
  body: Body;
  /** Where its body is now, in the map group's coordinates (Three axes). */
  pos: THREE.Vector3;
  base: THREE.Group;
  halo: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  /** Route lines from Earth: out (high arc) and back (low arc). */
  out: THREE.Line;
  back: THREE.Line;
  curveOut: THREE.QuadraticBezierCurve3;
  curveBack: THREE.QuadraticBezierCurve3;
  label: SceneLabel;
  labelText: string;
  displayR: number;
}

/** Builds the star map into the host and returns its per-frame update. */
export function setupStarMap(host: SceneHost): SceneUpdate<StarMapData> {
  // The pivot sits at the middle of the view and turns; the map inside it is offset back.
  const pivot = new THREE.Group();
  const map = new THREE.Group();
  pivot.add(map);
  host.root.group.add(pivot);

  // ---- the far sky, fixed to the camera, and nearer star dust turning with the map
  host.scene.add(host.camera);
  const skyTex = skyTexture();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: skyTex, depthWrite: false, toneMapped: false }));
  sky.position.z = -1150;
  sky.renderOrder = -10;
  host.camera.add(sky);
  const dust = starDust(420);
  pivot.add(dust);

  // ---- the plane: a polar grid round the Sun and the planets' orbits
  const grid = new THREE.Group();
  for (const r of [25, 50, 100, 150, 200, 300, 400, 500]) grid.add(circleLine(r, "#8aa0ff", 0.07, 192));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    grid.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(Math.cos(a) * 12, 0, Math.sin(a) * 12), new THREE.Vector3(Math.cos(a) * 520, 0, Math.sin(a) * 520)]),
        new THREE.LineBasicMaterial({ color: "#8aa0ff", transparent: true, opacity: 0.045, depthWrite: false }),
      ),
    );
  }
  map.add(grid);
  const orbitLines = ORBITS.map((o) => {
    const line = circleLine(o.r, "#c8d2ff", 0.16, 192);
    map.add(line);
    return { line, gig: o.gig };
  });
  const belt = asteroidBelt(BELT.inner, BELT.outer, 340);
  map.add(belt.mesh, belt.band);

  // ---- bodies
  const sun = starBody("sun", RADIUS.sun, "#ffb347");
  sun.group.position.copy(v3(SUN));
  map.add(sun.group);
  const sunLight = keepInLight(new THREE.PointLight("#fff2dd", 3.2, 0, 0));
  map.add(sunLight);

  const earth = planet("earth", RADIUS.earth, "#6fb6ff");
  earth.group.position.copy(v3(EARTH));
  map.add(earth.group);
  const moon = planet("moon", RADIUS.moon);
  const mars = planet("mars", RADIUS.mars, "#ff9a6a");
  mars.group.position.copy(v3(MARS));
  const rock = planet("rock", RADIUS.rock);
  rock.group.position.copy(v3(BELT_ROCK));
  const jupiter = planet("jupiter", RADIUS.jupiter, "#f0c89a");
  jupiter.group.position.copy(v3(JUPITER));
  const europa = planet("europa", RADIUS.europa);
  const saturn = planet("saturn", RADIUS.saturn, "#f3dca0");
  saturn.group.position.copy(v3(SATURN));
  saturn.group.rotation.z = 0.35;
  const plainRings = rings(RADIUS.saturn * 1.35, RADIUS.saturn * 2.3, false);
  const brandRings = rings(RADIUS.saturn * 1.35, RADIUS.saturn * 2.3, true);
  saturn.fixed.add(plainRings, brandRings);
  const titan = planet("titan", RADIUS.titan, "#ffb35a");
  const proxima = starBody("dwarf", RADIUS.dwarf, "#ff6a3d");
  proxima.group.position.copy(v3(PROXIMA));
  const proximaB = planet("exo", RADIUS.exo, "#9fd8ff");
  const trappist = starBody("dwarf", RADIUS.dwarf * 0.8, "#ff4a3d");
  trappist.group.position.copy(v3(TRAPPIST));
  for (const b of [moon, mars, rock, jupiter, europa, saturn, titan, proxima, proximaB, trappist]) map.add(b.group);
  for (const p of [PROXIMA, TRAPPIST]) {
    const l = keepInLight(new THREE.PointLight("#ffb090", 2.4, 70, 0));
    l.position.copy(v3(p));
    map.add(l);
  }
  // TRAPPIST-1's seven little planets, on their own tight orbits.
  const trappistPlanets = Array.from({ length: 7 }, (_, i) => {
    const colors = ["#c98a6a", "#b8a48a", "#7aa0c8", "#6fb08a", "#c8b48a", "#8a9ac8", "#a88ac8"];
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.42 + (i % 3) * 0.08, 16, 12), new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.8 }));
    trappist.fixed.add(m);
    return { m, d: 4.4 + i * 1.25, speed: 0.9 / (1 + i * 0.5), a: i * 1.7 };
  });
  for (let i = 0; i < 7; i++) {
    const c = circleLine(4.4 + i * 1.25, "#ffb0a0", 0.12, 64);
    trappist.fixed.add(c);
  }
  // Drop lines from the stars off the plane down to it, with a mark where they land: depth at a glance.
  const dropLine = (p: P3, color: string) => {
    const g = new THREE.Group();
    g.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([v3(p), W(p[0], p[1], 0)]),
        new THREE.LineDashedMaterial({ color, dashSize: 3, gapSize: 2.5, transparent: true, opacity: 0.45, depthWrite: false }),
      ),
    );
    (g.children[0] as THREE.Line).computeLineDistances();
    const foot = flatRing(2.2, 2.9, color, 0.4);
    foot.position.copy(W(p[0], p[1], 0));
    g.add(foot);
    map.add(g);
    return g;
  };
  dropLine(PROXIMA, "#ff8a6a");
  dropLine(TRAPPIST, "#ff7a6a");

  // ---- colonies: bases, halos, routes and chips
  const colonyBodies = [moon, mars, rock, europa, titan, proximaB, trappist];
  const colonies: Colony[] = colonyBodies.map((body, i) => {
    const color = GIG_COLORS[i]!;
    const base = colonyBase(body.radius, color);
    body.fixed.add(base);
    const halo = flatRing(body.radius * 1.75, body.radius * 1.95, color, 0.55);
    body.fixed.add(halo);
    const line = (opacity: number) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(ROUTE_POINTS * 3), 3));
      const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }));
      l.frustumCulled = false;
      map.add(l);
      return l;
    };
    const label = host.label("scene3d-label uni-chip");
    label.show(false);
    return {
      body,
      pos: new THREE.Vector3(),
      base,
      halo,
      out: line(0.65),
      back: line(0.3),
      curveOut: new THREE.QuadraticBezierCurve3(),
      curveBack: new THREE.QuadraticBezierCurve3(),
      label,
      labelText: "",
      displayR: body.radius,
    };
  });

  // ---- fleet lights: heads and fading trails, one buffer each for every route
  const dot = softDot();
  const makePoints = (n: number, size: number) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3), 3));
    g.setDrawRange(0, 0);
    const p = new THREE.Points(
      g,
      new THREE.PointsMaterial({ size, sizeAttenuation: false, map: dot, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    );
    p.frustumCulled = false;
    map.add(p);
    return p;
  };
  const heads = makePoints(7 * LIGHTS_PER_ROUTE + 12, 11);
  const trails = makePoints((7 * LIGHTS_PER_ROUTE + 12) * TRAIL, 5);

  // ---- what the player bought
  const tower = launchTower(RADIUS.earth);
  earth.fixed.add(tower);
  const lift = elevator(RADIUS.earth);
  lift.rotation.z = -0.35;
  earth.fixed.add(lift);
  const hq = station(RADIUS.earth * 0.42);
  earth.fixed.add(hq);
  const swarm = dysonSwarm(RADIUS.sun, 260);
  sun.fixed.add(swarm.group);
  const hole = wormhole(RADIUS.earth * 0.75);
  earth.fixed.add(hole.group);
  hole.group.position.set(-RADIUS.earth * 3.6, RADIUS.earth * 0.8, RADIUS.earth * 1.4);
  const moonLogo = new THREE.Mesh(
    new THREE.CircleGeometry(RADIUS.moon * 0.62, 32),
    new THREE.MeshBasicMaterial({ map: logoTexture(), transparent: true, toneMapped: false, depthWrite: false }),
  );
  const moonLogoGlow = glowSprite("#ffc94d", RADIUS.moon * 2.6, 0.32);
  moon.fixed.add(moonLogo, moonLogoGlow);
  const yourStar = new THREE.Group();
  yourStar.add(glowSprite("#ffd56a", 16, 1), glowSprite("#ffffff", 5, 0.9), spikes("#ffe6a0", 26));
  yourStar.position.copy(v3(YOUR_STAR));
  map.add(yourStar);
  const yourStarDrop = dropLine(YOUR_STAR, "#ffd56a");
  const yourStarLabel = host.label("scene3d-label uni-chip uni-chip-gold");
  yourStarLabel.el.textContent = "★ Your Star™";
  yourStarLabel.follow(yourStar, 9);
  const sim = simulationCube();
  map.add(sim.group);
  // Rockets leaving the launch pad: a few points in flight at once.
  const rockets = makePoints(5 * 4, 6);

  // ---- the anomaly
  const anomaly = anomalyPiece();
  anomaly.fade(0);
  map.add(anomaly.group);
  const anomalyLabel = host.label("uni-anomaly-anchor");
  anomalyLabel.el.innerHTML = `
    <button type="button" class="uni-anomaly" aria-label="Decode the anomaly">
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <circle class="uni-anomaly-track" cx="36" cy="36" r="31" />
        <circle class="uni-anomaly-time" cx="36" cy="36" r="31" pathLength="100" />
      </svg>
      <span class="uni-anomaly-tag"><strong>Anomaly</strong><span class="uni-anomaly-pay"></span><span class="uni-anomaly-left"></span></span>
    </button>`;
  const anomalyButton = anomalyLabel.el.querySelector("button")!;
  const anomalyTime = anomalyLabel.el.querySelector<SVGCircleElement>(".uni-anomaly-time")!;
  const anomalyPay = anomalyLabel.el.querySelector<HTMLElement>(".uni-anomaly-pay")!;
  const anomalyLeft = anomalyLabel.el.querySelector<HTMLElement>(".uni-anomaly-left")!;
  anomalyLabel.follow(anomaly.group);
  anomalyLabel.show(false);
  const burst = host.label("uni-burst");
  burst.show(false);

  let latest: StarMapData | null = null;
  const signal = { up: false, claimedAt: -10, payout: "", fadeOut: 0, burstAt: -10 };
  anomalyButton.addEventListener("pointerdown", (e) => e.stopPropagation());
  anomalyButton.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!latest?.anomaly) return;
    signal.claimedAt = clock;
    signal.payout = latest.anomaly.payout;
    latest.claim();
  });

  // ---- camera state
  let view: Frame | null = null;
  let target: Frame | null = null;
  let from: Frame | null = null;
  let moveT = 1;
  let fadeT = 1;
  const MOVE_SECONDS = 2.8;
  const fade = document.createElement("div");
  fade.className = "uni-fade";
  host.overlay.appendChild(fade);
  let clock = 0;
  let lastFramed = "";

  const frameView = (f: Frame) => {
    const key = `${f.u.toFixed(3)},${f.v.toFixed(3)},${f.r.toFixed(3)},${f.z.toFixed(3)}`;
    if (key === lastFramed) return;
    lastFramed = key;
    host.frameBounds(boundsOf(f));
  };

  const satellite = (parent: Body, parentDisplay: number, child: Body, childDisplay: number, s: Satellite, t: number, out: THREE.Vector3) => {
    const orbit = Math.max(s.orbit, parentDisplay * 1.7 + childDisplay * 1.6);
    const a = (s.phase * Math.PI) / 180 + (t / s.period) * Math.PI * 2;
    out.set(Math.cos(a) * orbit, 0, Math.sin(a) * orbit).add(parent.group.position);
    child.group.position.copy(out);
    return orbit;
  };
  const satelliteLines = [
    { parent: earth, s: MOON_ORBIT, line: circleLine(1, "#c8d2ff", 0.2) },
    { parent: jupiter, s: EUROPA_ORBIT, line: circleLine(1, "#c8d2ff", 0.18) },
    { parent: saturn, s: TITAN_ORBIT, line: circleLine(1, "#c8d2ff", 0.18) },
    { parent: proxima, s: PROXIMA_B_ORBIT, line: circleLine(1, "#ffc0a0", 0.2) },
  ];
  for (const s of satelliteLines) map.add(s.line);

  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const color = new THREE.Color();
  const screenSize = new THREE.Vector2();

  return (data, f) => {
    latest = data;
    clock = f.t;
    const still = f.reducedMotion;
    const t = still ? 0 : f.t;

    // ---- turning: inertia after a drag, a slow drift otherwise
    const nav = data.nav;
    if (!nav.dragging) {
      if (Math.abs(nav.spin) > 0.001) {
        nav.angle += nav.spin * f.dt;
        nav.spin *= Math.pow(0.04, f.dt);
      } else if (!still) nav.angle += f.dt * 0.012;
    }

    // ---- framing: pull back when a colony is founded
    const founded = Math.max(1, data.founded.filter(Boolean).length);
    const goal = frameFor(founded);
    if (!view || !target) {
      view = goal;
      target = goal;
    } else if (goal !== target) {
      from = { ...view };
      target = goal;
      moveT = 0;
      if (still) fadeT = 0;
    }
    if (still && fadeT < 1) {
      // A fade: out, jump, back in.
      fadeT = Math.min(1, fadeT + f.dt / 0.9);
      if (fadeT >= 0.5) view = target;
      fade.style.opacity = String(1 - Math.abs(fadeT * 2 - 1));
      moveT = 1;
    } else if (moveT < 1 && from) {
      moveT = Math.min(1, moveT + f.dt / MOVE_SECONDS);
      const k = easeInOut(moveT);
      view = {
        u: from.u + (target.u - from.u) * k,
        v: from.v + (target.v - from.v) * k,
        r: Math.exp(Math.log(from.r) + (Math.log(target.r) - Math.log(from.r)) * k),
        z: from.z + (target.z - from.z) * k,
      };
      fade.style.opacity = "0";
    } else {
      view = target;
      fade.style.opacity = "0";
    }
    const R = view.r;
    pivot.position.copy(W(view.u, view.v, 0));
    map.position.copy(W(-view.u, -view.v, 0));
    pivot.rotation.y = nav.angle;
    frameView(view);

    // ---- the sky behind, filling the view; it slides as the map turns
    const cam = host.camera;
    const vw = cam.right - cam.left;
    const vh = cam.top - cam.bottom;
    sky.scale.set(vw, vh, 1);
    host.renderer.getSize(screenSize);
    skyTex.repeat.set(screenSize.x / 1024, screenSize.y / 1024);
    skyTex.offset.set(-nav.angle * 0.35, 0.2);
    dust.scale.setScalar(R * 1.05);

    // ---- bodies keep a visible size as the camera pulls back
    const scaleBody = (b: Body, share: number) => {
      const s = displayScale(b.radius, share, R);
      b.group.scale.setScalar(s);
      return b.radius * s;
    };
    scaleBody(sun, SHARE.sun);
    const earthR = scaleBody(earth, SHARE.earth);
    const moonR = scaleBody(moon, SHARE.moon);
    scaleBody(mars, SHARE.mars);
    scaleBody(rock, SHARE.rock);
    const jupiterR = scaleBody(jupiter, SHARE.jupiter);
    const europaR = scaleBody(europa, SHARE.europa);
    const saturnR = scaleBody(saturn, SHARE.saturn);
    const titanR = scaleBody(titan, SHARE.titan);
    const proximaR = scaleBody(proxima, SHARE.dwarf);
    const proximaBR = scaleBody(proximaB, SHARE.exo);
    scaleBody(trappist, SHARE.dwarf);
    belt.scale(Math.max(1, (R / 104) * 0.9));
    yourStar.scale.setScalar(Math.max(1, R / 160));

    const orbitR = [
      satellite(earth, earthR, moon, moonR, MOON_ORBIT, t, tmp),
      satellite(jupiter, jupiterR, europa, europaR, EUROPA_ORBIT, t, tmp),
      satellite(saturn, saturnR, titan, titanR, TITAN_ORBIT, t, tmp),
      satellite(proxima, proximaR, proximaB, proximaBR, PROXIMA_B_ORBIT, t, tmp),
    ];
    satelliteLines.forEach((s, i) => {
      s.line.position.copy(s.parent.group.position);
      s.line.scale.setScalar(orbitR[i]!);
    });

    // Spin.
    const spinRate = still ? 0 : f.dt;
    earth.spin.rotation.y += spinRate * 0.12;
    moon.spin.rotation.y += spinRate * 0.05;
    mars.spin.rotation.y += spinRate * 0.1;
    rock.spin.rotation.y += spinRate * 0.3;
    rock.spin.rotation.x += spinRate * 0.1;
    jupiter.spin.rotation.y += spinRate * 0.2;
    saturn.spin.rotation.y += spinRate * 0.18;
    europa.spin.rotation.y += spinRate * 0.08;
    titan.spin.rotation.y += spinRate * 0.08;
    sun.spin.rotation.y += spinRate * 0.03;
    proxima.spin.rotation.y += spinRate * 0.05;
    proximaB.spin.rotation.y += spinRate * 0.1;
    trappistPlanets.forEach((p, i) => {
      const a = p.a + t * p.speed;
      p.m.position.set(Math.cos(a) * p.d, 0, Math.sin(a) * p.d);
      p.m.visible = i < 7;
    });

    // ---- orbits of founded colonies light up in their colour
    orbitLines.forEach((o) => {
      const i = PLACE_IDS.indexOf(o.gig);
      const on = data.founded[i] ?? false;
      const m = o.line.material as THREE.LineBasicMaterial;
      m.color.set(on ? GIG_COLORS[i]! : "#c8d2ff");
      m.opacity = on ? 0.38 : 0.14;
    });

    // ---- colonies
    const owned = new Set(data.owned);
    const earthPos = earth.group.position;
    let headCount = 0;
    let trailCount = 0;
    const headPos = heads.geometry.attributes.position as THREE.BufferAttribute;
    const headCol = heads.geometry.attributes.color as THREE.BufferAttribute;
    const trailPos = trails.geometry.attributes.position as THREE.BufferAttribute;
    const trailCol = trails.geometry.attributes.color as THREE.BufferAttribute;
    const putHead = (p: THREE.Vector3, c: THREE.Color) => {
      headPos.setXYZ(headCount, p.x, p.y, p.z);
      headCol.setXYZ(headCount, c.r, c.g, c.b);
      headCount++;
    };
    const putTrail = (p: THREE.Vector3, c: THREE.Color, k: number) => {
      trailPos.setXYZ(trailCount, p.x, p.y, p.z);
      trailCol.setXYZ(trailCount, c.r * k, c.g * k, c.b * k);
      trailCount++;
    };
    const along = (fromEarth: boolean, c: Colony, s: number, out: THREE.Vector3) =>
      fromEarth ? c.curveOut.getPoint(Math.max(0, Math.min(1, s)), out) : c.curveBack.getPoint(1 - Math.max(0, Math.min(1, s)), out);

    colonies.forEach((c, i) => {
      const isFounded = data.founded[i] ?? false;
      const fleets = data.fleets[i] ?? 0;
      const working = data.working === i;
      c.displayR = c.body.radius * c.body.group.scale.x;
      c.body.group.getWorldPosition(tmp);
      c.pos.copy(c.body.group.position);
      c.base.visible = isFounded;
      c.halo.visible = isFounded;
      const pulse = working && !still ? 0.5 + 0.5 * Math.sin(f.t * 5) : 0.6;
      c.halo.material.opacity = working ? 0.45 + 0.5 * pulse : 0.4;
      c.halo.scale.setScalar(working ? 1 + 0.12 * pulse : 1);

      // Routes: a high arc out from Earth, a lower one back.
      const showRoute = isFounded && (fleets > 0 || working) && i !== -1;
      c.out.visible = showRoute;
      c.back.visible = showRoute && fleets > 0;
      if (showRoute) {
        // From Earth's surface to the colony's, never through either body.
        const dir = tmp2.copy(c.pos).sub(earthPos).normalize();
        const start = earthPos.clone().addScaledVector(dir, earthR * 1.05);
        const end = c.pos.clone().addScaledVector(dir, -c.displayR * 1.2);
        const dist = start.distanceTo(end);
        const mid = start.clone().add(end).multiplyScalar(0.5);
        const lift = Math.max(dist * 0.32, earthR * 1.6);
        c.curveOut.v0.copy(start).y += earthR * 0.6;
        c.curveOut.v1.copy(mid).y += lift;
        c.curveOut.v2.copy(end).y += c.displayR * 0.8;
        c.curveBack.v0.copy(start).y -= earthR * 0.3;
        c.curveBack.v1.copy(mid).y += lift * 0.3;
        c.curveBack.v2.copy(end).y -= c.displayR * 0.3;
        writeLine(c.out, c.curveOut);
        writeLine(c.back, c.curveBack);
      }

      // Fleet lights: up to a dozen per route, evenly spaced on a loop out and back.
      if (isFounded && fleets > 0) {
        color.set(GIG_COLORS[i]!).lerp(WHITE, 0.4);
        const n = Math.min(fleets, LIGHTS_PER_ROUTE);
        const period = 5 + 7 * Math.min(1, c.curveOut.v0.distanceTo(c.curveOut.v2) / R) + Math.min(6, (data.durations[i] ?? 4) / 20);
        for (let k = 0; k < n; k++) {
          const phase = (t / period + k / n + i * 0.137) % 1;
          const outbound = phase < 0.5;
          const s = outbound ? phase * 2 : (phase - 0.5) * 2;
          putHead(along(outbound, c, s, tmp), color);
          if (!still) for (let j = 1; j <= TRAIL; j++) putTrail(along(outbound, c, s - j * 0.018, tmp), color, 0.75 - j * 0.2);
        }
      }

      // The colony worked by hand: one bright ship flying out as the work progresses.
      if (working) {
        const p = data.progress;
        putHead(along(true, c, p, tmp), SHIP);
        for (let j = 1; j <= TRAIL; j++) putTrail(along(true, c, p - j * 0.02, tmp), SHIP, 0.8 - j * 0.2);
      }
    });

    // Rockets from the launch pad: little lights climbing away from Earth.
    let rocketCount = 0;
    if (owned.has("launchpad") && !still) {
      const rp = rockets.geometry.attributes.position as THREE.BufferAttribute;
      const rc = rockets.geometry.attributes.color as THREE.BufferAttribute;
      for (let k = 0; k < 4; k++) {
        const p = (f.t / 3.2 + k / 4) % 1;
        const a = k * 1.9;
        for (let j = 0; j < 4; j++) {
          const q = Math.max(0, p - j * 0.03);
          const h = earthR * (1.05 + q * 4.5);
          const sway = q * q * earthR * 2.5;
          tmp.set(Math.cos(a) * sway, h, Math.sin(a) * sway).add(earthPos);
          rp.setXYZ(rocketCount, tmp.x, tmp.y, tmp.z);
          const fadeK = (1 - p) * (1 - j * 0.25);
          rc.setXYZ(rocketCount, fadeK, 0.8 * fadeK, 0.45 * fadeK);
          rocketCount++;
        }
      }
      rp.needsUpdate = true;
      rc.needsUpdate = true;
    }
    rockets.geometry.setDrawRange(0, rocketCount);

    headPos.needsUpdate = true;
    headCol.needsUpdate = true;
    trailPos.needsUpdate = true;
    trailCol.needsUpdate = true;
    heads.geometry.setDrawRange(0, headCount);
    trails.geometry.setDrawRange(0, trailCount);

    // ---- what the player bought
    tower.visible = owned.has("launchpad");
    lift.visible = owned.has("space-elevator");
    if (lift.visible) {
      const car = lift.getObjectByName("car")!;
      const h = lift.userData.height as number;
      const p = still ? 0.4 : 0.5 + 0.5 * Math.sin(f.t * 0.6);
      car.position.y = RADIUS.earth + h * p;
    }
    hq.visible = owned.has("orbital-hq");
    if (hq.visible) {
      const a = 0.8 + t * 0.25;
      const d = RADIUS.earth * 2.1;
      hq.position.set(Math.cos(a) * d, RADIUS.earth * 0.9, Math.sin(a) * d);
      hq.rotation.set(0.35, t * 0.6, 0.2);
    }
    swarm.group.visible = owned.has("dyson");
    if (swarm.group.visible) swarm.frame(t);
    hole.group.visible = owned.has("wormhole");
    if (hole.group.visible) {
      hole.swirl.rotation.z = -t * 1.4;
      hole.group.lookAt(host.camera.position);
    }
    const logo = owned.has("moon-logo");
    moonLogo.visible = logo;
    moonLogoGlow.visible = logo;
    if (logo) {
      // The logo sits on the Moon's side that faces the camera.
      moonLogo.position.copy(moon.fixed.worldToLocal(tmp.copy(host.camera.position))).normalize().multiplyScalar(RADIUS.moon * 1.03);
      moonLogo.lookAt(host.camera.position);
    }
    brandRings.visible = owned.has("ring");
    plainRings.visible = !brandRings.visible;
    const star = owned.has("star");
    yourStar.visible = star;
    yourStarDrop.visible = star;
    sim.group.visible = owned.has("simulation");
    if (sim.group.visible) {
      sim.group.position.copy(W(SIM_AT[0], SIM_AT[1], 0)).setY(R * 0.2);
      sim.group.scale.setScalar((R * 0.16) / 34);
      sim.frame(f.t, still, -nav.angle);
    }

    // ---- the anomaly
    updateAnomaly(data, f, R);

    // ---- chips: names and fleet counts, decluttered so none overlap
    updateChips(data, star);
  };

  // ------------------------------------------------------------ anomaly

  function updateAnomaly(data: StarMapData, f: FrameInfo, R: number) {
    const a = data.anomaly;
    const still = f.reducedMotion;
    if (a && !signal.up) {
      signal.up = true;
      signal.fadeOut = 0;
      placeAnomaly(R);
    }
    if (a) {
      anomaly.fade(1);
      const size = R * 0.035;
      anomaly.group.scale.setScalar(size);
      const height = anomaly.group.position.y;
      anomaly.beam.scale.set(1, height / size, 1);
      anomaly.beam.position.y = -height / size / 2;
      anomaly.frame(f.t, still);
      anomalyLabel.show(true);
      const left = Math.max(0, a.remaining / a.duration);
      anomalyTime.style.strokeDashoffset = String(100 - left * 100);
      anomalyLabel.el.dataset.urgent = a.remaining < 5 ? "true" : "false";
      anomalyPay.textContent = `+${a.payout}`;
      anomalyLeft.textContent = `${Math.ceil(a.remaining)}s`;
      return;
    }
    if (signal.up) {
      // Gone: claimed (a burst and the amount) or missed (it just fades).
      signal.up = false;
      anomalyLabel.show(false);
      if (f.t - signal.claimedAt < 2) {
        signal.burstAt = f.t;
        burst.el.textContent = `+${signal.payout}`;
        burst.at(0, 0, 0);
        anomaly.group.getWorldPosition(tmp);
        burst.follow(anomaly.group);
        burst.show(true);
        signal.fadeOut = 0.01;
      } else signal.fadeOut = 0.01;
    }
    if (signal.fadeOut > 0) {
      const claimed = f.t - signal.burstAt < 2;
      signal.fadeOut = Math.min(1, signal.fadeOut + f.dt / (claimed ? 0.6 : 1.2));
      const k = 1 - signal.fadeOut;
      anomaly.fade(k);
      if (claimed && !still) anomaly.group.scale.multiplyScalar(1 + f.dt * 3);
      anomaly.frame(f.t, still);
      if (signal.fadeOut >= 1) anomaly.fade(0);
    }
    if (f.t - signal.burstAt >= 1.6) burst.show(false);
    else burst.el.style.opacity = String(Math.min(1, 2.5 - (f.t - signal.burstAt) * 1.6));
  }

  function placeAnomaly(R: number) {
    // Somewhere in view, clear of the bodies, off the plane.
    const r = rng(Math.floor(Math.random() * 1e9));
    const fr = view!;
    let best = new THREE.Vector3();
    let bestGap = -1;
    for (let k = 0; k < 24; k++) {
      const ang = r() * Math.PI * 2;
      const d = R * (0.28 + r() * 0.42);
      const cand = W(fr.u + Math.cos(ang) * d, fr.v + Math.sin(ang) * d, 0);
      let gap = Infinity;
      for (const c of colonies) gap = Math.min(gap, cand.distanceTo(c.pos) - c.displayR);
      gap = Math.min(gap, cand.distanceTo(earth.group.position), cand.distanceTo(sun.group.position));
      if (gap > bestGap) {
        bestGap = gap;
        best = cand;
      }
    }
    best.y = R * (0.1 + r() * 0.12);
    anomaly.group.position.copy(best);
  }

  // ------------------------------------------------------------ chips

  function updateChips(data: StarMapData, starOwned: boolean) {
    const firstUnfounded = data.founded.findIndex((x) => !x);
    const cam = host.camera;
    const box = host.renderer.domElement.getBoundingClientRect();
    const order = colonies
      .map((c, i) => ({ c, i }))
      .filter(({ i }) => data.founded[i] || i === firstUnfounded)
      .sort((a, b) => priority(b.i) - priority(a.i));
    function priority(i: number) {
      if (data.working === i) return 1000;
      if (!data.founded[i]) return -1;
      return (data.fleets[i] ?? 0) > 0 ? 100 + i : i;
    }
    const placed: { x0: number; x1: number; y0: number; y1: number }[] = [];
    // The anomaly's button and tag come first: no chip may cover them.
    if (signal.up) {
      anomaly.group.getWorldPosition(tmp);
      tmp.project(cam);
      const ax = ((tmp.x + 1) / 2) * box.width;
      const ay = ((1 - tmp.y) / 2) * box.height;
      const tag = anomalyLabel.el.querySelector<HTMLElement>(".uni-anomaly-tag")?.offsetWidth ?? 160;
      placed.push({ x0: ax - Math.max(44, tag / 2 + 4), x1: ax + Math.max(44, tag / 2 + 4), y0: ay - 44, y1: ay + 72 });
    }
    const shown = new Set<number>();
    for (const { c, i } of order) {
      const fleets = data.fleets[i] ?? 0;
      const founded = data.founded[i];
      const text = founded ? `${PLACE_NAMES[i]}${fleets > 0 ? ` · ${fleets.toLocaleString("en-US")} ${fleets === 1 ? "fleet" : "fleets"}` : ""}` : `${PLACE_NAMES[i]} · next`;
      const key = `${text}|${data.working === i}|${founded}`;
      if (key !== c.labelText) {
        c.labelText = key;
        c.label.el.innerHTML = `<span class="uni-dot" style="background:${GIG_COLORS[i]}"></span>${text}${data.working === i ? `<span class="uni-bar"><span></span></span>` : ""}`;
        c.label.el.dataset.state = data.working === i ? "working" : founded ? "founded" : "next";
      }
      if (data.working === i) {
        const bar = c.label.el.querySelector<HTMLElement>(".uni-bar span");
        if (bar) bar.style.transform = `scaleX(${data.progress})`;
      }
      c.label.follow(c.body.group, c.displayR * 1.25 + 0.4);
      // Where it will be on screen, to keep chips from overlapping.
      c.body.group.getWorldPosition(tmp);
      tmp.y += c.displayR * 1.25;
      tmp.project(cam);
      const x = ((tmp.x + 1) / 2) * box.width;
      const y = ((1 - tmp.y) / 2) * box.height;
      const w = c.label.el.offsetWidth || text.length * 7 + 30;
      const h = c.label.el.offsetHeight || 24;
      // Slide a chip sideways to keep it inside the view.
      const shift = Math.max(6 - (x - w / 2), Math.min(0, box.width - 6 - (x + w / 2)));
      c.label.el.style.marginLeft = `${shift}px`;
      const rect = { x0: x + shift - w / 2 - 3, x1: x + shift + w / 2 + 3, y0: y - h - 2, y1: y + 2 };
      const clash = placed.some((p) => p.x0 < rect.x1 && rect.x0 < p.x1 && p.y0 < rect.y1 && rect.y0 < p.y1);
      if (!clash) {
        placed.push(rect);
        shown.add(i);
      }
    }
    colonies.forEach((c, i) => c.label.show(shown.has(i)));
    // The player's star gets its name tag only where it fits.
    let starShown = false;
    if (starOwned) {
      yourStar.getWorldPosition(tmp);
      tmp.y += 9 * yourStar.scale.x;
      tmp.project(cam);
      const x = ((tmp.x + 1) / 2) * box.width;
      const y = ((1 - tmp.y) / 2) * box.height;
      const w = yourStarLabel.el.offsetWidth || 100;
      const h = yourStarLabel.el.offsetHeight || 24;
      const rect = { x0: x - w / 2 - 3, x1: x + w / 2 + 3, y0: y - h - 2, y1: y + 2 };
      starShown = x - w / 2 > 0 && x + w / 2 < box.width && !placed.some((p) => p.x0 < rect.x1 && rect.x0 < p.x1 && p.y0 < rect.y1 && rect.y0 < p.y1);
      yourStarLabel.follow(yourStar, 9 * yourStar.scale.x);
    }
    yourStarLabel.show(starShown);
  }
}

const PLACE_IDS = ["moon", "mars", "belt", "europa", "titan", "proxima", "trappist"];
const WHITE = new THREE.Color("#ffffff");
const SHIP = new THREE.Color("#ffffff");
/** Where the simulation cube floats: over the inner system, between the Sun and Mars. */
const SIM_AT: P3 = [-18, 46, 0];

function writeLine(line: THREE.Line, curve: THREE.QuadraticBezierCurve3) {
  const attr = line.geometry.attributes.position as THREE.BufferAttribute;
  const p = new THREE.Vector3();
  for (let i = 0; i < ROUTE_POINTS; i++) {
    curve.getPoint(i / (ROUTE_POINTS - 1), p);
    attr.setXYZ(i, p.x, p.y, p.z);
  }
  attr.needsUpdate = true;
}

/** The company logo, painted for the Moon: a gold ring and a dot. */
function logoTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.strokeStyle = "#ffd56a";
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.arc(128, 128, 90, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffd56a";
  ctx.beginPath();
  ctx.arc(128, 128, 34, 0, Math.PI * 2);
  ctx.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** A four-pointed sparkle, as a sprite. */
function spikes(color: string, size: number): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 64, 128, 64);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(0.5, "rgba(255,255,255,1)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 62, 128, 4);
  const g2 = ctx.createLinearGradient(64, 0, 64, 128);
  g2.addColorStop(0, "rgba(255,255,255,0)");
  g2.addColorStop(0.5, "rgba(255,255,255,1)");
  g2.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(62, 0, 4, 128);
  const t = new THREE.CanvasTexture(c);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  s.scale.set(size, size, 1);
  return s;
}
