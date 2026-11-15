import type { BalanceTable } from "./rules";

/**
 * Every economy number in the game. Tune the game here, not in the rules.
 * Values come from the tuned economy prototype (ticket 01; prototype/economy/balance.mjs).
 * Names are the final satirical ones approved by the author in ticket 10.
 */
export const balance: BalanceTable = {
  tapSeconds: 0.5,
  agentCostGrowth: 1.15,
  offlineCapSeconds: 2 * 60 * 60,
  gigs: [
    { id: "blog", name: 'Write a "thought leadership" post', unlockPrice: 0, durationSeconds: 2, payout: 1, agentBaseCost: 10 },
    { id: "logo", name: "Generate a logo, bill it as branding", unlockPrice: 60, durationSeconds: 5, payout: 8, agentBaseCost: 80 },
    { id: "chatbot", name: "Give the corner shop a chatbot", unlockPrice: 600, durationSeconds: 10, payout: 50, agentBaseCost: 700 },
    { id: "spreadsheet", name: 'Rename a spreadsheet "AI pipeline"', unlockPrice: 6000, durationSeconds: 20, payout: 350, agentBaseCost: 7000 },
    { id: "wrapper", name: "Ship a wrapper app, call it a platform", unlockPrice: 60000, durationSeconds: 40, payout: 2500, agentBaseCost: 70000 },
  ],
  skills: [
    { id: "prompting", name: "Prompt whispering", baseCost: 25, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["blog", "logo"] },
    { id: "coding", name: "Vibe coding", baseCost: 400, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["chatbot", "spreadsheet", "wrapper"] },
    { id: "sales", name: "Personal brand", baseCost: 150, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["blog", "logo", "chatbot", "spreadsheet", "wrapper"] },
  ],
  equipment: [
    { id: "keyboard", name: "RGB keyboard (it's faster)", price: 150, speedMultiplier: 1.25 },
    { id: "monitor", name: "Second monitor for dashboards", price: 1500, speedMultiplier: 1.5 },
    { id: "laptop", name: 'Laptop with "AI" on the box', price: 12000, speedMultiplier: 2 },
    { id: "gpu", name: "GPU from a retired crypto bro", price: 80000, speedMultiplier: 2.5 },
    { id: "rig", name: "Liquid-cooled rig that heats the room", price: 200000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "chair", name: "Gaming chair (it's ergonomic)", price: 100 },
    { id: "coffee", name: "Espresso machine (business expense)", price: 1500 },
    { id: "standing-desk", name: "Standing desk (used sitting)", price: 20000 },
    { id: "plant", name: "A plant that is still alive", price: 250000 },
    { id: "coworking", name: "Rent a co-working desk", price: 1000000 },
  ],
};
