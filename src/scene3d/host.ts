/**
 * SceneHost: everything a stage scene needs that is not its content. The
 * renderer, the fixed isometric camera with its gentle sway, the lighting
 * rig with soft shadows, full and light quality, the frame loop that stops
 * while the tab is hidden, and HTML labels pinned to points in the scene.
 */
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { GTAOPass } from "three/examples/jsm/postprocessing/GTAOPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Builder, W, disposeTree } from "./core";
import type { V3 } from "./core";
import { effectiveQuality, reportSlow, shouldMeasure, subscribeQuality } from "./quality";
import type { Quality } from "./quality";

/** A box in room coordinates (u, v, z): what the camera must keep in view. */
export interface RoomBounds {
  min: V3;
  max: V3;
}

export interface CameraOptions {
  /** What must always be in view. */
  bounds: RoomBounds;
  /** Degrees above level. Default 30 (classic isometric look). */
  elevation?: number;
  /** Degrees round from the u axis towards v. Default 45 (looking from +u +v). */
  azimuth?: number;
  /** Space around the bounds, as a fraction of the view. Default 0.03. */
  padding?: number;
  /** Sway amplitude in degrees; 0 for none. Default 1.2. Always 0 with reduced motion. */
  sway?: number;
}

export interface LightOptions {
  /** Hemisphere light: sky colour, ground colour, strength. */
  sky?: string;
  ground?: string;
  hemi?: number;
  /** The sun-like key light that casts the shadows. */
  keyColor?: string;
  keyIntensity?: number;
  /** Where the key light shines from, in room units (aimed at the bounds' centre). */
  keyFrom?: V3;
  /** A soft second light from the front right, so faces turned from the key are not muddy. */
  fillIntensity?: number;
  fillFrom?: V3;
}

export interface SceneHostOptions {
  camera: CameraOptions;
  lights?: LightOptions;
  /** Colour behind the scene. */
  background?: string;
  /** Overall brightness. Default 1.25. */
  exposure?: number;
  /** Glow around bright, emissive things (full quality only). Default strength 0.3. */
  bloom?: number;
  /** Soft shading in corners and under objects (full quality only). Default true. */
  occlusion?: boolean;
}

/**
 * A close camera shot the base framing can blend into, for arrival moves
 * (the Room's pull-out from the computer screen). Angles in degrees.
 */
export interface CameraShot {
  /** The point the shot centres on, in room units. */
  focus: V3;
  azimuth: number;
  elevation: number;
  /** Magnification over the base framing. */
  zoom: number;
  /** When set, anything nearer the camera than this many room units in front of the focus is cut away at full mix. */
  clip?: number;
}

export interface FrameInfo {
  /** Seconds since the scene started (stops while the tab is hidden). */
  t: number;
  /** Seconds since the last frame, at most 0.1. */
  dt: number;
  reducedMotion: boolean;
  quality: Quality;
}

/** An HTML element pinned to a point in the scene, above the canvas. */
export interface SceneLabel {
  readonly el: HTMLDivElement;
  /** Pins the label to a point in room units. */
  at(u: number, v: number, z: number): void;
  /** Pins the label to an object (its world position plus a lift in room units). */
  follow(obj: THREE.Object3D, lift?: number): void;
  show(visible: boolean): void;
  remove(): void;
}

/**
 * Marks a light to stay on in light quality. By default light quality turns
 * off point and spot lights (lamps, screen glow) and keeps the main rig.
 */
export function keepInLight<T extends THREE.Light>(light: T): T {
  light.userData.keepInLight = true;
  return light;
}

export class SceneHost {
  readonly scene = new THREE.Scene();
  readonly camera: THREE.OrthographicCamera;
  readonly renderer: THREE.WebGLRenderer;
  /** Content goes here; the lights of the rig are outside it. */
  readonly root: Builder;
  readonly overlay: HTMLDivElement;

  private composer: EffectComposer | null = null;
  private ao: GTAOPass | null = null;
  private bloom: UnrealBloomPass | null = null;
  private quality: Quality = effectiveQuality();
  private hemi: THREE.HemisphereLight;
  private key: THREE.DirectionalLight;
  private frameFns: ((f: FrameInfo) => void)[] = [];
  private labels = new Set<{ update: () => void; el: HTMLElement }>();
  private ro: ResizeObserver;
  private raf = 0;
  private running = false;
  private t = 0;
  private last = 0;
  private reducedMotion = false;
  private center = new THREE.Vector3();
  private half = { w: 1, h: 1 };
  private size = { w: 1, h: 1 };
  private samples: number[] = [];
  private shot: CameraShot | null = null;
  private shotMix = 0;
  private unsubscribe: () => void;
  private disposed = false;

