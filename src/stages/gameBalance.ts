import type { GameBalance } from "../rules/rules";
import { balance as screen } from "./screen/balance";
import { balance as room } from "./room/balance";
import { balance as office } from "./office/balance";
import { balance as world } from "./world/balance";

/**
 * The whole game's economy: each stage's balance table, in the order the
 * stages are played. Data only (no views), so a simulated playthrough can
 * import it outside the browser. Tune a stage in its own folder's
 * `balance.ts`, not here.
 */
export const gameBalance: GameBalance = {
  offlineCapSeconds: 2 * 60 * 60,
  stages: [screen, room, office, world],
};
