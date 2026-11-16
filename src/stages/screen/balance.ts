import type { StageBalance } from "../../rules/rules";

/**
 * The Screen stage's economy: a guy, a laptop and Claude. Placeholder numbers
 * and names from the foundation ticket; the Screen stage ticket rewrites
 * them and the balance ticket tunes them.
 */
export const balance: StageBalance = {
  id: "screen",
  name: "Screen",
  tagline: "A guy, a second-hand laptop and an AI. Microtasks pay the rent. Almost.",
  labels: {
    gigs: "Microtasks",
    gig: "microtask",
    automation: "Prompts",
    automationOne: "saved prompt",
    automationVerb: "Save",
    upgrades: "Upgrades",
    skills: "Courses",
    equipment: "Software",
    lifestyle: "Comforts",
  },
  tapSeconds: 0.5,
  agentCostGrowth: 1.15,
  gigs: [
    { id: "pdf", name: "Summarise a PDF nobody read", unlockPrice: 0, durationSeconds: 2, payout: 1, agentBaseCost: 12 },
    { id: "email", name: "Rewrite an email to sound busy", unlockPrice: 40, durationSeconds: 4, payout: 5, agentBaseCost: 60 },
    { id: "formula", name: "Fix a spreadsheet formula", unlockPrice: 250, durationSeconds: 8, payout: 22, agentBaseCost: 300 },
    { id: "products", name: "Write product descriptions", unlockPrice: 1200, durationSeconds: 15, payout: 90, agentBaseCost: 1500 },
    { id: "landing", name: "Build a landing page", unlockPrice: 5000, durationSeconds: 30, payout: 400, agentBaseCost: 6000 },
  ],
  skills: [
    { id: "prompt-course", name: "Free prompt course", baseCost: 20, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["pdf", "email"] },
    { id: "excel-course", name: "Spreadsheet bootcamp", baseCost: 200, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["formula", "products", "landing"] },
    { id: "hustle-course", name: "Hustle masterclass", baseCost: 100, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["pdf", "email", "formula", "products", "landing"] },
  ],
  equipment: [
    { id: "adblock", name: "An ad blocker", price: 80, speedMultiplier: 1.25 },
    { id: "wifi", name: "Wi-Fi that reaches the bed", price: 600, speedMultiplier: 1.5 },
    { id: "pro-plan", name: "The paid plan", price: 3000, speedMultiplier: 2 },
  ],
  lifestyle: [
    { id: "mug", name: 'A mug that says "CEO"', price: 50 },
    { id: "headphones", name: "Noise-cancelling headphones", price: 400 },
    { id: "ring-light", name: "A ring light for calls", price: 2500 },
    { id: "real-desk", name: "Set up a real desk", price: 12000 },
  ],
};
