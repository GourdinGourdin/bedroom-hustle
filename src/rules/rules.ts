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
