import { useEffect, useMemo, useRef, useState } from "react";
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
/** How much one press of + or − magnifies. */
const BUTTON_STEP = 1.8;

/** Safari's pinch on a trackpad or a phone: not in the DOM typings. */
interface GestureEvent extends UIEvent {
  scale: number;
  clientX: number;
  clientY: number;
}

/**
 * The Universe stage's view: a 3D star map. Tapping the map speeds up the
 * colony worked by hand; dragging sideways turns the map; the wheel, a
 * pinch or the +/− buttons zoom it (the page itself never zooms over the
 * map), and the reset button returns to the automatic framing. The
 * anomaly, when one is up, is a button on the map itself.
 */
export function UniverseView({ view, act, reducedMotion, signature, triggerSignature }: StageViewProps) {
  const [zoomed, setZoomed] = useState(false);
  const nav = useRef<MapNav>({ angle: START_ANGLE, spin: 0, dragging: false, zoom: [], reset: false }).current;
  nav.onZoomed = setZoomed;
  const press = useRef<{ x: number; last: number; time: number; moved: boolean; id: number } | null>(null);
  /** Pointers down on the map; with two, it is a pinch, not a drag or a tap. */
  const pointers = useRef(new Set<number>()).current;
  const box = useRef<HTMLDivElement>(null);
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

  // Wheel, trackpad pinch and touch pinch zoom the map. These listeners are
  // not passive, so they can stop the browser zooming or scrolling the page,
  // but only while the pointer is over the map.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return;
      e.preventDefault();
      // Lines and pages to pixels; a trackpad pinch arrives as a ctrl-wheel with small steps.
      const px = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 400 : 1);
      const factor = Math.min(2, Math.max(0.5, Math.exp(-px * (e.ctrlKey ? 0.012 : 0.0018))));
      const at = { x: e.clientX, y: e.clientY };
      nav.zoom.push({ factor, from: at, to: at });
    };
    let gestureScale = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      gestureScale = 1;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as GestureEvent;
      const at = { x: g.clientX, y: g.clientY };
      nav.zoom.push({ factor: g.scale / gestureScale, from: at, to: at });
      gestureScale = g.scale;
    };
    let pinch: { d: number; x: number; y: number } | null = null;
    const measure = (e: TouchEvent) => {
      const a = e.touches[0]!;
      const b = e.touches[1]!;
      return { d: Math.max(1, Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 };
    };
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length < 2) return;
      // Two fingers on the map: a pinch, not a page zoom or scroll.
      if (e.cancelable) e.preventDefault();
      pinch = measure(e);
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!pinch || e.touches.length < 2) return;
      if (e.cancelable) e.preventDefault();
      const now = measure(e);
      nav.zoom.push({ factor: now.d / pinch.d, from: { x: pinch.x, y: pinch.y }, to: { x: now.x, y: now.y } });
      pinch = now;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) pinch = null;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("gesturestart", onGestureStart);
    el.addEventListener("gesturechange", onGestureChange);
    el.addEventListener("gestureend", onGestureStart);
    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("gesturestart", onGestureStart);
      el.removeEventListener("gesturechange", onGestureChange);
      el.removeEventListener("gestureend", onGestureStart);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [nav]);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.isPrimary) pointers.clear();
    pointers.add(e.pointerId);
    if (pointers.size > 1) {
      // A second finger: this is a pinch. No tap, no turn.
      press.current = null;
      nav.dragging = false;
      nav.spin = 0;
      return;
    }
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
    pointers.delete(e.pointerId);
    const p = press.current;
    if (!p || p.id !== e.pointerId) return;
    press.current = null;
    nav.dragging = false;
    if (performance.now() - p.time > 80) nav.spin = 0;
    if (!p.moved && e.type === "pointerup") act({ type: "tap" });
  };

  /** The zoom buttons are not the map: pressing one is never a tap or a drag. */
  const stop = (e: PointerEvent) => e.stopPropagation();

  return (
    <div
      ref={box}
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
        <div className="uni-zoom" role="group" aria-label="Zoom the star map" onPointerDown={stop} onPointerUp={stop}>
          <button type="button" className="uni-zoom-btn" aria-label="Zoom in" onClick={() => nav.zoom.push({ factor: BUTTON_STEP, smooth: true })}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 3v10M3 8h10" />
            </svg>
          </button>
          <button type="button" className="uni-zoom-btn" aria-label="Zoom out" onClick={() => nav.zoom.push({ factor: 1 / BUTTON_STEP, smooth: true })}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 8h10" />
            </svg>
          </button>
          {zoomed && (
            <button type="button" className="uni-zoom-btn uni-zoom-reset" onClick={() => (nav.reset = true)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 6V3.5H6M12.5 6V3.5H10M3.5 10v2.5H6M12.5 10v2.5H10" />
              </svg>
              Reset view
            </button>
          )}
        </div>
        {!turned && (
          <p className="uni-hint">
            Drag to turn · pinch or scroll to zoom<span className="uni-hint-more"> · tap to speed up the colony you work</span>
          </p>
        )}
      </Scene3D>
    </div>
  );
}
