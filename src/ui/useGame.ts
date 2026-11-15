import { useCallback, useEffect, useState } from "react";
import { balance } from "../rules/balance";
import { advance, applyAction, createGame, readGame } from "../rules/rules";
import type { Action, GameView } from "../rules/rules";

/**
 * The longest stretch of time one tick may feed the rules. Browsers stop
 * ticking a hidden tab, so this also keeps the character's gig from jumping
 * ahead when the player comes back.
 */
const MAX_TICK_SECONDS = 0.25;

/** Owns the game state and feeds real time into the rules while the page is visible. */
export function useGame(): { view: GameView; act: (action: Action) => void } {
  const [state, setState] = useState(() => createGame());

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, MAX_TICK_SECONDS);
      last = now;
      setState((current) => advance(balance, current, seconds));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const act = useCallback((action: Action) => {
    setState((current) => applyAction(balance, current, action));
  }, []);

  return { view: readGame(balance, state), act };
}
