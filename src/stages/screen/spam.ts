import type { GameView } from "../../rules/rules";

/** The spam pop-up waits this long into the game, so it never greets a new player. */
export const SPAM_AFTER_SECONDS = 4 * 60;
/** ...and until the player holds this much: money worth losing. */
export const SPAM_MIN_MONEY = 200;

/**
 * True when the spam pop-up should appear now: once per game, some minutes
 * in, once the player holds money worth losing. Read from saved game state,
 * so a reload neither brings it back nor skips it.
 */
export function spamPopupDue(view: Pick<GameView, "spamPopupSeen" | "money" | "stats">): boolean {
  return !view.spamPopupSeen && view.stats.playedSeconds >= SPAM_AFTER_SECONDS && view.money >= SPAM_MIN_MONEY;
}
