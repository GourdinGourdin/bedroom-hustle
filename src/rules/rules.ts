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

export interface EquipmentBalance {
  id: string;
  name: string;
  price: number;
  /**
   * How fast gigs go once this item is owned: the total speed, not stacked on
   * the items before it. A gig takes its duration divided by this.
   */
  speedMultiplier: number;
}

export interface BalanceTable {
  /** Seconds of work one tap adds to the character's current gig. */
  tapSeconds: number;
  /** Each further agent of a gig costs this many times the one before. */
  agentCostGrowth: number;
  gigs: GigBalance[];
  skills: SkillBalance[];
  /** The equipment ladder, in the order it must be bought. */
  equipment: EquipmentBalance[];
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
  /** Ids of the equipment bought. The ladder is bought in order. */
  equipmentIds: string[];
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
  | { type: "levelSkill"; skillId: string }
  | { type: "buyEquipment"; equipmentId: string };

export interface GigView extends GigBalance {
  /** What one completion pays now, with skill boosts. */
  payout: number;
  /** How long one completion takes now, with equipment speed. */
  durationSeconds: number;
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

export interface EquipmentView extends EquipmentBalance {
  owned: boolean;
  /** True for the one item that can be bought now: the first not yet owned. */
  next: boolean;
  /** True when this is the next item and the player has enough money for it. */
  canBuy: boolean;
}

export interface GameView {
  money: number;
  gigs: GigView[];
  /** Money per second earned by all agents together. */
  agentIncomePerSecond: number;
  skills: SkillView[];
  /** The equipment ladder in order, with what is owned and what is next. */
  equipment: EquipmentView[];
  /** How fast gigs go with the equipment owned; 1 with none. */
  speedMultiplier: number;
}

export function createGame(): GameState {
  return { money: 0, currentGig: null, unlockedGigIds: [], agents: [], skillLevels: {}, equipmentIds: [] };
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
    case "buyEquipment": {
      const item = nextEquipment(balance, state);
      if (!item || item.id !== action.equipmentId || state.money < item.price) return state;
      return {
        ...state,
        money: state.money - item.price,
        equipmentIds: [...state.equipmentIds, item.id],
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

/** Adds seconds of work to every agent, paying each agent for each completion. */
function workAgents(balance: BalanceTable, state: GameState, seconds: number): GameState {
  if (state.agents.length === 0) return state;
  let money = state.money;
  const agents = state.agents.map((team) => {
    const gig = findGig(balance, team.gigId);
    if (!gig) return team;
    const duration = gigDuration(balance, state, gig);
    const total = team.elapsedSeconds + seconds;
    const completions = Math.floor(total / duration);
    money += completions * team.count * gigPayout(balance, state, gig);
    return { ...team, elapsedSeconds: total - completions * duration };
  });
  return { ...state, money, agents };
}

/** Adds seconds of work to the character's gig, paying out each completion. */
function workCurrentGig(balance: BalanceTable, state: GameState, seconds: number): GameState {
  if (!state.currentGig) return state;
  const gig = findGig(balance, state.currentGig.gigId);
  if (!gig) return state;
  const duration = gigDuration(balance, state, gig);
  const total = state.currentGig.elapsedSeconds + seconds;
  const completions = Math.floor(total / duration);
  return {
    ...state,
    money: state.money + completions * gigPayout(balance, state, gig),
    currentGig: {
      ...state.currentGig,
      elapsedSeconds: total - completions * duration,
    },
  };
}

export function readGame(balance: BalanceTable, state: GameState): GameView {
  return {
    money: state.money,
    agentIncomePerSecond: balance.gigs.reduce(
      (sum, gig) =>
        sum + agentCount(state, gig.id) * (gigPayout(balance, state, gig) / gigDuration(balance, state, gig)),
      0,
    ),
    gigs: balance.gigs.map((gig) => {
      const working = state.currentGig?.gigId === gig.id;
      const unlocked = isUnlocked(state, gig);
      const price = agentPrice(balance, state, gig);
      const team = findTeam(state, gig.id);
      const duration = gigDuration(balance, state, gig);
      return {
        ...gig,
        payout: gigPayout(balance, state, gig),
        durationSeconds: duration,
        working,
        // A purchase that shortens the gig can leave it past its end until
        // the next moment of work pays it, so progress is capped at 1.
        progress: working ? Math.min((state.currentGig?.elapsedSeconds ?? 0) / duration, 1) : 0,
        unlocked,
        canUnlock: !unlocked && state.money >= gig.unlockPrice,
        agentCount: team?.count ?? 0,
        agentPrice: price,
        canBuyAgent: unlocked && state.money >= price,
        agentProgress: Math.min((team?.elapsedSeconds ?? 0) / duration, 1),
      };
    }),
    equipment: balance.equipment.map((item) => {
      const next = nextEquipment(balance, state)?.id === item.id;
      return {
        ...item,
        owned: state.equipmentIds.includes(item.id),
        next,
        canBuy: next && state.money >= item.price,
      };
    }),
    speedMultiplier: speedMultiplier(balance, state),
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

/**
 * How long one completion of a gig takes, with equipment speed applied. The
 * one place a gig's duration is worked out: the character's gig, agents'
 * earnings and income per second all use it.
 */
export function gigDuration(balance: BalanceTable, state: GameState, gig: GigBalance): number {
  return gig.durationSeconds / speedMultiplier(balance, state);
}

/** The speed of the furthest equipment owned up the ladder; 1 with none. */
function speedMultiplier(balance: BalanceTable, state: GameState): number {
  let speed = 1;
  for (const item of balance.equipment) {
    if (state.equipmentIds.includes(item.id)) speed = item.speedMultiplier;
  }
  return speed;
}

/** The first item on the ladder not yet owned, if any is left. */
function nextEquipment(balance: BalanceTable, state: GameState): EquipmentBalance | undefined {
  return balance.equipment.find((item) => !state.equipmentIds.includes(item.id));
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
