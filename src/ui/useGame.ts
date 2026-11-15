import { useCallback, useEffect, useRef, useState } from "react";
import { balance } from "../rules/balance";
import { advance, applyAction, createGame, loadGame, readGame, saveGame } from "../rules/rules";
import type { Action, GameState, GameView } from "../rules/rules";

/**
 * The longest stretch of time one tick may feed the rules. Browsers stop
 * ticking a hidden tab, so this also keeps the character's gig from jumping
 * ahead when the player comes back.
 */
const MAX_TICK_SECONDS = 0.25;

/** How often the game saves itself while it is open. */
const SAVE_EVERY_MS = 5000;

/** Where the save lives in browser storage. */
const SAVE_KEY = "ai-game.save";

function readSave(): string | null {
  try {
    return localStorage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
}

function writeSave(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, saveGame(state));
  } catch {
    // Storage is full or blocked; keep playing and try again next time.
  }
}

/**
 * Owns the game state, feeds real time into the rules while the page is
 * visible, and saves the game in the browser without any player action.
 */
export function useGame(): {
  view: GameView;
  act: (action: Action) => void;
  reset: () => void;
} {
  const [state, setState] = useState(() => loadGame(readSave()));
  const latest = useRef(state);
  latest.current = state;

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

  useEffect(() => {
    const save = () => writeSave(latest.current);
    const saveWhenHidden = () => {
      if (document.visibilityState === "hidden") save();
    };
    const timer = setInterval(save, SAVE_EVERY_MS);
    document.addEventListener("visibilitychange", saveWhenHidden);
    window.addEventListener("pagehide", save);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", saveWhenHidden);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, []);

  const act = useCallback((action: Action) => {
    setState((current) => applyAction(balance, current, action));
  }, []);

  const reset = useCallback(() => {
    const fresh = createGame();
    latest.current = fresh;
    writeSave(fresh);
    setState(fresh);
  }, []);

  return { view: readGame(balance, state), act, reset };
}
