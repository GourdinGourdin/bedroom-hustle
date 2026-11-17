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
 * Prices are first-pass, built with prototype/economy/build.ts (ticket
 * six-stages-3d/05); ticket 10 sets the final numbers.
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
  agentCostGrowth: 1.15,
  gigs: [
    { id: "evals", name: "Rerun the evals until they pass", unlockPrice: 0, durationSeconds: 3, payout: 800, agentBaseCost: 8_000 },
    { id: "fine-tune", name: "Fine-tune a model to apologise more", unlockPrice: 25_000, durationSeconds: 6, payout: 6_000, agentBaseCost: 30_000 },
    { id: "safety-paper", name: "Write the safety paper (after launch)", unlockPrice: 190_000_000, durationSeconds: 12, payout: 1_600_000, agentBaseCost: 230_000_000 },
    { id: "board-demo", name: "Demo for the board (pre-recorded)", unlockPrice: 1_200_000_000, durationSeconds: 24, payout: 12_000_000, agentBaseCost: 1_400_000_000 },
    { id: "benchmark", name: "Top a benchmark you wrote", unlockPrice: 11_000_000_000, durationSeconds: 48, payout: 65_000_000, agentBaseCost: 13_000_000_000 },
  ],
  skills: [
    { id: "log-scale", name: "Charts with a log scale", baseCost: 17_000, costGrowth: 1.3338, payoutBoostPerLevel: 0.05, affects: ["evals", "fine-tune"] },
    { id: "all-hands", name: "Fluent in all-hands", baseCost: 310_000, costGrowth: 1.124, payoutBoostPerLevel: 0.02, affects: ["evals", "fine-tune", "safety-paper", "board-demo", "benchmark"] },
    { id: "citations", name: "Read the papers you cite", baseCost: 30_000_000, costGrowth: 1.3338, payoutBoostPerLevel: 0.05, affects: ["safety-paper", "board-demo", "benchmark"] },
    { id: "authorship", name: "Your name on every paper", baseCost: 240_000_000, costGrowth: 1.3338, payoutBoostPerLevel: 0.05, affects: ["board-demo", "benchmark"] },
  ],
  equipment: [
    { id: "headphones", name: "Noise-cancelling headphones (open plan)", price: 30_000_000, speedMultiplier: 1.25 },
    { id: "second-monitor", name: "Second monitor for the loss curves", price: 72_000_000, speedMultiplier: 1.5 },
    { id: "laptop", name: "Company laptop with no admin rights", price: 1_000_000_000, speedMultiplier: 2 },
    { id: "whiteboard", name: "A whiteboard full of arrows", price: 3_400_000_000, speedMultiplier: 2.5 },
    { id: "queue", name: "Your jobs jump the GPU queue", price: 4_400_000_000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "senior", name: "Senior Engineer (a desk of your own)", price: 33_000_000 },
    { id: "staff", name: "Staff Engineer (a window seat)", price: 170_000_000 },
    { id: "principal", name: "Principal Vibes Researcher (the corner)", price: 1_400_000_000 },
    { id: "fellow", name: "Fellow of Alignment (a door that closes)", price: 12_000_000_000 },
    { id: "quit", name: "Quit and found your startup", price: 390_000_000_000 },
  ],
  /**
   * Performance review every 3 minutes of play, graded on projects finished
   * by hand since the last one. Thresholds are first-pass; ticket 10 tunes them.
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
