// The rule for how long a stage should take a keen first-time player, by its
// depth in the game (0 for the first stage), and the settings of the balance
// builder (build.ts). Each stage is STAGE_LENGTH_RATIO times as long as the
// one before: 15, 24, 38, 61, 98 and 157 minutes.

export const FIRST_STAGE_MINUTES = 15;
export const STAGE_LENGTH_RATIO = 1.6;

export function targetMinutes(depth: number): number {
  return FIRST_STAGE_MINUTES * STAGE_LENGTH_RATIO ** depth;
}

/** The ladder's first item (a gig after the second, a skill or equipment) arrives at this fraction of the stage. */
export const FIRST_ITEM_AT = 0.04;

/** A new gig's first automation adds this share of the income the player has when it arrives. */
export const TIER_GAIN = 0.3;

/** Of a new gig's price (unlock plus first automation), the share that is the unlock. */
export const UNLOCK_SHARE = 0.45;

/** A ladder item is priced at the payback the player accepts, but never more than a cap rising from this many seconds. */
export const PAYBACK_CAP_START = 60;

/** How the builder builds one stage. Tuned by hand in ticket six-stages-3d/10 (four passes). */
export interface StageSettings {
  /** Skill level N+1 costs (1 + boost)^exponent times level N; for the first skill on the ladder. */
  exponent: number;
  /** The same for the last skill on the ladder; skills between get an exponent in proportion. */
  lateExponent: number;
  /** Each further automation of a gig costs this many times the one before. */
  agentCostGrowth: number;
  /** The ladder's last item arrives at this fraction of the stage. */
  lastItemAt: number;
  /** The payback cap at the end of the stage, in seconds. */
  paybackCapEnd: number;
}

const SHORT: StageSettings = { exponent: 5.5, lateExponent: 5.5, agentCostGrowth: 1.22, lastItemAt: 0.75, paybackCapEnd: 240 };

/**
 * Per stage. The long stages place their ladder later and raise the skill
 * exponent along it: with seven gigs, many skills and automations raise the
 * same income late in the stage, which otherwise runs away.
 */
export const STAGE_SETTINGS: Record<string, StageSettings> = {
  screen: SHORT,
  room: SHORT,
  ratrace: SHORT,
  office: SHORT,
  world: { exponent: 4.5, lateExponent: 6, agentCostGrowth: 1.22, lastItemAt: 0.9, paybackCapEnd: 180 },
  universe: { exponent: 2.5, lateExponent: 5.5, agentCostGrowth: 1.22, lastItemAt: 0.95, paybackCapEnd: 180 },
};
