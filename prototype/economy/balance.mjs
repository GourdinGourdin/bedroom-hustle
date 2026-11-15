// PROTOTYPE - the balance table for the bedroom stage.
// This table is the only thing carried forward from the economy prototype
// (ticket 01). Every economy number lives here; play.mjs holds none.
//
// How the numbers are read:
// - A gig takes `duration` seconds at speed 1 and pays `basePayout` money.
// - The Nth agent of a gig costs agentBaseCost * agentCostGrowth^(N-1).
//   Each agent completes its gig over and over at the current speed.
// - Level N of a skill costs baseCost * costGrowth^(N-1). A gig's payout is
//   basePayout * (1 + level * payoutBoostPerLevel) for each skill affecting it.
// - Equipment is bought in order. `speedMultiplier` is the total speed once
//   that item is owned (not stacked on the previous one).
// - Lifestyle is bought in order. The last item completes the stage.
// - Each tap does `tapStrength` seconds of work on the character's own gig.

export const balance = {
  gigs: [
    { id: "blog", name: "Write a blog post", unlockPrice: 0, duration: 2, basePayout: 1, agentBaseCost: 10 },
    { id: "logo", name: "Generate a logo", unlockPrice: 60, duration: 5, basePayout: 8, agentBaseCost: 80 },
    { id: "chatbot", name: "Build a chatbot for a local shop", unlockPrice: 600, duration: 10, basePayout: 50, agentBaseCost: 700 },
    { id: "spreadsheet", name: "Automate a client's spreadsheet", unlockPrice: 6000, duration: 20, basePayout: 350, agentBaseCost: 7000 },
    { id: "wrapper", name: 'Ship a "wrapper" app', unlockPrice: 60000, duration: 40, basePayout: 2500, agentBaseCost: 70000 },
  ],
  agentCostGrowth: 1.15,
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
    { id: "desk", name: "Standing desk", price: 20000 },
    { id: "plant", name: "A plant that is still alive", price: 250000 },
    { id: "coworking", name: "Rent a co-working desk", price: 1000000 },
  ],
  tapStrength: 0.5,
  offlineCapSeconds: 7200,
};
