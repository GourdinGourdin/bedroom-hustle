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
  /** Price of the first agent for this gig. */
  agentBaseCost: number;
}

export interface SkillBalance {
  id: string;
  name: string;
  /** Price of level 1. Level N costs baseCost * costGrowth^(N-1). */
  baseCost: number;
  costGrowth: number;
  /** Each level multiplies an affected gig's payout by (1 + level * this), per skill. */
  payoutBoostPerLevel: number;
  /** Ids of the gigs this skill raises the payout of. */
  affects: string[];
}

export interface BalanceTable {
  /** Seconds of work one tap adds to the character's current gig. */
  tapSeconds: number;
  /** Each further agent of a gig costs this many times the one before. */
  agentCostGrowth: number;
  /** The most time away that offline earnings pay for. */
  offlineCapSeconds: number;
  gigs: GigBalance[];
  skills: SkillBalance[];
}

export interface GameState {
  money: number;
  /** The gig the character is working by hand, if any. */
  currentGig: { gigId: string; elapsedSeconds: number } | null;
  /** Gigs bought with a one-off unlock. Gigs with no unlock price are always open. */
  unlockedGigIds: string[];
  /** Level of each skill by id. A skill not listed is at level 0. */
  skillLevels: Record<string, number>;
  /**
   * The agents owned, one entry per gig that has any. All agents of a gig
   * work in step on one shared timer.
   */
  agents: AgentTeam[];
}

export interface AgentTeam {
  gigId: string;
  count: number;
  elapsedSeconds: number;
}

export type Action =
  | { type: "startGig"; gigId: string }
  | { type: "tap" }
  | { type: "unlockGig"; gigId: string }
  | { type: "buyAgent"; gigId: string }
  | { type: "levelSkill"; skillId: string };

export interface GigView extends GigBalance {
  /** What one completion pays now, with skill boosts. */
  payout: number;
  /** True when this is the gig the character is working by hand. */
  working: boolean;
  /** How far along the character's work on this gig is, from 0 to 1. */
  progress: number;
  /** True when the gig can be started (free, or already bought). */
  unlocked: boolean;
  /** True when the gig is locked and the player has enough money to unlock it. */
  canUnlock: boolean;
  /** How many agents repeat this gig. */
  agentCount: number;
  /** What the next agent for this gig costs. */
  agentPrice: number;
  /** True when the gig is unlocked and the player can afford its next agent. */
  canBuyAgent: boolean;
  /** How far along this gig's agents are, from 0 to 1. */
  agentProgress: number;
}

export interface SkillView extends Omit<SkillBalance, "affects"> {
  level: number;
  /** What the next level costs. */
  nextPrice: number;
  /** True when the player has enough money for the next level. */
  canLevel: boolean;
  /** Each gig this skill affects, with its payout now and after the next level. */
  affects: { gigId: string; name: string; payout: number; nextPayout: number }[];
}

export interface GameView {
  money: number;
  gigs: GigView[];
  /** Money per second earned by all agents together. */
  agentIncomePerSecond: number;
  skills: SkillView[];
}

export function createGame(): GameState {
  return { money: 0, currentGig: null, unlockedGigIds: [], agents: [], skillLevels: {} };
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
    case "buyAgent": {
      const gig = findGig(balance, action.gigId);
      if (!gig || !isUnlocked(state, gig)) return state;
      const price = agentPrice(balance, state, gig);
      if (state.money < price) return state;
      const team = findTeam(state, gig.id);
      return {
        ...state,
        money: state.money - price,
        agents: team
          ? state.agents.map((t) => (t === team ? { ...t, count: t.count + 1 } : t))
          : [...state.agents, { gigId: gig.id, count: 1, elapsedSeconds: 0 }],
      };
    }
    case "levelSkill": {
      const skill = balance.skills.find((s) => s.id === action.skillId);
      if (!skill) return state;
      const price = skillPrice(state, skill);
      if (state.money < price) return state;
      return {
        ...state,
        money: state.money - price,
        skillLevels: { ...state.skillLevels, [skill.id]: skillLevel(state, skill) + 1 },
      };
    }
    case "tap":
      // Tapping speeds up only the character's own gig, never the agents.
      return workCurrentGig(balance, state, balance.tapSeconds);
  }
}

export function advance(balance: BalanceTable, state: GameState, seconds: number): GameState {
  if (!(seconds > 0)) return state;
  return workAgents(balance, workCurrentGig(balance, state, seconds), seconds);
}

/**
 * Credits the time the player was away (game closed or tab hidden). Only
 * agents work while the player is away, and only up to the offline cap; the
 * character's own gig stays where it was left.
 */
