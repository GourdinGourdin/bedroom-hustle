// PROTOTYPE - throwaway. Plays the bedroom stage from balance.mjs with a
// simulated first-time player and prints when each milestone is reached.
//
//   node prototype/economy/play.mjs              timeline of milestones
//   node prototype/economy/play.mjs --log        every purchase, not only milestones
//   node prototype/economy/play.mjs --taps=0     taps per second (default 2)
//
// Simplifications: money flows continuously (income per second) instead of in
// gig-sized lumps, and the character always works his best-paying gig by hand.
//
// The simulated player:
// - buys the income upgrade that pays for itself soonest, as long as buying
//   it still brings the co-working desk closer (a gig unlock is judged
//   together with its first agent);
// - buys the next lifestyle item as soon as it costs less than
//   IMPULSE_SECONDS of income, like a real player would;
// - needs ACTION_SECONDS for each purchase, so he cannot buy instantly;
// - otherwise saves for the remaining lifestyle items.

import { balance as b } from "./balance.mjs";

const IMPULSE_SECONDS = 30;
const ACTION_SECONDS = 2; // a person needs a moment to read and tap each purchase
const TARGET_MIN = 15 * 60;
const TARGET_MAX = 30 * 60;
const MAX_GAP = 120;

const args = process.argv.slice(2);
const showLog = args.includes("--log");
const tapsArg = args.find((a) => a.startsWith("--taps="));
const tapsPerSecond = tapsArg ? Number(tapsArg.split("=")[1]) : 2;

function newGame() {
  return {
    money: 0,
    unlocked: { [b.gigs[0].id]: true },
    agents: Object.fromEntries(b.gigs.map((g) => [g.id, 0])),
    skills: Object.fromEntries(b.skills.map((s) => [s.id, 0])),
    equipment: 0, // number of ladder items owned
    lifestyle: 0, // number of ladder items owned
  };
}

const speed = (s) => (s.equipment === 0 ? 1 : b.equipment[s.equipment - 1].speedMultiplier);

function payout(s, gig) {
  let p = gig.basePayout;
  for (const skill of b.skills) {
    if (skill.affects.includes(gig.id)) p *= 1 + s.skills[skill.id] * skill.payoutBoostPerLevel;
  }
  return p;
}

function agentIncome(s) {
  let total = 0;
  for (const g of b.gigs) total += (s.agents[g.id] * payout(s, g) * speed(s)) / g.duration;
  return total;
}

function handIncome(s, taps) {
  let best = 0;
  for (const g of b.gigs) {
    if (!s.unlocked[g.id]) continue;
    best = Math.max(best, (payout(s, g) * (speed(s) + taps * b.tapStrength)) / g.duration);
  }
  return best;
}

const income = (s, taps) => agentIncome(s) + handIncome(s, taps);

const agentCost = (s, g) => g.agentBaseCost * b.agentCostGrowth ** s.agents[g.id];
const skillCost = (s, k) => k.baseCost * k.costGrowth ** s.skills[k.id];

// Every income-raising thing the player could buy next.
function upgrades(s) {
  const list = [];
  const nextLocked = b.gigs.find((g) => !s.unlocked[g.id]);
  if (nextLocked) {
    list.push({
      label: `Unlock gig: ${nextLocked.name}`,
      milestone: true,
      cost: nextLocked.unlockPrice,
      apply: (st) => (st.unlocked[nextLocked.id] = true),
      // judged as a bundle with its first agent
      judgeCost: nextLocked.unlockPrice + nextLocked.agentBaseCost,
      judgeApply: (st) => {
        st.unlocked[nextLocked.id] = true;
        st.agents[nextLocked.id] += 1;
      },
    });
  }
  for (const g of b.gigs) {
    if (!s.unlocked[g.id]) continue;
    list.push({
      label: `Agent #${s.agents[g.id] + 1} for ${g.name}`,
      firstAgent: true,
      cost: agentCost(s, g),
      apply: (st) => (st.agents[g.id] += 1),
    });
  }
  for (const k of b.skills) {
    list.push({
      label: `${k.name} level ${s.skills[k.id] + 1}`,
      cost: skillCost(s, k),
      apply: (st) => (st.skills[k.id] += 1),
    });
  }
  const eq = b.equipment[s.equipment];
  if (eq) {
    list.push({
      label: `Equipment: ${eq.name} (speed x${eq.speedMultiplier})`,
      milestone: true,
      cost: eq.price,
      apply: (st) => (st.equipment += 1),
    });
  }
  return list;
}

// Seconds until the co-working desk if the player buys `u` next, then only saves.
function finishTimeAfter(s, u, taps, lifestyleLeft) {
  const rate = income(s, taps);
  const cost = u.judgeCost ?? u.cost;
  const wait = Math.max(0, cost - s.money) / rate;
  const after = structuredClone(s);
  (u.judgeApply ?? u.apply)(after);
  const moneyAfter = s.money + wait * rate - cost;
  return wait + Math.max(0, lifestyleLeft - moneyAfter) / income(after, taps);
}

