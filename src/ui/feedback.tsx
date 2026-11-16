import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import type { GameView } from "../rules/rules";
import { formatPayout } from "./formatMoney";

export interface Gain {
  id: number;
  text: string;
  x: number;
  y: number;
}

/** How long a tap or click keeps the next "+$" next to it. */
const POINTER_MEMORY_MS = 2500;
const GAIN_LIFE_MS = 1000;

/**
 * Floating "+$" numbers for gigs the character finishes by hand. Each one
 * rises from where the player last tapped, or from the middle of the stage
 * view when they have not tapped lately.
 */
export function useGainFloats(view: GameView): {
  gains: Gain[];
  recordPointer: (event: ReactPointerEvent) => void;
} {
  const [gains, setGains] = useState<Gain[]>([]);
  const pointer = useRef<{ x: number; y: number; at: number } | null>(null);
  const previous = useRef({ completed: view.stats.handGigsCompleted, payout: view.currentGig?.payout ?? 0, stage: view.stage.index });
  const nextId = useRef(1);

  const completed = view.stats.handGigsCompleted;
  useEffect(() => {
    const before = previous.current;
    previous.current = { completed, payout: view.currentGig?.payout ?? before.payout, stage: view.stage.index };
    const count = completed - before.completed;
    if (count <= 0 || before.stage !== view.stage.index) return;
    const recent = pointer.current && performance.now() - pointer.current.at < POINTER_MEMORY_MS ? pointer.current : null;
    const area = document.querySelector(".stage-area")?.getBoundingClientRect();
    const origin = recent ?? {
      x: area ? area.left + area.width / 2 : window.innerWidth / 2,
      y: area ? area.top + area.height * 0.4 : window.innerHeight / 3,
    };
    const id = nextId.current++;
    const jitter = ((id * 37) % 21) - 10;
    const text = `+${formatPayout(count * before.payout)}`;
    setGains((shown) => [...shown.slice(-6), { id, text, x: origin.x + jitter, y: origin.y - 12 }]);
    setTimeout(() => setGains((shown) => shown.filter((gain) => gain.id !== id)), GAIN_LIFE_MS);
  }, [completed, view.currentGig?.payout, view.stage.index]);

  const recordPointer = useCallback((event: ReactPointerEvent) => {
    pointer.current = { x: event.clientX, y: event.clientY, at: performance.now() };
  }, []);

  return { gains, recordPointer };
}

/** Draws the floating gains over everything. Purely decorative. */
export function GainLayer({ gains, reducedMotion }: { gains: Gain[]; reducedMotion: boolean }) {
  return (
    <div className="gain-layer" aria-hidden="true" data-reduced={reducedMotion}>
      {gains.map((gain) => (
        <span key={gain.id} className="gain" style={{ left: gain.x, top: gain.y }}>
          {gain.text}
        </span>
      ))}
    </div>
  );
}