export function advanceAway(balance: BalanceTable, state: GameState, secondsAway: number): GameState {
  const seconds = Math.min(secondsAway, balance.offlineCapSeconds);
  if (!(seconds > 0)) return state;
  return workAgents(balance, state, seconds);
}

/** Adds seconds of work to every agent, paying each agent for each completion. */
function workAgents(balance: BalanceTable, state: GameState, seconds: number): GameState {
  if (state.agents.length === 0) return state;
  let money = state.money;
  const agents = state.agents.map((team) => {
    const gig = findGig(balance, team.gigId);
    if (!gig) return team;
    const total = team.elapsedSeconds + seconds;
    const completions = Math.floor(total / gig.durationSeconds);
    money += completions * team.count * gigPayout(balance, state, gig);
    return { ...team, elapsedSeconds: total - completions * gig.durationSeconds };
  });
  return { ...state, money, agents };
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
    money: state.money + completions * gigPayout(balance, state, gig),
    currentGig: {
      ...state.currentGig,
      elapsedSeconds: total - completions * gig.durationSeconds,
    },
  };
}

export function readGame(balance: BalanceTable, state: GameState): GameView {
  return {
    money: state.money,
    agentIncomePerSecond: balance.gigs.reduce(
      (sum, gig) => sum + agentCount(state, gig.id) * (gigPayout(balance, state, gig) / gig.durationSeconds),
      0,
    ),
    gigs: balance.gigs.map((gig) => {
      const working = state.currentGig?.gigId === gig.id;
      const unlocked = isUnlocked(state, gig);
      const price = agentPrice(balance, state, gig);
      const team = findTeam(state, gig.id);
      return {
        ...gig,
        payout: gigPayout(balance, state, gig),
        working,
        progress: working ? (state.currentGig?.elapsedSeconds ?? 0) / gig.durationSeconds : 0,
        unlocked,
        canUnlock: !unlocked && state.money >= gig.unlockPrice,
        agentCount: team?.count ?? 0,
        agentPrice: price,
        canBuyAgent: unlocked && state.money >= price,
        agentProgress: (team?.elapsedSeconds ?? 0) / gig.durationSeconds,
      };
    }),
    skills: balance.skills.map((skill) => {
      const nextPrice = skillPrice(state, skill);
      const levelledUp: GameState = {
        ...state,
        skillLevels: { ...state.skillLevels, [skill.id]: skillLevel(state, skill) + 1 },
      };
      return {
        id: skill.id,
        name: skill.name,
        baseCost: skill.baseCost,
        costGrowth: skill.costGrowth,
        payoutBoostPerLevel: skill.payoutBoostPerLevel,
        level: skillLevel(state, skill),
        nextPrice,
        canLevel: state.money >= nextPrice,
        affects: balance.gigs
          .filter((gig) => skill.affects.includes(gig.id))
          .map((gig) => ({
            gigId: gig.id,
            name: gig.name,
            payout: gigPayout(balance, state, gig),
            nextPayout: gigPayout(balance, levelledUp, gig),
          })),
      };
    }),
  };
}

/**
 * What one completion of a gig pays, with every skill boost applied. The one
 * place a payout is worked out: the character's gigs and agents' gigs both
 * use it.
 */
export function gigPayout(balance: BalanceTable, state: GameState, gig: GigBalance): number {
  let payout = gig.payout;
  for (const skill of balance.skills) {
    if (skill.affects.includes(gig.id)) {
      payout *= 1 + skillLevel(state, skill) * skill.payoutBoostPerLevel;
    }
  }
  return payout;
}

function skillLevel(state: GameState, skill: SkillBalance): number {
  const level = state.skillLevels[skill.id];
  return typeof level === "number" && Number.isFinite(level) && level > 0 ? level : 0;
}

function skillPrice(state: GameState, skill: SkillBalance): number {
  return skill.baseCost * skill.costGrowth ** skillLevel(state, skill);
}

function findGig(balance: BalanceTable, gigId: string): GigBalance | undefined {
  return balance.gigs.find((gig) => gig.id === gigId);
}

function findTeam(state: GameState, gigId: string): AgentTeam | undefined {
  return state.agents.find((team) => team.gigId === gigId);
}

function agentCount(state: GameState, gigId: string): number {
  return findTeam(state, gigId)?.count ?? 0;
}

/** The next agent of a gig costs more than the last, rounded up to whole money. */
function agentPrice(balance: BalanceTable, state: GameState, gig: GigBalance): number {
  return Math.ceil(gig.agentBaseCost * balance.agentCostGrowth ** agentCount(state, gig.id));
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
