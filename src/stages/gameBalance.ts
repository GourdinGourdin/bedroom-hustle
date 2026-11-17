import type { GameBalance } from "../rules/rules";
import { balance as screen } from "./screen/balance";
import { balance as room } from "./room/balance";
import { balance as ratrace } from "./ratrace/balance";
import { balance as office } from "./office/balance";
import { balance as world } from "./world/balance";
import { balance as universe } from "./universe/balance";

/**
 * The whole game's economy: each stage's balance table, in the order the
 * stages are played. Data only (no views), so a simulated playthrough can
 * import it outside the browser. Tune a stage in its own folder's
 * `balance.ts`, not here.
 */
export const gameBalance: GameBalance = {
  offlineCapSeconds: 2 * 60 * 60,
  /** Owning 10, 25, 50 and 100 of one gig's automation each doubles that gig's speed, in every stage. */
  milestones: { counts: [10, 25, 50, 100], speedMultiplier: 2 },
  stages: [screen, room, ratrace, office, world, universe],
};
