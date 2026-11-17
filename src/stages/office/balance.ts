import type { StageBalance } from "../../rules/rules";

/**
 * The Office stage's economy: the startup. Contracts are the gigs, employees
 * the automation, company capabilities the skills, office infrastructure the
 * equipment, and the company's growth steps the lifestyle ladder, ending in the IPO.
 * ("Funding round" names the stage's signature mechanic, so no step of the
 * ladder is called one.)
 * Prices, payouts and growth rates are built by prototype/economy/build.ts
 * (ticket playtest-1/04): the stage starts from $0 and takes its target
 * length; check them with prototype/economy/play-game.ts.
 */
export const balance: StageBalance = {
  id: "office",
  name: "Office",
  tagline: "An office, a logo and a pitch deck. Time to hire people to do it for you.",
  labels: {
    gigs: "Contracts",
    gig: "contract",
    automation: "Employees",
    automationOne: "employee",
    automationVerb: "Hire",
    upgrades: "Upgrades",
    skills: "Capabilities",
    equipment: "Infrastructure",
    lifestyle: "Road to IPO",
  },
  tapSeconds: 0.5,
  agentCostGrowth: 1.22,
  gigs: [
    { id: "pilot", name: "Pilot project (stays a pilot forever)", unlockPrice: 0, durationSeconds: 3, payout: 8_000, agentBaseCost: 80_000 },
    { id: "seats", name: "Sell seats nobody logs into", unlockPrice: 250_000, durationSeconds: 6, payout: 60_000, agentBaseCost: 300_000 },
    { id: "integration", name: "Custom integration, mostly glue code", unlockPrice: 550_000_000, durationSeconds: 12, payout: 9_200_000, agentBaseCost: 680_000_000 },
    { id: "enterprise", name: "Enterprise deal, 90-page security review", unlockPrice: 16_000_000_000, durationSeconds: 24, payout: 100_000_000, agentBaseCost: 19_000_000_000 },
    { id: "government", name: "Government contract, due in 2031", unlockPrice: 1_700_000_000_000, durationSeconds: 48, payout: 1_100_000_000, agentBaseCost: 2_100_000_000_000 },
  ],
  skills: [
    { id: "sales-playbook", name: "Sales playbook (always be closing)", baseCost: 550_000, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["pilot", "seats"] },
    { id: "brand", name: "Founder brand on social media", baseCost: 1_800_000, costGrowth: 1.1151, payoutBoostPerLevel: 0.02, affects: ["pilot", "seats", "integration", "enterprise", "government"] },
    { id: "engineering", name: "Engineering culture (free pizza)", baseCost: 230_000_000, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["integration", "enterprise", "government"] },
    { id: "compliance", name: "Compliance binder nobody reads", baseCost: 6_400_000_000, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["enterprise", "government"] },
  ],
  equipment: [
    { id: "wifi", name: "Mesh Wi-Fi in every corner", price: 72_000_000, speedMultiplier: 1.25 },
    { id: "coffee-bar", name: "Coffee bar with oat milk on tap", price: 300_000_000, speedMultiplier: 1.5 },
    { id: "servers", name: "Server rack, mostly blinking lights", price: 11_000_000_000, speedMultiplier: 2 },
    { id: "meeting-room", name: "Glass meeting room, always booked", price: 120_000_000_000, speedMultiplier: 2.5 },
    { id: "gpu-cluster", name: "GPU cluster that heats the office", price: 500_000_000_000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "friends-family", name: "Incorporate (Mum is the first shareholder)", price: 330_000_000 },
    { id: "seed", name: "A real logo on the wall", price: 3_600_000_000 },
    { id: "series-a", name: "Ping-pong table (culture!)", price: 76_000_000_000 },
    { id: "series-b", name: "Neon sign that says DISRUPT", price: 3_900_000_000_000 },
    { id: "ipo", name: "IPO", price: 310_000_000_000_000 },
  ],
  /**
   * Funding round: an investor offer every fifteen minutes, worth two
   * minutes of income (tuned in ticket 10).
   */
  signature: {
    kind: "funding",
    intervalSeconds: 900,
    offerSeconds: 30,
    payoutSeconds: 120,
    roundNames: ["Pre-seed", "Seed", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => `Series ${letter}`)],
  },
};
