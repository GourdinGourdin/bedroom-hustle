import type { BalanceTable } from "./rules";

/**
 * Every economy number in the game. Tune the game here, not in the rules.
 * Values come from the tuned economy prototype (prototype/economy/balance.mjs).
 */
export const balance: BalanceTable = {
  tapSeconds: 0.5,
  agentCostGrowth: 1.15,
  offlineCapSeconds: 2 * 60 * 60,
  gigs: [
    { id: "blog", name: "Write a blog post", unlockPrice: 0, durationSeconds: 2, payout: 1, agentBaseCost: 10 },
    { id: "logo", name: "Generate a logo", unlockPrice: 60, durationSeconds: 5, payout: 8, agentBaseCost: 80 },
    { id: "chatbot", name: "Build a chatbot for a local shop", unlockPrice: 600, durationSeconds: 10, payout: 50, agentBaseCost: 700 },
    { id: "spreadsheet", name: "Automate a client's spreadsheet", unlockPrice: 6000, durationSeconds: 20, payout: 350, agentBaseCost: 7000 },
    { id: "wrapper", name: 'Ship a "wrapper" app', unlockPrice: 60000, durationSeconds: 40, payout: 2500, agentBaseCost: 70000 },
  ],
  skills: [
    { id: "prompting", name: "Prompting", baseCost: 25, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["blog", "logo"] },
    { id: "coding", name: "Coding", baseCost: 400, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["chatbot", "spreadsheet", "wrapper"] },
    { id: "sales", name: "Sales", baseCost: 150, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["blog", "logo", "chatbot", "spreadsheet", "wrapper"] },
  ],
  equipment: [
    { id: "keyboard", name: "Mechanical keyboard", price: 150, speedMultiplier: 1.25 },
    { id: "monitor", name: "Second monitor", price: 1500, speedMultiplier: 1.5 },
    { id: "laptop", name: "Maxed-out laptop", price: 12000, speedMultiplier: 2 },
    { id: "gpu", name: "Used GPU off a crypto miner", price: 80000, speedMultiplier: 2.5 },
    { id: "rig", name: "Liquid-cooled rig", price: 200000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "chair", name: "Ergonomic chair", price: 100 },
    { id: "coffee", name: "Coffee machine", price: 1500 },
    { id: "standing-desk", name: "Standing desk", price: 20000 },
    { id: "plant", name: "A plant that is still alive", price: 250000 },
    { id: "coworking", name: "Rent a co-working desk", price: 1000000 },
  ],
};
