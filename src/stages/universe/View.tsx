import { useMemo, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { Scene3D } from "../../scene3d";
import { formatMoney } from "../../ui/formatMoney";
import type { StageViewProps } from "../types";
import { START_ANGLE, STAR_MAP_OPTIONS, setupStarMap } from "./starmap";
import type { MapNav, StarMapData } from "./starmap";
import "./universe.css";

/** Whole seconds as m:ss, rounded up, for a countdown. */
function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** A press that moves less than this many pixels is a tap, not a drag. */
const DRAG_SLOP = 6;

/**
 * The Universe stage's view: a 3D star map. Tapping the map speeds up the
 * colony worked by hand; dragging sideways turns the map; the anomaly, when
 * one is up, is a button on the map itself.
 */
export function UniverseView({ view, act, reducedMotion, signature, triggerSignature }: StageViewProps) {
  const nav = useRef<MapNav>({ angle: START_ANGLE, spin: 0, dragging: false }).current;
  const press = useRef<{ x: number; last: number; time: number; moved: boolean; id: number } | null>(null);
  const [turned, setTurned] = useState(false);
  const claim = useRef(triggerSignature);
  claim.current = triggerSignature;

  const foundedKey = view.gigs.map((gig) => (gig.unlocked ? 1 : 0)).join("");
  const fleetsKey = view.gigs.map((gig) => gig.agentCount).join(",");
  const durationsKey = view.gigs.map((gig) => Math.round(gig.durationSeconds * 10)).join(",");
  const ownedKey = [...view.equipment, ...view.lifestyle]
    .filter((item) => item.owned)
    .map((item) => item.id)
    .join(",");
  const founded = useMemo(() => foundedKey.split("").map((x) => x === "1"), [foundedKey]);
  const fleets = useMemo(() => fleetsKey.split(",").map(Number), [fleetsKey]);
  const durations = useMemo(() => durationsKey.split(",").map((x) => Number(x) / 10), [durationsKey]);
  const owned = useMemo(() => (ownedKey ? ownedKey.split(",") : []), [ownedKey]);
  const claimFn = useMemo(() => () => claim.current(), []);

  const anomaly = signature?.kind === "anomaly" ? signature.active : null;
  const nextAnomaly = signature?.kind === "anomaly" && !signature.active ? signature.nextInSeconds : null;
  const data: StarMapData = {
    founded,
    fleets,
    durations,
    working: view.gigs.findIndex((gig) => gig.working),
    progress: view.currentGig?.progress ?? 0,
    owned,
    anomaly: anomaly ? { remaining: anomaly.remainingSeconds, duration: anomaly.durationSeconds, payout: formatMoney(anomaly.payout) } : null,
    claim: claimFn,
    nav,
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    press.current = { x: e.clientX, last: e.clientX, time: performance.now(), moved: false, id: e.pointerId };
    nav.spin = 0;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    if (!p.moved && Math.abs(e.clientX - p.x) > DRAG_SLOP) {
      p.moved = true;
      nav.dragging = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // The pointer is already gone (a cancelled touch): the drag still works without capture.
      }
      setTurned(true);
    }
    if (!p.moved) return;
    const width = e.currentTarget.clientWidth || 600;
    const now = performance.now();
    const delta = ((e.clientX - p.last) / width) * Math.PI * 1.2;
    nav.angle += delta;
    const dt = Math.max(1, now - p.time) / 1000;
    nav.spin = Math.max(-3, Math.min(3, nav.spin * 0.5 + (delta / dt) * 0.5));
    p.last = e.clientX;
    p.time = now;
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    nav.dragging = false;
    if (performance.now() - p.time > 80) nav.spin = 0;
    if (!p.moved) act({ type: "tap" });
  };

  return (
    <div
      className="stage-view uni-view"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <Scene3D data={data} options={STAR_MAP_OPTIONS} setup={setupStarMap} reducedMotion={reducedMotion}>
        {nextAnomaly !== null && (
          <p className="uni-scan" aria-live="off">
            <span className="uni-scan-dot" aria-hidden="true" />
            Scanning deep space · next anomaly in {clock(nextAnomaly)}
          </p>
        )}
        {!turned && (
          <p className="uni-hint">
            Drag to turn the map<span className="uni-hint-more"> · tap to speed up the colony you work</span>
          </p>
        )}
      </Scene3D>
    </div>
  );
}
