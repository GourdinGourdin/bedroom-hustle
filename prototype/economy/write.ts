// PROTOTYPE - writes tuned numbers back into a stage's balance.ts.
import type { StageBalance } from "../../src/rules/rules.ts";

/** Writes a number the way the balance files do: 1_500_000, 1.1, 25. */
function literal(x: number): string {
  if (x >= 1e21) {
    // Past 1e21 JavaScript writes exponents anyway: write them tidily, 4.3e22.
    const e = Math.floor(Math.log10(x));
    return `${+(x / 10 ** e).toPrecision(3)}e${e}`;
  }
  if (!Number.isInteger(x)) return String(+x.toPrecision(6));
  return String(x).replace(/\B(?=(\d{3})+(?!\d))/g, "_");
}

/** Rewrites the prices, payouts and growth rates of a stage's balance.ts in place, keeping everything else. */
export function writeBalance(path: string, stage: StageBalance): void {
  const fs = process.getBuiltinModule("node:fs");
  let text = fs.readFileSync(path, "utf8");
  const setIn = (id: string, key: string, value: number) => {
    const at = text.indexOf(`id: "${id}"`);
    if (at < 0) throw new Error(`${path}: no item ${id}`);
    const end = text.indexOf("}", at);
    const block = text.slice(at, end);
    const re = new RegExp(`${key}: [0-9_.]+(e\\+?[0-9]+)?`);
    if (!re.test(block)) throw new Error(`${path}: ${id} has no ${key}`);
    text = text.slice(0, at) + block.replace(re, `${key}: ${literal(value)}`) + text.slice(end);
  };
  text = text.replace(/agentCostGrowth: [0-9_.]+/, `agentCostGrowth: ${literal(stage.agentCostGrowth)}`);
  for (const g of stage.gigs) {
    setIn(g.id, "unlockPrice", g.unlockPrice);
    setIn(g.id, "payout", g.payout);
    setIn(g.id, "agentBaseCost", g.agentBaseCost);
  }
  for (const k of stage.skills) {
    setIn(k.id, "baseCost", k.baseCost);
    setIn(k.id, "costGrowth", k.costGrowth);
  }
  for (const e of stage.equipment) setIn(e.id, "price", e.price);
  for (const l of stage.lifestyle) setIn(l.id, "price", l.price);
  fs.writeFileSync(path, text);
}
