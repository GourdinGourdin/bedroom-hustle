/**
 * The rules of the game. Deterministic: no clocks, timers, randomness or
 * browser APIs. Time enters only through `advance`.
 */

export interface GigBalance {
  id: string;
  name: string;
  durationSeconds: number;
  payout: number;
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
}

export type Action = { type: "startGig"; gigId: string } | { type: "tap" };

export interface GigView extends GigBalance {
  /** True when this is the gig the character is working by hand. */
  working: boolean;
  /** How far along the character's work on this gig is, from 0 to 1. */
  progress: number;
}

export interface GameView {
  money: number;
  gigs: GigView[];
}

export function createGame(): GameState {
  return { money: 0, currentGig: null };
}

export function applyAction(balance: BalanceTable, state: GameState, action: Action): GameState {
  switch (action.type) {
    case "startGig":
      if (!findGig(balance, action.gigId)) return state;
      if (state.currentGig?.gigId === action.gigId) return state;
      return { ...state, currentGig: { gigId: action.gigId, elapsedSeconds: 0 } };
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
      return {
        ...gig,
        working,
        progress: working ? (state.currentGig?.elapsedSeconds ?? 0) / gig.durationSeconds : 0,
      };
    }),
  };
}

function findGig(balance: BalanceTable, gigId: string): GigBalance | undefined {
  return balance.gigs.find((gig) => gig.id === gigId);
}
