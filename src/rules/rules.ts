/**
 * The rules of the game. Deterministic: no clocks, timers, randomness or
 * browser APIs. Time enters only through `advance`.
 *
 * The game is a list of stages played in order. Every stage runs the same
 * loop (gigs, automation, skills, equipment, lifestyle ladder); only its
 * balance table differs. The engine keeps one set of names for the loop
 * (gig, agent, skill, equipment, lifestyle); each stage's balance carries the
 * labels the player sees (an Office stage's agents are "Employees").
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
  /**
   * Each level multiplies an affected gig's payout by (1 + this): the boosts
   * compound, so level N multiplies it by (1 + this)^N. Compounding keeps a
   * skill worth buying for a whole stage, which lets long stages keep growing.
   */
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

export interface LifestyleBalance {
  id: string;
  name: string;
  price: number;
}

/**
 * The words a stage uses for the parts of the loop. The engine always says
 * gig, agent, skill, equipment and lifestyle; the player reads these.
 */
export interface StageLabels {
  /** Tab title for the gigs, e.g. "Gigs", "Contracts", "Markets". */
  gigs: string;
  /** One gig, lower case: "gig", "contract", "market". */
  gig: string;
  /** Tab title for automation, e.g. "Agents", "Employees", "Offices". */
  automation: string;
  /** One unit of automation, lower case: "agent", "employee", "office". */
  automationOne: string;
  /** Verb for buying one, e.g. "Hire", "Deploy", "Open". */
  automationVerb: string;
  /** Tab title for skills and equipment together, e.g. "Upgrades". */
  upgrades: string;
  /** Section title for skills, e.g. "Skills", "Courses". */
  skills: string;
  /** Section title for equipment, e.g. "Equipment", "Software". */
  equipment: string;
  /** Tab title for the lifestyle ladder, e.g. "Lifestyle", "Funding". */
  lifestyle: string;
}

/** One stage's whole economy: numbers, names and labels. */
export interface StageBalance {
  id: string;
  /** The stage's name as the player sees it: "Screen", "Room". */
  name: string;
  /** A one-line description shown when the stage begins. */
  tagline: string;
  labels: StageLabels;
  /** Seconds of work one tap adds to the character's current gig. */
  tapSeconds: number;
  /** Each further agent of a gig costs this many times the one before. */
  agentCostGrowth: number;
  gigs: GigBalance[];
  skills: SkillBalance[];
  /** The equipment ladder, in the order it must be bought. */
  equipment: EquipmentBalance[];
  /**
   * Lifestyle items, bought one at a time in this order. The last one is the
   * stage goal: buying it moves the player to the next stage, or ends the game
   * on the last stage.
   */
  lifestyle: LifestyleBalance[];
}

/**
 * Milestones: owning this many of one gig's automation speeds that gig up,
 * by hand and automated alike. The same rule in every stage.
 */
export interface MilestoneBalance {
  /** Automation counts that are milestones, smallest first, e.g. 10, 25, 50, 100. */
  counts: number[];
  /** Each milestone reached multiplies the gig's speed by this. */
  speedMultiplier: number;
}

/** The whole game: its stages in the order they are played. */
export interface GameBalance {
  /** The most time away that offline earnings pay for. */
  offlineCapSeconds: number;
  milestones: MilestoneBalance;
  stages: StageBalance[];
}

/** What the player has in the stage they are on. Reset when a stage is finished. */
export interface StageState {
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
  /** How many lifestyle items are owned. They are bought in order, so these are the first ones. */
  lifestyleOwned: number;
}

