import type { StageBalance } from "../../rules/rules";

/**
 * The Room stage's economy: version one's bedroom. Names are the satirical
 * ones the author approved in version one; numbers were retuned in ticket 07
 * (five times version one's scale) because the player now arrives with money
 * and passive income from the Screen stage. Tuned with the other stages by
 * prototype/economy/play-game.ts.
 */
export const balance: StageBalance = {
  id: "room",
  name: "Room",
  tagline: "Out of the screen and into the bedroom. Time to let agents do the work.",
  labels: {
    gigs: "Gigs",
    gig: "gig",
    automation: "Agents",
    automationOne: "agent",
    automationVerb: "Deploy",
    upgrades: "Upgrades",
    skills: "Skills",
    equipment: "Equipment",
    lifestyle: "Lifestyle",
  },
  tapSeconds: 0.5,
  agentCostGrowth: 1.15,
  gigs: [
    { id: "blog", name: 'Write a "thought leadership" post', unlockPrice: 0, durationSeconds: 2, payout: 5, agentBaseCost: 50 },
    { id: "logo", name: "Generate a logo, bill it as branding", unlockPrice: 150, durationSeconds: 5, payout: 40, agentBaseCost: 200 },
    { id: "chatbot", name: "Give the corner shop a chatbot", unlockPrice: 3000, durationSeconds: 10, payout: 250, agentBaseCost: 3500 },
    { id: "spreadsheet", name: 'Rename a spreadsheet "AI pipeline"', unlockPrice: 30_000, durationSeconds: 20, payout: 1800, agentBaseCost: 35_000 },
    { id: "wrapper", name: "Ship a wrapper app, call it a platform", unlockPrice: 300_000, durationSeconds: 40, payout: 12_000, agentBaseCost: 350_000 },
  ],
  skills: [
    { id: "prompting", name: "Prompt whispering", baseCost: 120, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["blog", "logo"] },
    { id: "coding", name: "Vibe coding", baseCost: 2000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["chatbot", "spreadsheet", "wrapper"] },
    { id: "sales", name: "Personal brand", baseCost: 750, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["blog", "logo", "chatbot", "spreadsheet", "wrapper"] },
  ],
  equipment: [
    { id: "keyboard", name: "RGB keyboard (it's faster)", price: 750, speedMultiplier: 1.25 },
    { id: "monitor", name: "Second monitor for dashboards", price: 7500, speedMultiplier: 1.5 },
    { id: "laptop", name: 'Laptop with "AI" on the box', price: 60_000, speedMultiplier: 2 },
    { id: "gpu", name: "GPU from a retired crypto bro", price: 400_000, speedMultiplier: 2.5 },
    { id: "rig", name: "Liquid-cooled rig that heats the room", price: 700_000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "chair", name: "Gaming chair (it's ergonomic)", price: 500 },
    { id: "coffee", name: "Espresso machine (business expense)", price: 7500 },
    { id: "standing-desk", name: "Standing desk (used sitting)", price: 100_000 },
    { id: "plant", name: "Plant that is still alive", price: 1_200_000 },
    { id: "office", name: "Rent an office", price: 3_000_000 },
  ],
};
