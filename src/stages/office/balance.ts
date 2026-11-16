import type { StageBalance } from "../../rules/rules";

/**
 * The Office stage's economy: the startup. Placeholder numbers and names from
 * the foundation ticket; the Office stage ticket rewrites them and the
 * balance ticket tunes them.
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
    { id: "pilot", name: "Pilot project", unlockPrice: 0, durationSeconds: 3, payout: 400, agentBaseCost: 4000 },
    { id: "subscription", name: "Monthly subscription", unlockPrice: 30000, durationSeconds: 6, payout: 3000, agentBaseCost: 35000 },
    { id: "integration", name: "Custom integration", unlockPrice: 300000, durationSeconds: 12, payout: 20000, agentBaseCost: 350000 },
    { id: "enterprise", name: "Enterprise deal", unlockPrice: 3000000, durationSeconds: 24, payout: 150000, agentBaseCost: 3500000 },
    { id: "government", name: "Government contract", unlockPrice: 30000000, durationSeconds: 48, payout: 1000000, agentBaseCost: 35000000 },
  ],
  skills: [
    { id: "sales-playbook", name: "Sales playbook", baseCost: 10000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["pilot", "subscription"] },
    { id: "engineering", name: "Engineering culture", baseCost: 150000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["integration", "enterprise", "government"] },
    { id: "brand", name: "Brand", baseCost: 60000, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["pilot", "subscription", "integration", "enterprise", "government"] },
  ],
  equipment: [
    { id: "fibre", name: "Fibre line", price: 50000, speedMultiplier: 1.25 },
    { id: "servers", name: "Server room", price: 500000, speedMultiplier: 1.5 },
    { id: "cloud", name: "Cloud credits", price: 5000000, speedMultiplier: 2 },
  ],
  lifestyle: [
    { id: "seed", name: "Seed round", price: 40000 },
    { id: "series-a", name: "Series A", price: 1000000 },
    { id: "series-b", name: "Series B", price: 20000000 },
    { id: "ipo", name: "IPO", price: 300000000 },
  ],
};
