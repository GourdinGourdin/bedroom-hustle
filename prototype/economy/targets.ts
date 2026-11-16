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
export const AGENT_COST_GROWTH = Number(process.env.GROWTH ?? 1.1);