export interface GameState {
  money: number;
  /** Index of the stage being played in the game balance's list. */
  stageIndex: number;
  stage: StageState;
  /** True once the last stage's goal is bought. Play continues afterwards. */
  gameComplete: boolean;
  /** True from completing the game until the player dismisses the end screen. */
  endScreenPending: boolean;
  /** Seconds of play fed to the game through `advance`. */
  playedSeconds: number;
  /**
   * All money ever earned from gigs and agents. Spending does
   * not lower it; the casino does not count.
   */
  moneyEarned: number;
  /** Gig completions, by the character and by each agent, across all stages. */
  gigsCompleted: number;
  /** Gig completions by the character's own hand, across all stages. */
  handGigsCompleted: number;
  /** What the casino has paid out minus what it has taken. */
  casinoNet: number;
  /** True once the Screen stage's spam pop-up has appeared; it appears once per game. */
  spamPopupSeen: boolean;
  /**
   * Set by the caller when the game is created, for mechanics that need
   * chance: they draw from it, so the same seed and actions always give the
   * same game.
   */
  seed: number;
  /** Runs finished and started again. Survives the reset of a new run. */
  runsCompleted: number;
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
  | { type: "buyEquipment"; equipmentId: string }
  | { type: "buyLifestyle"; itemId: string }
  | { type: "dismissEndScreen" }
  /**
   * After the run is complete: start a new game from nothing, keeping only
   * the run counter, which goes up by one. The caller supplies the new
   * game's seed.
   */
  | { type: "runAgain"; seed: number }
  /**
   * The outcome of a casino game: the signed amount won (positive) or lost
   * (negative). The casino owns the randomness; the rules only apply it.
   */
  | { type: "casinoResult"; amount: number }
  /** The spam pop-up has appeared: it never appears again. */
  | { type: "spamPopupShown" }
  /** The player clicked through the spam pop-up: all the money in hand is gone. */
  | { type: "spamPopupScam" };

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
  /** Money per second this gig's agents earn together. */
  agentIncomePerSecond: number;
  /** This gig's milestones, from its automation count. */
  milestone: MilestoneView;
}

