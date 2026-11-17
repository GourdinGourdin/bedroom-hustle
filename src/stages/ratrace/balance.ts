import type { StageBalance } from "../../rules/rules";

/**
 * The Rat Race stage's economy: the character's job at OmniMind, a fictional
 * AI lab. Its gigs are projects, its automation is GPUs the lab allocates
 * him, and its lifestyle ladder is promotions; the last is the stage goal.
 *
 * TEMPORARY numbers (ticket six-stages-3d/01): the Office's table scaled down
 * by ten, so the stage can be played through. Ticket 05 writes the content
 * and ticket 10 builds the real prices with prototype/economy/build.ts.
 */
export const balance: StageBalance = {
  id: "ratrace",
  name: "Rat Race",
  tagline: "A badge, a lanyard and a desk at OmniMind. Safely building the thing we warn you about.",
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
    { id: "evals", name: "Run the evals", unlockPrice: 0, durationSeconds: 3, payout: 800, agentBaseCost: 8_000 },
    { id: "fine-tune", name: "Fine-tune a model", unlockPrice: 25_000, durationSeconds: 6, payout: 6_000, agentBaseCost: 30_000 },
    { id: "safety-paper", name: "Write the safety paper", unlockPrice: 22_000_000, durationSeconds: 12, payout: 270_000, agentBaseCost: 27_000_000 },
    { id: "board-demo", name: "Demo for the board", unlockPrice: 150_000_000, durationSeconds: 24, payout: 1_500_000, agentBaseCost: 180_000_000 },
    { id: "benchmark", name: "Top a benchmark you wrote", unlockPrice: 1_100_000_000, durationSeconds: 48, payout: 7_600_000, agentBaseCost: 1_300_000_000 },
  ],
  skills: [
    { id: "slides", name: "Slides with a log scale", baseCost: 17_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["evals", "fine-tune"] },
    { id: "jargon", name: "Fluent in all-hands", baseCost: 510_000, costGrowth: 1.0932, payoutBoostPerLevel: 0.02, affects: ["evals", "fine-tune", "safety-paper", "board-demo", "benchmark"] },
    { id: "research", name: "Read the papers you cite", baseCost: 3_600_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["safety-paper", "board-demo", "benchmark"] },
    { id: "politics", name: "Office politics", baseCost: 23_000_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["board-demo", "benchmark"] },
  ],
  equipment: [
    { id: "second-monitor", name: "Second monitor", price: 1_700_000, speedMultiplier: 1.25 },
    { id: "laptop", name: "Company laptop with no admin rights", price: 12_000_000, speedMultiplier: 1.5 },
    { id: "cluster-access", name: "Access to the big cluster", price: 96_000_000, speedMultiplier: 2 },
    { id: "assistant", name: "An intern who prompts for you", price: 370_000_000, speedMultiplier: 2.5 },
    { id: "priority-queue", name: "Your jobs jump the queue", price: 450_000_000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "junior", name: "Junior Research Engineer", price: 4_700_000 },
    { id: "senior", name: "Senior Research Engineer", price: 20_000_000 },
    { id: "staff", name: "Staff Research Engineer", price: 69_000_000 },
    { id: "principal", name: "Principal Vibes Officer", price: 410_000_000 },
    { id: "quit", name: "Quit and found your startup", price: 6_600_000_000 },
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