function play(taps) {
  const s = newGame();
  let t = 0;
  let lastPurchaseAt = 0;
  let firstAgentBought = false;
  const purchases = [];

  const buy = (label, cost, apply, milestone) => {
    const rate = income(s, taps);
    const wait = Math.max(Math.max(0, cost - s.money) / rate, t === 0 ? 0 : ACTION_SECONDS - (t - lastPurchaseAt));
    t += wait;
    s.money += wait * rate - cost;
    apply(s);
    purchases.push({ t, gap: t - lastPurchaseAt, label, cost, milestone, money: s.money, income: income(s, taps), agentIncome: agentIncome(s) });
    lastPurchaseAt = t;
  };

  while (s.lifestyle < b.lifestyle.length) {
    const rate = income(s, taps);
    const nextLife = b.lifestyle[s.lifestyle];
    const lifestyleLeft = b.lifestyle.slice(s.lifestyle).reduce((sum, l) => sum + l.price, 0);
    const buyLife = () => buy(`Lifestyle: ${nextLife.name}`, nextLife.price, (st) => (st.lifestyle += 1), true);

    if (nextLife.price <= rate * IMPULSE_SECONDS) {
      buyLife();
      continue;
    }

    // Among the upgrades that bring the desk closer, take the one that pays
    // for itself soonest (time to afford it + time to earn its price back).
    const saving = Math.max(0, lifestyleLeft - s.money) / rate;
    let best = null;
    let bestScore = Infinity;
    for (const u of upgrades(s)) {
      if (finishTimeAfter(s, u, taps, lifestyleLeft) >= saving) continue;
      const cost = u.judgeCost ?? u.cost;
      const after = structuredClone(s);
      (u.judgeApply ?? u.apply)(after);
      const score = Math.max(0, cost - s.money) / rate + cost / (income(after, taps) - rate);
      if (score < bestScore) {
        best = u;
        bestScore = score;
      }
    }

    if (!best) {
      buyLife();
      continue;
    }
    const isFirstAgent = best.firstAgent && !firstAgentBought;
    if (isFirstAgent) firstAgentBought = true;
    buy(isFirstAgent ? `First agent: ${best.label}` : best.label, best.cost, best.apply, best.milestone || isFirstAgent);
  }

  return { s, t, purchases };
}

// ---------- printing ----------

const clock = (sec) => `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;

function short(n) {
  const units = ["", "K", "M", "B", "T"];
  let i = 0;
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000;
    i += 1;
  }
  return i === 0 ? n.toFixed(n < 10 ? 1 : 0) : n.toFixed(n < 10 ? 2 : n < 100 ? 1 : 0) + units[i];
}

const verdict = (ok) => (ok ? "OK  " : "FAIL");

function summarise(run) {
  const worst = run.purchases.reduce((a, p) => (p.gap > a.gap ? p : a));
  return { total: run.t, worst, count: run.purchases.length };
}

const run = play(tapsPerSecond);
const sum = summarise(run);

console.log(`\nBEDROOM STAGE - simulated first playthrough (${tapsPerSecond} taps per second)\n`);
console.log(showLog ? "Every purchase:" : "Milestones (run with --log for every purchase):");
console.log("  time   waited  bought                                                price    income/s  (agents)");
for (const p of run.purchases) {
  if (!showLog && !p.milestone) continue;
  const mark = p.gap > MAX_GAP ? " <-- long wait" : "";
  console.log(
    `  ${clock(p.t)}  ${clock(p.gap).padStart(6)}  ${p.label.padEnd(52)} ${short(p.cost).padStart(6)}  ${short(p.income).padStart(8)}  ${short(p.agentIncome).padStart(8)}${mark}`,
  );
}

console.log(`\n  ${clock(run.t)}  STAGE COMPLETE\n`);

console.log("End state:");
for (const g of b.gigs) console.log(`  ${g.name.padEnd(34)} agents: ${String(run.s.agents[g.id]).padStart(3)}   payout: ${short(payout(run.s, g))}`);
for (const k of b.skills) console.log(`  ${k.name.padEnd(34)} level:  ${String(run.s.skills[k.id]).padStart(3)}`);
console.log(`  Equipment owned: ${run.s.equipment}/${b.equipment.length}   Purchases made: ${sum.count}`);

console.log("\nChecks:");
console.log(`  ${verdict(sum.total >= TARGET_MIN && sum.total <= TARGET_MAX)} playthrough length ${clock(sum.total)} (target 15:00-30:00)`);
console.log(`  ${verdict(sum.worst.gap <= MAX_GAP)} longest wait between purchases ${clock(sum.worst.gap)}, before "${sum.worst.label}" at ${clock(sum.worst.t)} (target under about 02:00)`);
const growthOk = [b.agentCostGrowth, ...b.skills.map((k) => k.costGrowth)].every((g) => g >= 1.07 && g <= 1.15);
console.log(`  ${verdict(growthOk)} repeat purchases cost 7-15% more each time`);

console.log("\nSame player at other tapping rates:");
for (const taps of [0, 1, 2, 4]) {
  const other = summarise(play(taps));
  console.log(`  ${taps} taps/s: ${clock(other.total)} total, longest wait ${clock(other.worst.gap)}, ${other.count} purchases`);
}
console.log("");
