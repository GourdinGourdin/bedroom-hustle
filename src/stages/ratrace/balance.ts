import type { StageBalance } from "../../rules/rules";

/**
 * The Rat Race stage's economy: the character's job at OmniMind, a fictional
 * AI lab ("Safely building the thing we warn you about"). Its gigs are
 * projects, its automation is GPUs the lab allocates him, and its lifestyle
 * ladder is promotions; each one moves his seat in the lab (lab3d.ts), and
 * the last is the stage goal.
 *
 * Every equipment item shows up at his desk: headphones on his head, a
 * second monitor, a laptop, a whiteboard beside him, a wall screen with the
 * GPU queue.
 *
 * Prices, payouts and growth rates are built by prototype/economy/build.ts
 * (ticket six-stages-3d/10); check them with prototype/economy/play-game.ts.
 */
export const balance: StageBalance = {
  id: "ratrace",
  name: "Rat Race",
  tagline: "A badge, a lanyard and a hot desk at OmniMind. Safely building the thing we warn you about.",
  labels: {
    gigs: "Projects",
    gig: "project",
    automation: "GPUs",
    automationOne: "GPU",
    automationVerb: "Request",
    upgrades: "Upgrades",
    skills: "Skills",
    equipment: "Equipment",
    lifestyle: "Promotions",
  },
  tapSeconds: 0.5,
  agentCostGrowth: 1.22,
  gigs: [
    { id: "evals", name: "Rerun the evals until they pass", unlockPrice: 0, durationSeconds: 3, payout: 800, agentBaseCost: 8_000 },
    { id: "fine-tune", name: "Fine-tune a model to apologise more", unlockPrice: 25_000, durationSeconds: 6, payout: 6_000, agentBaseCost: 30_000 },
    { id: "safety-paper", name: "Write the safety paper (after launch)", unlockPrice: 48_000_000, durationSeconds: 12, payout: 900_000, agentBaseCost: 59_000_000 },
    { id: "board-demo", name: "Demo for the board (pre-recorded)", unlockPrice: 1_200_000_000, durationSeconds: 24, payout: 9_500_000, agentBaseCost: 1_400_000_000 },
    { id: "benchmark", name: "Top a benchmark you wrote", unlockPrice: 52_000_000_000, durationSeconds: 48, payout: 98_000_000, agentBaseCost: 63_000_000_000 },
  ],
  skills: [
    { id: "log-scale", name: "Charts with a log scale", baseCost: 18_000, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["evals", "fine-tune"] },
    { id: "all-hands", name: "Fluent in all-hands", baseCost: 150_000, costGrowth: 1.1151, payoutBoostPerLevel: 0.02, affects: ["evals", "fine-tune", "safety-paper", "board-demo", "benchmark"] },
    { id: "citations", name: "Read the papers you cite", baseCost: 17_000_000, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["safety-paper", "board-demo", "benchmark"] },
    { id: "authorship", name: "Your name on every paper", baseCost: 300_000_000, costGrowth: 1.3078, payoutBoostPerLevel: 0.05, affects: ["board-demo", "benchmark"] },
  ],
  equipment: [
    { id: "headphones", name: "Noise-cancelling headphones (open plan)", price: 6_000_000, speedMultiplier: 1.25 },
    { id: "second-monitor", name: "Second monitor for the loss curves", price: 26_000_000, speedMultiplier: 1.5 },
    { id: "laptop", name: "Company laptop with no admin rights", price: 510_000_000, speedMultiplier: 2 },
    { id: "whiteboard", name: "A whiteboard full of arrows", price: 6_100_000_000, speedMultiplier: 2.5 },
    { id: "queue", name: "Your jobs jump the GPU queue", price: 13_000_000_000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "senior", name: "Senior Engineer (a desk of your own)", price: 15_000_000 },
    { id: "staff", name: "Staff Engineer (a window seat)", price: 340_000_000 },
    { id: "principal", name: "Principal Vibes Researcher (the corner)", price: 3_400_000_000 },
    { id: "fellow", name: "Fellow of Alignment (a door that closes)", price: 180_000_000_000 },
    { id: "quit", name: "Quit and found your startup", price: 8_100_000_000_000 },
  ],
  /**
   * Performance review every 3 minutes of play, graded on projects finished
   * by hand since the last one. The simulator assumes the middle grade.
   */
  signature: {
    kind: "review",
    intervalSeconds: 180,
    grades: [
      { name: "Needs improvement", handGigs: 0, bonusSeconds: 30 },
      { name: "Meets expectations", handGigs: 30, bonusSeconds: 60 },
      { name: "Exceeds expectations", handGigs: 80, bonusSeconds: 120 },
    ],
  },
};