  constructor(
    private container: HTMLElement,
    private options: SceneHostOptions,
  ) {
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    r.shadowMap.type = THREE.PCFShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = options.exposure ?? 1.25;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.style.display = "block";
    r.domElement.className = "scene3d-canvas";
    this.renderer = r;
    container.appendChild(r.domElement);

    this.overlay = document.createElement("div");
    this.overlay.className = "scene3d-overlay";
    container.appendChild(this.overlay);

    this.scene.background = new THREE.Color(options.background ?? "#20222a");
    this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000);
    this.root = new Builder();
    this.scene.add(this.root.group);

    const l = options.lights ?? {};
    this.hemi = new THREE.HemisphereLight(l.sky ?? "#cfd8ff", l.ground ?? "#7a5a40", l.hemi ?? 1.25);
    this.scene.add(this.hemi);
    this.scene.add(new THREE.AmbientLight("#ffffff", 0.25));
    const fill = new THREE.DirectionalLight("#dfe6ff", l.fillIntensity ?? 0.7);
    fill.position.copy(W(...(l.fillFrom ?? [80, 20, 30])));
    this.scene.add(fill);
    this.key = new THREE.DirectionalLight(l.keyColor ?? "#fff1dc", l.keyIntensity ?? 2.1);
    this.key.shadow.mapSize.set(2048, 2048);
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.04;
    this.key.shadow.radius = 4;
    this.scene.add(this.key, this.key.target);
    this.frameBounds(options.camera.bounds);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.unsubscribe = subscribeQuality(() => this.setQuality(effectiveQuality()));
    document.addEventListener("visibilitychange", this.onVisibility);
    this.applyQuality();
    this.resize();
  }

  /** Called every frame, before drawing. */
  onFrame(fn: (f: FrameInfo) => void) {
    this.frameFns.push(fn);
  }

  setReducedMotion(on: boolean) {
    this.reducedMotion = on;
  }

  /**
   * Blends the camera from its base framing (mix 0) towards a close shot
   * (mix 1). A scene animates `mix` from its frame update; null restores
   * the base framing.
   */
  setShot(shot: CameraShot | null, mix = 1) {
    this.shot = shot;
    this.shotMix = shot ? Math.min(1, Math.max(0, mix)) : 0;
  }

  /** Changes what the camera keeps in view (for a scene that grows). */
  frameBounds(bounds: RoomBounds) {
    this.options.camera.bounds = bounds;
    const [u0, v0, z0] = bounds.min;
    const [u1, v1, z1] = bounds.max;
    this.center.copy(W((u0 + u1) / 2, (v0 + v1) / 2, (z0 + z1) / 2));
    // Extent of the box seen from the base angle.
    this.pose(0, 0);
    this.camera.updateMatrixWorld();
    const inv = this.camera.matrixWorldInverse;
    let x0 = Infinity;
    let x1 = -Infinity;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const u of [u0, u1]) for (const v of [v0, v1]) for (const z of [z0, z1]) {
      const p = W(u, v, z).applyMatrix4(inv);
      x0 = Math.min(x0, p.x);
      x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y);
      y1 = Math.max(y1, p.y);
    }
    // Re-centre on the projected box, not the 3D centre (they differ in iso).
    const right = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(this.camera.matrixWorld, 1);
    this.center.addScaledVector(right, (x0 + x1) / 2).addScaledVector(up, (y0 + y1) / 2);
    const pad = 1 + 2 * (this.options.camera.padding ?? 0.03);
    this.half = { w: ((x1 - x0) / 2) * pad, h: ((y1 - y0) / 2) * pad };

    // Shadow camera covers the bounds.
    const l = this.options.lights ?? {};
    const keyFrom = l.keyFrom ?? [u0 + (u1 - u0) * 0.3, v1 + (v1 - v0) * 0.5, z1 * 2.2];
    this.key.position.copy(W(...keyFrom));
    this.key.target.position.copy(W((u0 + u1) / 2, (v0 + v1) / 2, 0));
    const reach = Math.max(u1 - u0, v1 - v0, z1 - z0) * 0.85;
    const sc = this.key.shadow.camera;
    sc.left = -reach;
    sc.right = reach;
    sc.top = reach;
    sc.bottom = -reach;
    sc.near = 1;
    sc.far = reach * 6;
    sc.updateProjectionMatrix();
    this.fitFrustum();
  }

  /**
   * Pins an HTML element to the scene: its bottom centre sits on the point.
   * Style it with the kit's `.scene3d-label` chip or your own class.
   */
  label(className = "scene3d-label"): SceneLabel {
    const el = document.createElement("div");
    el.className = className;
    this.overlay.appendChild(el);
    let target: (() => THREE.Vector3) | null = null;
    let visible = true;
    const tmp = new THREE.Vector3();
    const entry = {
      el,
      update: () => {
        if (!target || !visible) {
          el.style.visibility = "hidden";
          return;
        }
        const p = target().project(this.camera);
        el.style.visibility = "visible";
        el.style.transform = `translate(${((p.x + 1) / 2) * this.size.w}px, ${((1 - p.y) / 2) * this.size.h}px) translate(-50%, -100%)`;
      },
    };
    this.labels.add(entry);
    return {
      el,
      at: (u, v, z) => {
        const p = W(u, v, z);
        target = () => tmp.copy(p);
      },
      follow: (obj, lift = 0) => {
        target = () => obj.getWorldPosition(tmp).add(new THREE.Vector3(0, lift, 0));
      },
      show: (on) => {
        visible = on;
        entry.update();
      },
      remove: () => {
        this.labels.delete(entry);
        el.remove();
      },
    };
  }

  /** Applies the current quality to objects added after start (a rebuilt part of the scene). */
  adopt(obj: THREE.Object3D) {
    const full = this.quality === "full";
    obj.traverse((o) => {
      const light = o as THREE.PointLight;
      if (light.isPointLight || (o as THREE.SpotLight).isSpotLight) {
        light.visible = full || !!light.userData.keepInLight;
        if (light.userData.wantsShadow === undefined) light.userData.wantsShadow = light.castShadow;
        light.castShadow = full && !!light.userData.wantsShadow;
      }
    });
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.last = performance.now();
    const loop = (now: number) => {
      if (!this.running) return;
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, Math.max(0, (now - this.last) / 1000));
      this.last = now;
      this.measure(dt);
      this.t += dt;
      this.drawFrame(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.disposed = true;
    this.stop();
    this.ro.disconnect();
    this.unsubscribe();
    document.removeEventListener("visibilitychange", this.onVisibility);
    disposeTree(this.scene);
    this.composer?.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
    this.overlay.remove();
  }

  // ---------------------------------------------------------------- internals

  private onVisibility = () => {
    if (document.hidden) this.stop();
    else this.start();
  };

  private measure(dt: number) {
    if (!shouldMeasure() || document.hidden) return;
    // Skip the first second (shaders compiling, textures decoding), then sample about two seconds.
    if (this.t < 1) return;
    this.samples.push(dt);
    if (this.samples.length < 90) return;
    const sorted = [...this.samples].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)]!;
    this.samples = [];
    if (median > 1 / 32) reportSlow();
  }

  private drawFrame(dt: number) {
    const info: FrameInfo = { t: this.t, dt, reducedMotion: this.reducedMotion, quality: this.quality };
    for (const fn of this.frameFns) fn(info);
    const sway = this.reducedMotion ? 0 : (this.options.camera.sway ?? 1.2);
    this.pose(sway * Math.sin((this.t * Math.PI * 2) / 17), sway * 0.35 * Math.sin((this.t * Math.PI * 2) / 23 + 1), true);
    if (this.composer) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
    for (const l of this.labels) l.update();
  }

  /** Puts the camera at the base angle plus a small offset in degrees, blended into the shot when asked. */
  private pose(dAz: number, dEl: number, withShot = false) {
    const c = this.options.camera;
    const shot = withShot ? this.shot : null;
    const m = shot ? this.shotMix : 0;
    const lerp = (a: number, b: number) => a + (b - a) * m;
    const az = (lerp((c.azimuth ?? 45) + dAz, shot?.azimuth ?? 0) * Math.PI) / 180;
    const el = (lerp((c.elevation ?? 30) + dEl, shot?.elevation ?? 0) * Math.PI) / 180;
    const center = shot ? this.center.clone().lerp(W(...shot.focus), m) : this.center;
    const dir = new THREE.Vector3(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
    this.camera.position.copy(center).addScaledVector(dir, 400);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(center);
    if (!withShot) return;
    // Zoom grows evenly on a log scale; the cut plane only moves in the last part of the blend.
    const zoom = shot ? Math.exp(Math.log(shot.zoom) * m) : 1;
    const cut = shot?.clip !== undefined ? Math.max(0, (m - 0.7) / 0.3) ** 2 : 0;
    const near = 1 + (400 - (shot?.clip ?? 0) - 1) * cut;
    if (this.camera.zoom !== zoom || this.camera.near !== near) {
      this.camera.zoom = zoom;
      this.camera.near = near;
      this.camera.updateProjectionMatrix();
    }
  }

  private fitFrustum() {
    const aspect = this.size.w / this.size.h;
    let hw = this.half.w;
    let hh = this.half.h;
    if (hw / hh < aspect) hw = hh * aspect;
    else hh = hw / aspect;
    this.camera.left = -hw;
    this.camera.right = hw;
    this.camera.top = hh;
    this.camera.bottom = -hh;
    this.camera.near = 1;
    this.camera.far = 1200;
    this.camera.updateProjectionMatrix();
  }

  private resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.size = { w, h };
    this.renderer.setSize(w, h);
    this.composer?.setSize(w, h);
    this.fitFrustum();
    if (this.running) this.drawFrame(0);
  }

  private setQuality(q: Quality) {
    if (q === this.quality) return;
    this.quality = q;
    this.applyQuality();
    this.resize();
  }

  private applyQuality() {
    const full = this.quality === "full";
    const r = this.renderer;
    r.setPixelRatio(full ? Math.min(window.devicePixelRatio, 2) : Math.min(window.devicePixelRatio, 1.25));
    r.shadowMap.enabled = full;
    this.key.castShadow = full;
    this.hemi.intensity = (this.options.lights?.hemi ?? 1.25) * (full ? 1 : 1.18);
    this.adopt(this.scene);
    this.scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) m.needsUpdate = true;
    });
    if (full && !this.composer) {
      const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
      const composer = new EffectComposer(r, rt);
      composer.addPass(new RenderPass(this.scene, this.camera));
      if (this.options.occlusion ?? true) {
        this.ao = new GTAOPass(this.scene, this.camera, 1, 1);
        this.ao.updateGtaoMaterial({ radius: 2.2, distanceExponent: 1.5, thickness: 2, scale: 1.1, samples: 16 });
        this.ao.blendIntensity = 0.85;
        composer.addPass(this.ao);
      }
      this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), this.options.bloom ?? 0.3, 0.4, 0.9);
      composer.addPass(this.bloom);
      composer.addPass(new OutputPass());
      this.composer = composer;
    } else if (!full && this.composer) {
      this.composer.dispose();
      this.ao?.dispose();
      this.bloom?.dispose();
      this.composer = null;
      this.ao = null;
      this.bloom = null;
    }
  }
}

