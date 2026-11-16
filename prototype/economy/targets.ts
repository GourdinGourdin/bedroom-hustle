// The rule for how long a stage should take a keen first-time player, by its
// depth in the game (0 for the first stage). Each stage is STAGE_LENGTH_RATIO
// times as long as the one before: 15, 24, 38, 61, then 98 minutes for a
// fifth stage.

export const FIRST_STAGE_MINUTES = 15;
export const STAGE_LENGTH_RATIO = 1.6;

export function targetMinutes(depth: number): number {
  return FIRST_STAGE_MINUTES * STAGE_LENGTH_RATIO ** depth;
}

/** The last new thing to buy (gig, skill or equipment) comes at this fraction of the stage. */
export const CONTENT_AT = 0.75;

/** No purchase should pay back more than this many times faster than a cheaper one before it. */
export const JUMP_LIMIT = 2;

/** Each further automation of a gig, and each skill level, costs this many times the one before. */
export const AGENT_COST_GROWTH = Number(process.env.GROWTH ?? 1.15);

/**
 * How fast payback times rise through a stage: paybacks grow as
 * income^(PAYBACK_RISE_SECONDS / stage length). Used to set skill cost growth
 * (ladder.ts skillGrowth).
 */
export const PAYBACK_RISE_SECONDS = Number(process.env.RISE ?? 90);

/** The ladder's items (gigs after the second, skills, equipment) arrive evenly between these fractions of the stage. */
export const FIRST_ITEM_AT = 0.04;
export const LAST_ITEM_AT = 0.75;

/** A new gig's first automation adds this share of the income the player has when it arrives. */
export const TIER_GAIN = 0.5;

/** Of a new gig's price (unlock plus first automation), the share that is the unlock. */
export const UNLOCK_SHARE = 0.45;

/** The last purchase before the goal should pay back in about this many seconds: the final save stays short. */
export const GOAL_PAYBACK = 120;
