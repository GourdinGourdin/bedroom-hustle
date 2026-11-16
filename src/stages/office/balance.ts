import type { StageBalance } from "../../rules/rules";

/**
 * The Office stage's economy: the startup. Contracts are the gigs, employees
 * the automation, company capabilities the skills, office infrastructure the
 * equipment, and funding rounds the lifestyle ladder, ending in the IPO.
 * Numbers sit at the foundation's placeholder scale; the balance ticket tunes
 * them and finalises the names.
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
    { id: "pilot", name: "Pilot project (stays a pilot forever)", unlockPrice: 0, durationSeconds: 3, payout: 400, agentBaseCost: 4000 },
    { id: "seats", name: "Sell seats nobody logs into", unlockPrice: 30000, durationSeconds: 6, payout: 3000, agentBaseCost: 35000 },
    { id: "integration", name: "Custom integration, mostly glue code", unlockPrice: 300000, durationSeconds: 12, payout: 20000, agentBaseCost: 350000 },
    { id: "enterprise", name: "Enterprise deal, 90-page security review", unlockPrice: 3000000, durationSeconds: 24, payout: 150000, agentBaseCost: 3500000 },
    { id: "government", name: "Government contract, due in 2031", unlockPrice: 30000000, durationSeconds: 48, payout: 1000000, agentBaseCost: 35000000 },
  ],
  skills: [
    { id: "sales-playbook", name: "Sales playbook (always be closing)", baseCost: 10000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["pilot", "seats"] },
    { id: "brand", name: "Founder brand on social media", baseCost: 60000, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["pilot", "seats", "integration", "enterprise", "government"] },
    { id: "engineering", name: "Engineering culture (free pizza)", baseCost: 150000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["integration", "enterprise", "government"] },
    { id: "compliance", name: "Compliance binder nobody reads", baseCost: 1500000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["enterprise", "government"] },
  ],
  equipment: [
    { id: "wifi", name: "Mesh Wi-Fi in every corner", price: 50000, speedMultiplier: 1.25 },
    { id: "coffee-bar", name: "Coffee bar with oat milk on tap", price: 250000, speedMultiplier: 1.5 },
    { id: "servers", name: "Server rack, mostly blinking lights", price: 1000000, speedMultiplier: 2 },
    { id: "meeting-room", name: "Glass meeting room for stand-ups", price: 5000000, speedMultiplier: 2.5 },
    { id: "gpu-cluster", name: "GPU cluster that heats the office", price: 25000000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "friends-family", name: "Friends-and-family round (mostly Mum)", price: 40000 },
    { id: "seed", name: "Seed round: a logo on the wall", price: 400000 },
    { id: "series-a", name: "Series A: a ping-pong table", price: 4000000 },
    { id: "series-b", name: "Series B: a neon sign that says DISRUPT", price: 40000000 },
    { id: "ipo", name: "IPO", price: 300000000 },
  ],
};
