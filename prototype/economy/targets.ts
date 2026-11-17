// The rule for how long a stage should take a keen first-time player, by its
// depth in the game (0 for the first stage), and the settings of the balance
// builder (build.ts). Each stage is STAGE_LENGTH_RATIO times as long as the
// one before: 15, 24, 38, 61, then 98 minutes for a fifth stage.

export const FIRST_STAGE_MINUTES = 15;
export const STAGE_LENGTH_RATIO = 1.6;

export function targetMinutes(depth: number): number {
  return FIRST_STAGE_MINUTES * STAGE_LENGTH_RATIO ** depth;
}

/** Each further automation of a gig costs this many times the one before. */
export const AGENT_COST_GROWTH = Number(process.env.AGENT_GROWTH ?? 1.15);

/** The ladder's items (gigs after the second, skills, equipment) arrive evenly between these fractions of the stage. */
export const FIRST_ITEM_AT = 0.04;
export const LAST_ITEM_AT = Number(process.env.LAST_AT ?? 0.75);

/** A new gig's first automation adds this share of the income the player has when it arrives. */
export const TIER_GAIN = Number(process.env.TIER_GAIN ?? 0.3);

/** Of a new gig's price (unlock plus first automation), the share that is the unlock. */
export const UNLOCK_SHARE = 0.45;

/** The last purchase before the goal should pay back in about this many seconds: the final save stays short. */
export const GOAL_PAYBACK = 120;

/**
 * A ladder item comes earlier than its even place when the payback the
 * player accepts passes this cap, which rises through the stage from START
 * to END seconds: long stages would otherwise leave him waiting for minutes.
 */
export const PAYBACK_CAP_START = Number(process.env.CAP0 ?? 60);
export const PAYBACK_CAP_END = Number(process.env.CAP1 ?? 240);