/**
 * A part of the scene rebuilt from scratch when its key changes, such as the
 * furniture when the player buys something. Cheaper to write than diffing,
 * and fast enough for changes that happen on a purchase.
 */
export class Rebuildable {
  private key: string | null = null;
  private current: Builder | null = null;
  private tickers: ((f: FrameInfo) => void)[] = [];
  constructor(
    private host: SceneHost,
    private parent: Builder = host.root,
  ) {}
  /**
   * Rebuilds with `build` if `key` differs from last time. `build` registers
   * its animations with `onFrame`; they are dropped with the old build.
   * Returns true when it rebuilt.
   */
  update(key: string, build: (b: Builder, onFrame: (fn: (f: FrameInfo) => void) => void) => void): boolean {
    if (key === this.key) return false;
    this.key = key;
    if (this.current) {
      this.parent.group.remove(this.current.group);
      disposeTree(this.current.group);
    }
    this.tickers = [];
    const b = new Builder();
    build(b, (fn) => this.tickers.push(fn));
    this.parent.group.add(b.group);
    this.host.adopt(b.group);
    this.current = b;
    return true;
  }
  /** Runs the current build's animations; call it from the scene's frame update. */
  frame(f: FrameInfo) {
    for (const fn of this.tickers) fn(f);
  }
}
