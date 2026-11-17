import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { SceneHost } from "./host";
import type { FrameInfo, SceneHostOptions } from "./host";
import { setQualitySetting, useQuality } from "./quality";
import type { QualitySetting } from "./quality";
import "./scene3d.css";

/** Called every frame with the latest data. Return it from `setup`. */
export type SceneUpdate<D> = (data: D, frame: FrameInfo) => void;

export interface Scene3DProps<D> {
  /** The latest data to draw. Read on every frame; changing it does not rebuild the scene. */
  data: D;
  /** Camera, lights and look. Read once, when the scene starts. */
  options: SceneHostOptions;
  /**
   * Builds the scene once (into `host.root`) and returns the per-frame
   * update. Must not change between renders (define it at module level).
   */
  setup: (host: SceneHost) => SceneUpdate<D>;
  reducedMotion: boolean;
  className?: string;
  /** HTML drawn over the scene: controls near the view, counters. */
  children?: ReactNode;
}

/**
 * A stage's 3D view: fills its box, draws `data` with the scene from
 * `setup`, pauses while the tab is hidden and follows the quality setting.
 * A read-only view: it draws what it is given and never changes game state.
 */
export function Scene3D<D>({ data, options, setup, reducedMotion, className, children }: Scene3DProps<D>) {
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(data);
  latest.current = data;
  const motion = useRef(reducedMotion);
  motion.current = reducedMotion;
  const hostRef = useRef<SceneHost | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const host = new SceneHost(el, options);
    host.setReducedMotion(motion.current);
    const update = setup(host);
    host.onFrame((f) => update(latest.current, f));
    hostRef.current = host;
    if (import.meta.env.DEV) (window as unknown as { __scene3d?: SceneHost }).__scene3d = host;
    if (!document.hidden) host.start();
    return () => {
      hostRef.current = null;
      host.dispose();
    };
    // The scene is built once per mount; options and setup are read then.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    hostRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion]);

  return (
    <div className={className ? `scene3d ${className}` : "scene3d"}>
      <div ref={box} className="scene3d-box" />
      {children}
    </div>
  );
}

const QUALITY_CHOICES: { id: QualitySetting; label: string }[] = [
  { id: "auto", label: "Auto" },
  { id: "full", label: "Full" },
  { id: "light", label: "Light" },
];

/** The graphics setting: Auto, Full or Light, for a settings menu. */
export function QualityControl() {
  const { setting, quality } = useQuality();
  return (
    <div className="quality-control">
      <span className="quality-caption" id="quality-caption">
        Graphics
        {setting === "auto" && <span className="quality-now"> · using {quality}</span>}
      </span>
      <div className="quality-seg" role="radiogroup" aria-labelledby="quality-caption">
        {QUALITY_CHOICES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={setting === c.id}
            className="quality-opt"
            onClick={() => setQualitySetting(c.id)}
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}
