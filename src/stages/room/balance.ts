import type { StageBalance } from "../../rules/rules";

/**
 * The Room stage's economy: version one's bedroom. Names are the satirical
 * ones the author approved in version one.
 * Prices, payouts and growth rates are built by prototype/economy/build.ts
 * (ticket playtest-1/04): the stage starts from $0 and takes its target
 * length; check them with prototype/economy/play-game.ts.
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
  agentCostGrowth: 1.22,
  gigs: [
    { id: "blog", name: 'Write a "thought leadership" post', unlockPrice: 0, durationSeconds: 2, payout: 5, agentBaseCost: 50 },
    { id: "logo", name: "Generate a logo, bill it as branding", unlockPrice: 150, durationSeconds: 5, payout: 40, agentBaseCost: 200 },
    { id: "chatbot", name: "Give the corner shop a chatbot", unlockPrice: 98_000, durationSeconds: 10, payout: 3_100, agentBaseCost: 120_000 },
    { id: "spreadsheet", name: 'Rename a spreadsheet "AI pipeline"', unlockPrice: 1_000_000, durationSeconds: 20, payout: 17_000, agentBaseCost: 1_200_000 },
    { id: "wrapper", name: "Ship a wrapper app, call it a platform", unlockPrice: 5_100_000, durationSeconds: 40, payout: 87_000, agentBaseCost: 6_200_000 },
  ],
  skills: [
    { id: "prompting", name: "Prompt whispering", baseCost: 200, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["blog", "logo"] },
    { id: "coding", name: "Vibe coding", baseCost: 18_000, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["chatbot", "spreadsheet", "wrapper"] },
    { id: "sales", name: "Personal brand", baseCost: 1_100, costGrowth: 1.1151, payoutBoostPerLevel: 0.02, affects: ["blog", "logo", "chatbot", "spreadsheet", "wrapper"] },
  ],
  equipment: [
    { id: "keyboard", name: "RGB keyboard (it's faster)", price: 35_000, speedMultiplier: 1.25 },
    { id: "monitor", name: "Second monitor for dashboards", price: 520_000, speedMultiplier: 1.5 },
    { id: "laptop", name: 'Laptop with "AI" on the box', price: 4_100_000, speedMultiplier: 2 },
    { id: "gpu", name: "GPU from a retired crypto bro", price: 19_000_000, speedMultiplier: 2.5 },
    { id: "rig", name: "Liquid-cooled rig that heats the room", price: 35_000_000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "chair", name: "Gaming chair (it's ergonomic)", price: 58_000 },
    { id: "coffee", name: "Espresso machine (business expense)", price: 660_000 },
    { id: "standing-desk", name: "Standing desk (used sitting)", price: 5_700_000 },
    { id: "plant", name: "Plant that is still alive", price: 68_000_000 },
    { id: "office", name: "Accept the lab's offer", price: 620_000_000 },
  ],
  /** Thread: doubles all income for 30 seconds, then a cooldown. About a sixth of the stage's income when always posted (ticket 10). */
  signature: { kind: "thread", durationSeconds: 30, cooldownSeconds: 120, incomeMultiplier: 2 },
};
