import type { StageBalance } from "../../rules/rules";

/**
 * The Screen stage's economy: a guy, a second-hand laptop and Claude.
 *
 * - Gigs are microtasks worked in the Claude window.
 * - Automation is saved prompts: a prompt saved once re-runs its gig forever.
 * - Skills are online courses (each leaves a certificate on the desktop).
 * - Equipment is software and connection upgrades.
 * - The lifestyle ladder is small comforts around the laptop, ending in the
 *   stage goal "Set up a real desk".
 *
 * Every item here has something on the desktop that shows it (see View.tsx).
 * Numbers are sensible first guesses; the balance ticket tunes the pacing.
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
    { id: "prompt-course", name: "Free prompting course", baseCost: 20, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["pdf", "email"] },
    { id: "hustle-course", name: "Hustle masterclass", baseCost: 100, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["pdf", "email", "formula", "products", "landing"] },
    { id: "excel-course", name: "Spreadsheet bootcamp", baseCost: 200, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["formula", "products", "landing"] },
  ],
  equipment: [
    { id: "adblock", name: "An ad blocker", price: 80, speedMultiplier: 1.25 },
    { id: "wifi", name: "Wi-Fi that reaches the bed", price: 600, speedMultiplier: 1.5 },
    { id: "editor", name: "A proper code editor", price: 1800, speedMultiplier: 1.75 },
    { id: "pro-plan", name: "The paid plan", price: 4500, speedMultiplier: 2.25 },
  ],
  lifestyle: [
    { id: "wallpaper", name: "A wallpaper that isn't the default", price: 25 },
    { id: "mug", name: 'A mug that says "CEO"', price: 150 },
    { id: "headphones", name: "Noise-cancelling headphones", price: 800 },
    { id: "ring-light", name: "A ring light for calls", price: 3500 },
    { id: "real-desk", name: "Set up a real desk", price: 12000 },
  ],
};
