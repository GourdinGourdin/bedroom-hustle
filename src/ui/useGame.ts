import { useCallback, useEffect, useRef, useState } from "react";
import { gameBalance as balance } from "../stages/gameBalance";
import { advance, advanceAway, applyAction, createGame, loadGame, readGame, saveGame } from "../rules/rules";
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

/**
 * Shorter absences (a quick tab switch, a reload) are still credited, but
 * without a summary popping up.
 */
const MIN_SUMMARY_SECONDS = 30;

/** When the save was written, in epoch milliseconds: the moment the player left. */
const SAVED_AT_KEY = "ai-game.savedAt";

/** What automation earned during the player's last time away. */
export interface AwaySummary {
  /** How long the player was away, uncapped. */
  seconds: number;
  /** True when the time away ran past the offline cap. */
  capped: boolean;
  moneyEarned: number;
}

/**
 * A seed for a new game's chance-based mechanics. The rules stay
 * deterministic; the randomness enters only here, when a game is created.
 */
export function newSeed(): number {
  return Math.floor(Math.random() * 2 ** 31);
}

function readSave(): string | null {
  try {
    return localStorage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
}

function readSavedAt(): number | null {
  try {
    const savedAt = Number(localStorage.getItem(SAVED_AT_KEY));
    return Number.isFinite(savedAt) && savedAt > 0 ? savedAt : null;
  } catch {
    return null;
  }
}

function writeSave(state: GameState): void {
  try {
    localStorage.setItem(SAVE_KEY, saveGame(state));
    localStorage.setItem(SAVED_AT_KEY, String(Date.now()));
  } catch {
    // Storage is full or blocked; keep playing and try again next time.
  }
}

/**
 * Owns the game state, feeds real time into the rules while the page is
 * visible, and saves the game in the browser without any player action.
 * A closed game and a hidden tab both count as away: on return, the time
 * since the last save is credited as offline earnings.
 */
export function useGame(): {
  view: GameView;
  /** The offline cap, for the away summary. */
  offlineCapSeconds: number;
  act: (action: Action) => void;
  reset: () => void;
  away: AwaySummary | null;
  dismissAway: () => void;
} {
  const [state, setState] = useState(() => loadGame(balance, readSave(), newSeed()));
  const latest = useRef(state);
  latest.current = state;
  const [away, setAway] = useState<AwaySummary | null>(null);
  /** When the player left, while they are away; null while they are here. */
  const [savedAtOnOpen] = useState(readSavedAt);
  const leftAt = useRef(savedAtOnOpen);

  useEffect(() => {
    const comeBack = () => {
      if (document.visibilityState !== "visible" || leftAt.current === null) return;
      const seconds = (Date.now() - leftAt.current) / 1000;
      leftAt.current = null;
      const before = latest.current;
      const after = advanceAway(balance, before, seconds);
      latest.current = after;
      setState(after);
      const moneyEarned = readGame(balance, after).money - readGame(balance, before).money;
      if (moneyEarned > 0 && seconds >= MIN_SUMMARY_SECONDS) {
        setAway((shown) => ({
          seconds: (shown?.seconds ?? 0) + seconds,
          capped: (shown?.capped ?? false) || seconds > balance.offlineCapSeconds,
          moneyEarned: (shown?.moneyEarned ?? 0) + moneyEarned,
        }));
      }
    };
    const leave = () => {
      if (document.visibilityState === "hidden") leftAt.current ??= Date.now();
    };
    const onVisibilityChange = () => {
      leave();
      comeBack();
    };
    comeBack();
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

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
    // Saving stamps the time, so a hidden tab must not save again until the
    // player is back: the last save marks the moment they left.
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") save();
    }, SAVE_EVERY_MS);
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
    const fresh = createGame(newSeed());
    latest.current = fresh;
    setAway(null);
    writeSave(fresh);
    setState(fresh);
  }, []);

  const dismissAway = useCallback(() => setAway(null), []);

  return { view: readGame(balance, state), offlineCapSeconds: balance.offlineCapSeconds, act, reset, away, dismissAway };
}
