import type { StageBalance } from "../../rules/rules";

/**
 * The Office stage's economy: the startup. Contracts are the gigs, employees
 * the automation, company capabilities the skills, office infrastructure the
 * equipment, and funding rounds the lifestyle ladder, ending in the IPO.
 * Tuned with the other stages by prototype/economy/play-game.ts (ticket 07).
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
    lifestyle: "Funding",
  },
  tapSeconds: 0.5,
  agentCostGrowth: 1.15,
  gigs: [
    { id: "pilot", name: "Pilot project (stays a pilot forever)", unlockPrice: 0, durationSeconds: 3, payout: 8000, agentBaseCost: 80_000 },
    { id: "seats", name: "Sell seats nobody logs into", unlockPrice: 250_000, durationSeconds: 6, payout: 60_000, agentBaseCost: 300_000 },
    { id: "integration", name: "Custom integration, mostly glue code", unlockPrice: 6_000_000, durationSeconds: 12, payout: 400_000, agentBaseCost: 7_000_000 },
    { id: "enterprise", name: "Enterprise deal, 90-page security review", unlockPrice: 60_000_000, durationSeconds: 24, payout: 3_000_000, agentBaseCost: 70_000_000 },
    { id: "government", name: "Government contract, due in 2031", unlockPrice: 600_000_000, durationSeconds: 48, payout: 20_000_000, agentBaseCost: 700_000_000 },
  ],
  skills: [
    { id: "sales-playbook", name: "Sales playbook (always be closing)", baseCost: 200_000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["pilot", "seats"] },
    { id: "brand", name: "Founder brand on social media", baseCost: 1_200_000, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["pilot", "seats", "integration", "enterprise", "government"] },
    { id: "engineering", name: "Engineering culture (free pizza)", baseCost: 3_000_000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["integration", "enterprise", "government"] },
    { id: "compliance", name: "Compliance binder nobody reads", baseCost: 30_000_000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["enterprise", "government"] },
  ],
  equipment: [
    { id: "wifi", name: "Mesh Wi-Fi in every corner", price: 1_000_000, speedMultiplier: 1.25 },
    { id: "coffee-bar", name: "Coffee bar with oat milk on tap", price: 5_000_000, speedMultiplier: 1.5 },
    { id: "servers", name: "Server rack, mostly blinking lights", price: 20_000_000, speedMultiplier: 2 },
    { id: "meeting-room", name: "Glass meeting room, always booked", price: 100_000_000, speedMultiplier: 2.5 },
    { id: "gpu-cluster", name: "GPU cluster that heats the office", price: 500_000_000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "friends-family", name: "Friends-and-family round (mostly Mum)", price: 800_000 },
    { id: "seed", name: "Seed round: a logo on the wall", price: 8_000_000 },
    { id: "series-a", name: "Series A: a ping-pong table", price: 80_000_000 },
    { id: "series-b", name: "Series B: a neon sign that says DISRUPT", price: 800_000_000 },
    { id: "ipo", name: "IPO", price: 6_000_000_000 },
  ],
};
