import type { GameView } from "../rules/rules";
import type { SoundEffect } from "./sound";

/**
 * The few figures of the game view that sound effects watch. Comparing two of
 * these says what just happened, without the shell having to know which
 * button or stage view caused it.
 */
export interface SoundSnapshot {
  stageIndex: number;
  handGigs: number;
  gigs: number;
  /** Everything bought on this stage, counted together: gigs unlocked, agents, skill levels, equipment, lifestyle. */
  bought: number;
  milestones: number;
  casinoNet: number;
  /** The pending review's grade, as a rank from 0 (lowest) to 1 (highest); null when none is pending. */
  review: number | null;
  /** True when the game was just created or reset (for telling a reset from progress). */
  fresh: boolean;
}

export function soundSnapshot(view: GameView): SoundSnapshot {
  const unlocked = view.gigs.filter((gig) => gig.unlocked && gig.unlockPrice > 0).length;
  const skillLevels = view.skills.reduce((sum, skill) => sum + skill.level, 0);
  const equipment = view.equipment.filter((item) => item.owned).length;
  const lifestyle = view.lifestyle.filter((item) => item.owned).length;
  const signature = view.signature;
  let review: number | null = null;
  if (signature?.kind === "review" && signature.pending) {
    const rank = signature.grades.findIndex((grade) => grade.name === signature.pending?.grade);
    review = signature.grades.length > 1 ? Math.max(0, rank) / (signature.grades.length - 1) : 1;
  }
  return {
    stageIndex: view.stage.index,
    handGigs: view.stats.handGigsCompleted,
    gigs: view.stats.gigsCompleted,
    bought: unlocked + view.stats.agentsOwned + skillLevels + equipment + lifestyle,
    milestones: view.gigs.reduce((sum, gig) => sum + gig.milestone.reached, 0),
    casinoNet: view.stats.casinoNet,
    review,
    fresh: view.stats.gigsCompleted === 0 && view.stats.playedSeconds < 1,
  };
}

/** A gig paid: by the player's own hand, or only by automation. */
export type SoundEvent = SoundEffect | "agentGigPaid";

/**
 * What happened between two snapshots, most important first. A new stage
 * wipes the stage's purchases, so it hides the purchase and milestone
 * counts going down; going back to the first stage (a reset or a new run)
 * plays nothing.
 */
export function soundEvents(before: SoundSnapshot, after: SoundSnapshot): SoundEvent[] {
  const events: SoundEvent[] = [];
  if (after.stageIndex !== before.stageIndex) {
    if (after.stageIndex > before.stageIndex) events.push("stageChange");
    return events;
  }
  if (after.fresh && !before.fresh) return events;

  if (after.review !== null && before.review === null) {
    events.push(after.review >= 1 ? "reviewGood" : after.review > 0 ? "reviewOkay" : "reviewBad");
  }
  if (after.casinoNet > before.casinoNet) events.push("casinoWin");
  if (after.casinoNet < before.casinoNet) events.push("casinoLoss");
  if (after.milestones > before.milestones) events.push("milestone");
  else if (after.bought > before.bought) events.push("purchase");
  if (after.handGigs > before.handGigs) events.push("gigPaid");
  else if (after.gigs > before.gigs) events.push("agentGigPaid");
  return events;
}

/**
 * Lets an effect through at most `limit` times per `windowMs`, and never
 * closer together than `minGapMs`. Times are in milliseconds.
 */
export class RateLimiter {
  private times: number[] = [];

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly minGapMs = 0,
  ) {}

  allow(now: number): boolean {
    this.times = this.times.filter((time) => now - time < this.windowMs);
    const last = this.times[this.times.length - 1];
    if (this.times.length >= this.limit || (last !== undefined && now - last < this.minGapMs)) return false;
    this.times.push(now);
    return true;
  }
}