export interface MilestoneView {
  /** How many milestones are reached. */
  reached: number;
  /** The last milestone reached, or 0 with none. */
  previous: number;
  /** The next milestone's automation count, or null once all are reached. */
  next: number | null;
  /** Progress from the last milestone to the next, from 0 to 1; 1 once all are reached. */
  progress: number;
  /** How much faster the reached milestones make the gig; 1 with none. */
  speedMultiplier: number;
  /** How much faster it will be once the next milestone is reached; null once all are reached. */
  nextSpeedMultiplier: number | null;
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

export interface LifestyleView extends LifestyleBalance {
  owned: boolean;
  /** True for the first item not owned yet: the only one that can be bought. */
  next: boolean;
  /** True when this is the next item and the player has enough money for it. */
  canBuy: boolean;
  /** True for the stage goal: the last item of the ladder. */
  goal: boolean;
}

export interface GameStats {
  playedSeconds: number;
  moneyEarned: number;
  gigsCompleted: number;
  /** Gig completions by the character's own hand. */
  handGigsCompleted: number;
  /** Agents owned across every gig of the current stage. */
  agentsOwned: number;
  /** Stages finished so far. */
  stagesCompleted: number;
  /** What the casino has paid out minus what it has taken. */
  casinoNet: number;
}

/** The stage being played, as the player sees it. */
export interface StageInfo {
  id: string;
  name: string;
  tagline: string;
  labels: StageLabels;
  /** Position in the game, from 0. */
  index: number;
  /** How many stages the game has. */
  count: number;
  /** True on the last stage, whose goal ends the game. */
  last: boolean;
}

export interface GameView {
  money: number;
  stage: StageInfo;
  /** The last lifestyle item of the stage, with how close the player is to it. */
  goal: LifestyleView & {
    /** Money in hand over the goal's price, from 0 to 1; 1 once owned. */
    progress: number;
  };
  lifestyle: LifestyleView[];
  /** True once the last stage's goal is bought. */
  gameComplete: boolean;
  /** True when the end screen should be on show: the game is complete and it was not dismissed. */
  showEndScreen: boolean;
  /** True once the spam pop-up has appeared. */
  spamPopupSeen: boolean;
  /** Runs finished and started again: shown once above zero. */
  runsCompleted: number;
  stats: GameStats;
  gigs: GigView[];
  /** The gig the character is working by hand, if any. */
  currentGig: GigView | null;
  /** Money per second earned by this stage's agents together. */
  agentIncomePerSecond: number;
  /** All money earned per second without a hand on it: the stage's automation. */
  incomePerSecond: number;
  skills: SkillView[];
  /** The equipment ladder in order, with what is owned and what is next. */
  equipment: EquipmentView[];
  /** How fast gigs go with the equipment owned; 1 with none. */
  speedMultiplier: number;
}

function createStageState(): StageState {
  return {
    currentGig: null,
    unlockedGigIds: [],
    agents: [],
    skillLevels: {},
    equipmentIds: [],
    lifestyleOwned: 0,
  };
}

/**
 * A new game on the first stage, with nothing owned. The seed is for the
 * mechanics that need chance; the caller picks it (a random one in the
 * browser, a fixed one in tests).
 */
export function createGame(seed = 0): GameState {
  return {
    money: 0,
    stageIndex: 0,
    stage: createStageState(),
    gameComplete: false,
    endScreenPending: false,
    playedSeconds: 0,
    moneyEarned: 0,
    gigsCompleted: 0,
    handGigsCompleted: 0,
    casinoNet: 0,
    spamPopupSeen: false,
    seed,
    runsCompleted: 0,
  };
}

/** The balance of the stage being played. */
export function currentStage(balance: GameBalance, state: GameState): StageBalance {
  const stage = balance.stages[state.stageIndex] ?? balance.stages[0];
  if (!stage) throw new Error("The game balance has no stages");
  return stage;
}

/** Returns the state with its stage state replaced by `update` of it. */
function withStage(state: GameState, update: Partial<StageState>): GameState {
  return { ...state, stage: { ...state.stage, ...update } };
}

export function applyAction(balance: GameBalance, state: GameState, action: Action): GameState {
  const stage = currentStage(balance, state);
  const own = state.stage;
  switch (action.type) {
    case "startGig": {
      // Starting a different gig switches the character to it: the old one
      // stops and its progress is lost. Only one gig runs at a time.
      const gig = findGig(stage, action.gigId);
      if (!gig || !isUnlocked(own, gig)) return state;
      if (own.currentGig?.gigId === action.gigId) return state;
      return withStage(state, { currentGig: { gigId: action.gigId, elapsedSeconds: 0 } });
    }
    case "unlockGig": {
      const gig = findGig(stage, action.gigId);
      if (!gig || isUnlocked(own, gig) || state.money < gig.unlockPrice) return state;
      return withStage(
        { ...state, money: state.money - gig.unlockPrice },
        { unlockedGigIds: [...own.unlockedGigIds, gig.id] },
      );
    }
    case "buyAgent": {
      const gig = findGig(stage, action.gigId);
      if (!gig || !isUnlocked(own, gig)) return state;
      const price = agentPrice(stage, own, gig);
      if (state.money < price) return state;
      const team = findTeam(own, gig.id);
      return withStage(
        { ...state, money: state.money - price },
        {
          agents: team
            ? own.agents.map((t) => (t === team ? { ...t, count: t.count + 1 } : t))
            : [...own.agents, { gigId: gig.id, count: 1, elapsedSeconds: 0 }],
        },
      );
    }
    case "levelSkill": {
      const skill = stage.skills.find((s) => s.id === action.skillId);
      if (!skill) return state;
      const price = skillPrice(own, skill);
      if (state.money < price) return state;
      return withStage(
        { ...state, money: state.money - price },
        { skillLevels: { ...own.skillLevels, [skill.id]: skillLevel(own, skill) + 1 } },
      );
    }
    case "buyEquipment": {
      const item = nextEquipment(stage, own);
      if (!item || item.id !== action.equipmentId || state.money < item.price) return state;
      return withStage(
        { ...state, money: state.money - item.price },
        { equipmentIds: [...own.equipmentIds, item.id] },
      );
    }
    case "buyLifestyle":
      return buyLifestyle(balance, state, action.itemId);
    case "dismissEndScreen":
      return state.endScreenPending ? { ...state, endScreenPending: false } : state;
    case "runAgain":
      if (!state.gameComplete || !Number.isFinite(action.seed)) return state;
      return { ...createGame(action.seed), runsCompleted: state.runsCompleted + 1 };
    case "tap":
      // Tapping speeds up only the character's own gig, never the agents.
      return workCurrentGig(balance.milestones, stage, state, stage.tapSeconds);
    case "casinoResult": {
      if (!Number.isFinite(action.amount)) return state;
      // A loss never takes money below zero; the stat records what really moved.
      const money = Math.max(0, state.money + action.amount);
      return { ...state, money, casinoNet: state.casinoNet + (money - state.money) };
    }
    case "spamPopupShown":
      return state.spamPopupSeen ? state : { ...state, spamPopupSeen: true };
    case "spamPopupScam":
      // Not a casino loss and not spending: the money is simply gone.
      return state.spamPopupSeen && state.money > 0 ? { ...state, money: 0 } : state;
  }
}

/**
 * Buys the next lifestyle item. The last one is the stage goal: on a stage
 * with a next stage it moves the player there with nothing, not even money
 * left over (every stage starts from zero); on the last stage it completes
 * the game.
 */
function buyLifestyle(balance: GameBalance, state: GameState, itemId: string): GameState {
  const stage = currentStage(balance, state);
  const index = stage.lifestyle.findIndex((item) => item.id === itemId);
  const item = stage.lifestyle[index];
  if (!item || index !== state.stage.lifestyleOwned || state.money < item.price) return state;
  const paid = withStage({ ...state, money: state.money - item.price }, { lifestyleOwned: index + 1 });
  if (index < stage.lifestyle.length - 1) return paid;

  const hasNextStage = state.stageIndex < balance.stages.length - 1;
  if (hasNextStage) {
    return {
      ...paid,
      money: 0,
      stageIndex: state.stageIndex + 1,
      stage: createStageState(),
    };
  }
  if (state.gameComplete) return paid;
  return { ...paid, gameComplete: true, endScreenPending: true };
}

export function advance(balance: GameBalance, state: GameState, seconds: number): GameState {
  if (!(seconds > 0)) return state;
  const stage = currentStage(balance, state);
  const worked = workAgents(balance.milestones, stage, workCurrentGig(balance.milestones, stage, state, seconds), seconds);
  return { ...worked, playedSeconds: worked.playedSeconds + seconds };
}

/**
 * Credits the time the player was away (game closed or tab hidden). Only
 * agents work while the player is away, and only up to
 * the offline cap; the character's own gig stays where it was left.
 */
export function advanceAway(balance: GameBalance, state: GameState, secondsAway: number): GameState {
  const seconds = Math.min(secondsAway, balance.offlineCapSeconds);
  if (!(seconds > 0)) return state;
  return workAgents(balance.milestones, currentStage(balance, state), state, seconds);
}

/**
 * Pays for gig completions. The one place gig money is earned, so the
 * money-earned and gigs-completed stats count every source.
 */
function earn(state: GameState, completions: number, payout: number): GameState {
  if (completions <= 0) return state;
  const amount = completions * payout;
  return {
    ...state,
    money: state.money + amount,
    moneyEarned: state.moneyEarned + amount,
    gigsCompleted: state.gigsCompleted + completions,
  };
}

/** Adds seconds of work to every agent, paying each agent for each completion. */
function workAgents(milestones: MilestoneBalance, stage: StageBalance, state: GameState, seconds: number): GameState {
  if (state.stage.agents.length === 0) return state;
  let paid = state;
  const agents = state.stage.agents.map((team) => {
    const gig = findGig(stage, team.gigId);
    if (!gig) return team;
    const duration = gigDuration(milestones, stage, state.stage, gig);
    const total = team.elapsedSeconds + seconds;
    const completions = Math.floor(total / duration);
    paid = earn(paid, completions * team.count, gigPayout(stage, state.stage, gig));
    return { ...team, elapsedSeconds: total - completions * duration };
  });
  return withStage(paid, { agents });
}

/** Adds seconds of work to the character's gig, paying out each completion. */
function workCurrentGig(milestones: MilestoneBalance, stage: StageBalance, state: GameState, seconds: number): GameState {
  const current = state.stage.currentGig;
  if (!current) return state;
  const gig = findGig(stage, current.gigId);
  if (!gig) return state;
  const duration = gigDuration(milestones, stage, state.stage, gig);
  const total = current.elapsedSeconds + seconds;
  const completions = Math.floor(total / duration);
  const paid = earn(state, completions, gigPayout(stage, state.stage, gig));
  return withStage(
    { ...paid, handGigsCompleted: paid.handGigsCompleted + Math.max(0, completions) },
    { currentGig: { ...current, elapsedSeconds: total - completions * duration } },
  );
}

export function readGame(balance: GameBalance, state: GameState): GameView {
  const stage = currentStage(balance, state);
  const own = state.stage;
  const lifestyle = stage.lifestyle.map((item, index): LifestyleView => {
    const next = index === own.lifestyleOwned;
    return {
      ...item,
      owned: index < own.lifestyleOwned,
      next,
      canBuy: next && state.money >= item.price,
      goal: index === stage.lifestyle.length - 1,
    };
  });
  const goalItem = lifestyle[lifestyle.length - 1];
  if (!goalItem) throw new Error(`Stage ${stage.id} has no stage goal`);

  const gigs = stage.gigs.map((gig): GigView => {
    const working = own.currentGig?.gigId === gig.id;
    const unlocked = isUnlocked(own, gig);
    const price = agentPrice(stage, own, gig);
    const team = findTeam(own, gig.id);
    const duration = gigDuration(balance.milestones, stage, own, gig);
    const payout = gigPayout(stage, own, gig);
    return {
      ...gig,
      payout,
      durationSeconds: duration,
      working,
      // A purchase that shortens the gig can leave it past its end until
      // the next moment of work pays it, so progress is capped at 1.
      progress: working ? Math.min((own.currentGig?.elapsedSeconds ?? 0) / duration, 1) : 0,
      unlocked,
      canUnlock: !unlocked && state.money >= gig.unlockPrice,
      agentCount: team?.count ?? 0,
      agentPrice: price,
      canBuyAgent: unlocked && state.money >= price,
      agentProgress: Math.min((team?.elapsedSeconds ?? 0) / duration, 1),
      agentIncomePerSecond: ((team?.count ?? 0) * payout) / duration,
      milestone: milestoneView(balance.milestones, team?.count ?? 0),
    };
  });
  const agentIncomePerSecond = agentIncome(balance.milestones, stage, own);

  return {
    money: state.money,
    stage: {
      id: stage.id,
      name: stage.name,
      tagline: stage.tagline,
      labels: stage.labels,
      index: state.stageIndex,
      count: balance.stages.length,
      last: state.stageIndex === balance.stages.length - 1,
    },
    goal: {
      ...goalItem,
      progress: goalItem.owned ? 1 : Math.min(state.money / goalItem.price, 1),
    },
    lifestyle,
    gameComplete: state.gameComplete,
    showEndScreen: state.endScreenPending,
    spamPopupSeen: state.spamPopupSeen,
    runsCompleted: state.runsCompleted,
    stats: {
      playedSeconds: state.playedSeconds,
      moneyEarned: state.moneyEarned,
      gigsCompleted: state.gigsCompleted,
      handGigsCompleted: state.handGigsCompleted,
      agentsOwned: own.agents.reduce((sum, team) => sum + team.count, 0),
      stagesCompleted: state.stageIndex + (state.gameComplete ? 1 : 0),
      casinoNet: state.casinoNet,
    },
    gigs,
    currentGig: gigs.find((gig) => gig.working) ?? null,
    agentIncomePerSecond,
    incomePerSecond: agentIncomePerSecond,
    equipment: stage.equipment.map((item) => {
      const next = nextEquipment(stage, own)?.id === item.id;
      return {
        ...item,
        owned: own.equipmentIds.includes(item.id),
        next,
        canBuy: next && state.money >= item.price,
      };
    }),
    speedMultiplier: speedMultiplier(stage, own),
    skills: stage.skills.map((skill) => {
      const nextPrice = skillPrice(own, skill);
      const levelledUp: StageState = {
        ...own,
        skillLevels: { ...own.skillLevels, [skill.id]: skillLevel(own, skill) + 1 },
      };
      return {
        id: skill.id,
        name: skill.name,
        baseCost: skill.baseCost,
        costGrowth: skill.costGrowth,
        payoutBoostPerLevel: skill.payoutBoostPerLevel,
        level: skillLevel(own, skill),
        nextPrice,
        canLevel: state.money >= nextPrice,
        affects: stage.gigs
          .filter((gig) => skill.affects.includes(gig.id))
          .map((gig) => ({
            gigId: gig.id,
            name: gig.name,
            payout: gigPayout(stage, own, gig),
            nextPayout: gigPayout(stage, levelledUp, gig),
          })),
      };
    }),
  };
}

/** Money per second earned by all of a stage's agents together. */
function agentIncome(milestones: MilestoneBalance, stage: StageBalance, own: StageState): number {
  return stage.gigs.reduce(
    (sum, gig) =>
      sum + agentCount(own, gig.id) * (gigPayout(stage, own, gig) / gigDuration(milestones, stage, own, gig)),
    0,
  );
}

/**
 * What one completion of a gig pays, with every skill boost applied. The one
 * place a payout is worked out: the character's gigs and agents' gigs both
 * use it.
 */
function gigPayout(stage: StageBalance, own: StageState, gig: GigBalance): number {
  let payout = gig.payout;
  for (const skill of stage.skills) {
    if (skill.affects.includes(gig.id)) {
      payout *= (1 + skill.payoutBoostPerLevel) ** skillLevel(own, skill);
    }
  }
  return payout;
}

/**
 * How long one completion of a gig takes, with equipment speed and the gig's
 * milestones applied. The one place a gig's duration is worked out: the
 * character's gig, agents' earnings and income per second all use it.
 */
function gigDuration(milestones: MilestoneBalance, stage: StageBalance, own: StageState, gig: GigBalance): number {
  return (
    gig.durationSeconds /
    speedMultiplier(stage, own) /
    milestoneView(milestones, agentCount(own, gig.id)).speedMultiplier
  );
}

/** Where a gig stands on the milestone ladder with `count` of its automation owned. */
function milestoneView(milestones: MilestoneBalance, count: number): MilestoneView {
  const reached = milestones.counts.filter((threshold) => count >= threshold).length;
  const previous = milestones.counts[reached - 1] ?? 0;
  const next = milestones.counts[reached] ?? null;
  return {
    reached,
    previous,
    next,
    progress: next === null ? 1 : (count - previous) / (next - previous),
    speedMultiplier: milestones.speedMultiplier ** reached,
    nextSpeedMultiplier: next === null ? null : milestones.speedMultiplier ** (reached + 1),
  };
}

/** The speed of the furthest equipment owned up the ladder; 1 with none. */
function speedMultiplier(stage: StageBalance, own: StageState): number {
  let speed = 1;
  for (const item of stage.equipment) {
    if (own.equipmentIds.includes(item.id)) speed = item.speedMultiplier;
  }
  return speed;
}

/** The first item on the ladder not yet owned, if any is left. */
function nextEquipment(stage: StageBalance, own: StageState): EquipmentBalance | undefined {
  return stage.equipment.find((item) => !own.equipmentIds.includes(item.id));
}

function skillLevel(own: StageState, skill: SkillBalance): number {
  const level = own.skillLevels[skill.id];
  return typeof level === "number" && Number.isFinite(level) && level > 0 ? level : 0;
}

function skillPrice(own: StageState, skill: SkillBalance): number {
  return skill.baseCost * skill.costGrowth ** skillLevel(own, skill);
}

function findGig(stage: StageBalance, gigId: string): GigBalance | undefined {
  return stage.gigs.find((gig) => gig.id === gigId);
}

function findTeam(own: StageState, gigId: string): AgentTeam | undefined {
  return own.agents.find((team) => team.gigId === gigId);
}

function agentCount(own: StageState, gigId: string): number {
  return findTeam(own, gigId)?.count ?? 0;
}

/** The next agent of a gig costs more than the last, rounded up to whole money. */
function agentPrice(stage: StageBalance, own: StageState, gig: GigBalance): number {
  return Math.ceil(gig.agentBaseCost * stage.agentCostGrowth ** agentCount(own, gig.id));
}

function isUnlocked(own: StageState, gig: GigBalance): boolean {
  return gig.unlockPrice <= 0 || own.unlockedGigIds.includes(gig.id);
}

/**
 * The save format's version. Bump it only when a change to the game state
 * would make older saves load wrongly; saves from any other version are
 * discarded for a new game. Adding new state does not need a bump: a save
 * that lacks it gets the new-game value.
 *
 * Version 2: the game became a list of stages (version one was one bedroom).
 * Version 3: stages start from zero; passive income from finished stages is
 * gone and every stage was rebalanced, so a version-2 save starts again.
 * Version 4: six stages instead of four (the Rat Race is now third), so a
 * four-stage save would land on the wrong stage; it starts again.
 */
export const SAVE_VERSION = 4;

/** Marks a part of the save shape that may also be `null`. */
class Nullable {
  constructor(readonly shape: unknown) {}
}

/**
 * The shape a saved game must have: an example of every value, with
 * `Nullable` where a value may be `null`. Values are checked against it on
 * load.
 */
const SAVE_SHAPE: Record<keyof GameState, unknown> = {
  ...createGame(),
  stage: {
    ...createStageState(),
    currentGig: new Nullable({ gigId: "", elapsedSeconds: 0 }),
    agents: [{ gigId: "", count: 0, elapsedSeconds: 0 }],
  },
};

/** Turns the whole game state into text for browser storage. */
export function saveGame(state: GameState): string {
  return JSON.stringify({ version: SAVE_VERSION, state });
}

/**
 * Restores a game from saved text. A missing, corrupt or other-version save,
 * or one on a stage this balance does not have, gives a new game with
 * `seed`, never a broken one.
 */
export function loadGame(balance: GameBalance, text: string | null, seed = 0): GameState {
  const fresh = createGame(seed);
  if (!text) return fresh;
  let save: unknown;
  try {
    save = JSON.parse(text);
  } catch {
    return fresh;
  }
  if (!isRecord(save) || save.version !== SAVE_VERSION || !isRecord(save.state)) return fresh;

  const savedStage = isRecord(save.state.stage) ? save.state.stage : {};
  const loaded = { ...fresh, ...save.state, stage: { ...fresh.stage, ...savedStage } };
  if (!matchesShape(loaded, SAVE_SHAPE)) return fresh;
  const state = loaded as GameState;
  if (!Number.isInteger(state.stageIndex) || state.stageIndex < 0 || state.stageIndex >= balance.stages.length) {
    return fresh;
  }
  return state;
}

/**
 * True when a saved value has the same kind as the example: same type,
 * finite numbers, and for objects every example key matching in turn.
 */
function matchesShape(value: unknown, example: unknown): boolean {
  if (example instanceof Nullable) return value === null || matchesShape(value, example.shape);
  if (example === undefined || example === null) return true;
  if (typeof example === "number") return typeof value === "number" && Number.isFinite(value);
  if (Array.isArray(example)) {
    if (!Array.isArray(value)) return false;
    return example.length === 0 || value.every((item) => matchesShape(item, example[0]));
  }
  if (isRecord(example)) {
    if (!isRecord(value)) return false;
    // An empty example object (skill levels) is a map: every value a number.
    if (Object.keys(example).length === 0) {
      return Object.values(value).every((inner) => typeof inner === "number" && Number.isFinite(inner));
    }
    return Object.entries(example).every(([key, inner]) => matchesShape(value[key], inner));
  }
  return typeof value === typeof example;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
