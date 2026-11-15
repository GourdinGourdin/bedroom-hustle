/**
 * The rules of the game. Deterministic: no clocks, timers, randomness or
 * browser APIs. Time enters only through `advance`.
 */

export interface GigBalance {
  id: string;
  name: string;
  durationSeconds: number;
  payout: number;
  /** One-off price to unlock this gig. A gig priced 0 is open from the start. */
  unlockPrice: number;
}

export interface BalanceTable {
  /** Seconds of work one tap adds to the character's current gig. */
  tapSeconds: number;
  gigs: GigBalance[];
}

export interface GameState {
  money: number;
  /** The gig the character is working by hand, if any. */
  currentGig: { gigId: string; elapsedSeconds: number } | null;
  /** Gigs bought with a one-off unlock. Gigs with no unlock price are always open. */
  unlockedGigIds: string[];
}

export type Action =
  | { type: "startGig"; gigId: string }
  | { type: "tap" }
  | { type: "unlockGig"; gigId: string };

export interface GigView extends GigBalance {
  /** True when this is the gig the character is working by hand. */
  working: boolean;
  /** How far along the character's work on this gig is, from 0 to 1. */
  progress: number;
  /** True when the gig can be started (free, or already bought). */
  unlocked: boolean;
  /** True when the gig is locked and the player has enough money to unlock it. */
  canUnlock: boolean;
}

export interface GameView {
  money: number;
  gigs: GigView[];
}

export function createGame(): GameState {
  return { money: 0, currentGig: null, unlockedGigIds: [] };
}

export function applyAction(balance: BalanceTable, state: GameState, action: Action): GameState {
  switch (action.type) {
    case "startGig": {
      // Starting a different gig switches the character to it: the old one
      // stops and its progress is lost. Only one gig runs at a time.
      const gig = findGig(balance, action.gigId);
      if (!gig || !isUnlocked(state, gig)) return state;
      if (state.currentGig?.gigId === action.gigId) return state;
      return { ...state, currentGig: { gigId: action.gigId, elapsedSeconds: 0 } };
    }
    case "unlockGig": {
      const gig = findGig(balance, action.gigId);
      if (!gig || isUnlocked(state, gig) || state.money < gig.unlockPrice) return state;
      return {
        ...state,
        money: state.money - gig.unlockPrice,
        unlockedGigIds: [...state.unlockedGigIds, gig.id],
      };
    }
    case "tap":
      return workCurrentGig(balance, state, balance.tapSeconds);
  }
}

export function advance(balance: BalanceTable, state: GameState, seconds: number): GameState {
  if (!(seconds > 0)) return state;
  return workCurrentGig(balance, state, seconds);
}

/** Adds seconds of work to the character's gig, paying out each completion. */
function workCurrentGig(balance: BalanceTable, state: GameState, seconds: number): GameState {
  if (!state.currentGig) return state;
  const gig = findGig(balance, state.currentGig.gigId);
  if (!gig) return state;
  const total = state.currentGig.elapsedSeconds + seconds;
  const completions = Math.floor(total / gig.durationSeconds);
  return {
    ...state,
    money: state.money + completions * gig.payout,
    currentGig: {
      ...state.currentGig,
      elapsedSeconds: total - completions * gig.durationSeconds,
    },
  };
}

export function readGame(balance: BalanceTable, state: GameState): GameView {
  return {
    money: state.money,
    gigs: balance.gigs.map((gig) => {
      const working = state.currentGig?.gigId === gig.id;
      const unlocked = isUnlocked(state, gig);
      return {
        ...gig,
        working,
        progress: working ? (state.currentGig?.elapsedSeconds ?? 0) / gig.durationSeconds : 0,
        unlocked,
        canUnlock: !unlocked && state.money >= gig.unlockPrice,
      };
    }),
  };
}

function findGig(balance: BalanceTable, gigId: string): GigBalance | undefined {
  return balance.gigs.find((gig) => gig.id === gigId);
}

function isUnlocked(state: GameState, gig: GigBalance): boolean {
  return gig.unlockPrice <= 0 || state.unlockedGigIds.includes(gig.id);
}

/**
 * The save format's version. Bump it only when a change to the game state
 * would make older saves load wrongly; saves from any other version are
 * discarded for a new game. Adding new state does not need a bump: a save
 * that lacks it gets the new-game value.
 */
export const SAVE_VERSION = 1;

/**
 * Example values for state that is `null` in a new game, so a save can be
 * checked against their shape when they are set.
 */
const NULLABLE_SHAPES: Partial<Record<keyof GameState, unknown>> = {
  currentGig: { gigId: "", elapsedSeconds: 0 },
};

/** Turns the whole game state into text for browser storage. */
export function saveGame(state: GameState): string {
  return JSON.stringify({ version: SAVE_VERSION, state });
}

/**
 * Restores a game from saved text. A missing, corrupt or other-version save
 * gives a new game, never a broken one.
 */
export function loadGame(text: string | null): GameState {
  const fresh = createGame();
  if (!text) return fresh;
  let save: unknown;
  try {
    save = JSON.parse(text);
  } catch {
    return fresh;
  }
  if (!isRecord(save) || save.version !== SAVE_VERSION || !isRecord(save.state)) return fresh;

  const loaded: Record<string, unknown> = { ...fresh, ...save.state };
  for (const [key, newValue] of Object.entries(fresh)) {
    const shape = newValue ?? NULLABLE_SHAPES[key as keyof GameState];
    const value = loaded[key];
    if (value === null && newValue === null) continue;
    if (!matchesShape(value, shape)) return fresh;
  }
  return loaded as unknown as GameState;
}

/**
 * True when a saved value has the same kind as the example: same type,
 * finite numbers, and for objects every example key matching in turn.
 */
function matchesShape(value: unknown, example: unknown): boolean {
  if (example === undefined || example === null) return true;
  if (typeof example === "number") return typeof value === "number" && Number.isFinite(value);
  if (Array.isArray(example)) {
    if (!Array.isArray(value)) return false;
    return example.length === 0 || value.every((item) => matchesShape(item, example[0]));
  }
  if (isRecord(example)) {
    if (!isRecord(value)) return false;
    return Object.entries(example).every(([key, inner]) => matchesShape(value[key], inner));
  }
  return typeof value === typeof example;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
