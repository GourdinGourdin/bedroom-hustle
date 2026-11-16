import { Application, Container, TextureStyle } from "pixi.js";
import { useEffect, useRef } from "react";

// Every texture in the game is pixel art: never smooth it when scaling.
TextureStyle.defaultOptions.scaleMode = "nearest";

/** What a scene's `setup` gets to build with. */
export interface SceneContext {
  app: Application;
  /** Draw into this. It is in art pixels: (0, 0) to (width, height). */
  root: Container;
  width: number;
  height: number;
}

export interface SceneFrame {
  /** Seconds since the scene started. */
  seconds: number;
  /** Seconds since the last frame. */
  deltaSeconds: number;
  /** The art-pixel size of one art pixel on screen, in CSS pixels. */
  scale: number;
}

/** Called every frame with the latest data. Return it from `setup`. */
export type SceneUpdate<D> = (data: D, frame: SceneFrame) => void;

export interface PixelSceneProps<D> {
  /** The scene's size in art pixels. It is scaled up to fit its box. */
  width: number;
  height: number;
  /** The latest data to draw. Read on every frame; changing it does not rebuild the scene. */
  data: D;
  /**
   * Builds the scene once, into `root`, and returns the per-frame update.
   * Must not change between renders (define it at module level).
   */
  setup: (scene: SceneContext) => SceneUpdate<D>;
  /**
   * "contain" shows the whole scene, with the rest of the box in
   * `background`; "cover" fills the box and crops the scene's edges.
   */
  fit?: "contain" | "cover";
  /**
   * Scale by whole steps (the default), so every art pixel is the same size.
   * False scales to fit the box exactly: a wide scene such as a map fills its
   * box far better, at the cost of art pixels differing by one screen pixel.
   */
  wholeSteps?: boolean;
  /** CSS colour behind and around the scene. */
  background?: string;
  className?: string;
}

/**
 * A PixiJS canvas for a stage's pixel art. The scene is authored at a small
 * fixed size in art pixels and scaled up with nearest-neighbour, by whole
 * steps where it fits so every art pixel is the same size. A read-only view:
 * it draws what it is given and never changes game state.
 */
export function PixelScene<D>({ width, height, data, setup, fit = "contain", wholeSteps = true, background, className }: PixelSceneProps<D>) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(data);
  latest.current = data;

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const app = new Application();
    let ready = false;
    let cancelled = false;
    let observer: ResizeObserver | undefined;

    void app
      .init({
        resizeTo: element,
        backgroundAlpha: 0,
        antialias: false,
        roundPixels: true,
        autoDensity: true,
        resolution: window.devicePixelRatio || 1,
      })
      .then(() => {
        ready = true;
        if (cancelled) {
          app.destroy(true, { children: true });
          return;
        }
        element.appendChild(app.canvas);
        // The scene's box can change size without the window doing so.
        observer = new ResizeObserver(() => app.queueResize());
        observer.observe(element);

        const root = new Container();
        app.stage.addChild(root);
        const update = setup({ app, root, width, height });
        let seconds = 0;
        app.ticker.add((ticker) => {
          const deltaSeconds = ticker.deltaMS / 1000;
          seconds += deltaSeconds;
          const fitScale =
            fit === "cover"
              ? Math.max(app.screen.width / width, app.screen.height / height)
              : Math.min(app.screen.width / width, app.screen.height / height);
          // Whole steps keep every art pixel the same size; below 2x that would waste too much room.
          const scale = wholeSteps && fitScale >= 2 ? (fit === "cover" ? Math.ceil(fitScale) : Math.floor(fitScale)) : fitScale;
          root.scale.set(scale);
          root.position.set(
            Math.round((app.screen.width - width * scale) / 2),
            Math.round((app.screen.height - height * scale) / 2),
          );
          update(latest.current, { seconds, deltaSeconds, scale });
        });
      })
      .catch((error: unknown) => {
        // No canvas support: the panels still work without the scene.
        console.error("The scene could not start", error);
      });

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (ready) app.destroy(true, { children: true });
    };
    // The scene is built once per mount; data flows in through `latest`.
  }, []);

  return <div ref={host} className={["pixel-scene", className].filter(Boolean).join(" ")} style={{ background }} />;
}
