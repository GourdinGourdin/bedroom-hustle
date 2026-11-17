// PROTOTYPE - the balance report. Plays every stage of the game from zero
// through the real rules module and balance tables (src/stages/gameBalance.ts)
// with the keen simulated player of sim.ts, prints each stage's timeline with
// the payback time of every purchase, and checks the targets of ticket
// playtest-1/04. The casino and offline earnings are ignored.
//
//   npx rolldown prototype/economy/play-game.ts --file /tmp/sim.mjs --platform node
//   node /tmp/sim.mjs [--log] [--quick] [--taps=4]
//
// (Node's own type stripping cannot load src/rules/rules.ts, hence the bundle.)
// --log lists every purchase, not only milestones; --quick skips the
// tap-rate comparison at the end.

import { gameBalance } from "../../src/stages/gameBalance.ts";
import { KEEN, check, clock, money, playStage } from "./sim.ts";
import type { Player } from "./sim.ts";
import { STAGE_LENGTH_RATIO, targetMinutes } from "./targets.ts";

const args = process.argv.slice(2);
const showLog = args.includes("--log");
const quick = args.includes("--quick");
const tapsArg = args.find((a) => a.startsWith("--taps="));
const player: Player = { ...KEEN, taps: tapsArg ? Number(tapsArg.split("=")[1]) : KEEN.taps };

const pay = (p: number | null) => (p === null ? "      " : clock(p).padStart(6));

console.log(`\nEVERY STAGE FROM ZERO (keen player: ${player.taps} taps/s, looks every ${player.reaction}s)`);
console.log(`Target length of stage n (from 0): ${targetMinutes(0)} min x ${STAGE_LENGTH_RATIO}^n\n`);
console.log("  time    wait  payback  price      purchase");
let total = 0;
const summary: string[] = [];
gameBalance.stages.forEach((stage, n) => {
  const run = playStage(stage, player);
  const c = check(run);
  const target = targetMinutes(n) * 60;
  console.log(`\n${stage.name.toUpperCase()} (target ${clock(target)})`);
  for (const p of run.purchases) {
    const milestone = p.kind !== "agent" && p.kind !== "skill";
    const firstAgentOfGig = p.kind === "agent" && !run.purchases.some((q) => q !== p && q.t < p.t && q.id === p.id);
    if (showLog || milestone || firstAgentOfGig) {
      console.log(`  ${clock(p.t)}  ${clock(p.wait)}  ${pay(p.payback)}  ${money(p.price).padEnd(9)}  ${p.label}`);
    }
  }
  const off = run.seconds / target - 1;
  console.log(
    `  -> ${run.finished ? clock(run.seconds) : "NOT FINISHED"} (${off >= 0 ? "+" : ""}${Math.round(off * 100)}% of target), ${run.purchases.length} purchases`,
  );
  console.log(`     first automation ${clock(c.firstAgent)}, second gig ${clock(c.secondGig)}`);
  console.log(`     longest wait ${clock(c.longestWait.wait)} (before "${c.longestWait.label}")`);
  if (c.worstJump.earlier && c.worstJump.later) {
    console.log(
      `     worst payback jump ${c.worstJump.ratio.toFixed(2)}x: "${c.worstJump.later.label}" (${money(c.worstJump.later.price)}, ${clock(c.worstJump.later.payback!)}) after "${c.worstJump.earlier.label}" (${money(c.worstJump.earlier.price)}, ${clock(c.worstJump.earlier.payback!)})`,
    );
  } else {
    console.log("     no purchase pays back faster than a cheaper one before it");
  }
  console.log(`     skipped: ${run.skipped.length ? run.skipped.join(", ") : "nothing"}`);
  const long = run.purchases.filter((p) => p.wait > 180);
  console.log(`     waits over 3:00: ${long.length ? long.map((p) => `${clock(p.wait)} before "${p.label}"`).join(", ") : "none"}`);
  const kind = stage.signature?.kind ?? "none";
  console.log(
    kind === "casino" || kind === "none"
      ? `     signature mechanic: ${kind} (not simulated)`
      : `     signature mechanic: ${kind}, ${run.signatureUses} uses, ${money(run.signatureEarned)} of ${money(run.earned)} earned = ${((100 * run.signatureEarned) / run.earned).toFixed(1)}% of the stage's income`,
  );
  total += run.seconds;
  summary.push(`${stage.name} ${clock(run.seconds)}`);
});
console.log(`\n  ${summary.join(" / ")}; whole game ${clock(total)}\n`);

if (!quick) {
  for (const taps of [0, 2, 4, 6]) {
    const times = gameBalance.stages.map((stage) => playStage(stage, { ...player, taps }).seconds);
    const sum = times.reduce((a, b) => a + b, 0);
    console.log(`  ${taps} taps/s: ${times.map(clock).join(" / ")}, whole game ${clock(sum)}`);
  }
  console.log("");
}
