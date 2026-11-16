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
 * Tuned with the other stages by prototype/economy/play-game.ts (ticket 07).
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
    { id: "pdf", name: "Summarise a PDF nobody read", unlockPrice: 0, durationSeconds: 2, payout: 1, agentBaseCost: 18 },
    { id: "email", name: "Rewrite an email to sound busy", unlockPrice: 25, durationSeconds: 4, payout: 5, agentBaseCost: 40 },
    { id: "formula", name: "Fix a formula, bill an hour", unlockPrice: 380, durationSeconds: 8, payout: 22, agentBaseCost: 450 },
    { id: "products", name: 'Write 200 product blurbs that say "elevate"', unlockPrice: 1200, durationSeconds: 14, payout: 80, agentBaseCost: 1400 },
    { id: "landing", name: "Build a landing page with a waitlist", unlockPrice: 1800, durationSeconds: 18, payout: 160, agentBaseCost: 2000 },
  ],
  skills: [
    { id: "prompt-course", name: "Free prompting course (upsell inside)", baseCost: 30, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["pdf", "email"] },
    { id: "hustle-course", name: "Hustle masterclass from a guy with a Lambo", baseCost: 150, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["pdf", "email", "formula", "products", "landing"] },
    { id: "excel-course", name: "Spreadsheet bootcamp, certificate included", baseCost: 300, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["formula", "products", "landing"] },
  ],
  equipment: [
    { id: "adblock", name: "Ad blocker (blocks the courses too)", price: 120, speedMultiplier: 1.25 },
    { id: "wifi", name: "Wi-Fi that reaches the bed", price: 900, speedMultiplier: 1.5 },
    { id: "editor", name: "Code editor with a dark theme", price: 2700, speedMultiplier: 1.75 },
    { id: "pro-plan", name: "The paid plan (the good model)", price: 3800, speedMultiplier: 2.25 },
  ],
  lifestyle: [
    { id: "wallpaper", name: "Wallpaper that isn't the default", price: 38 },
    { id: "mug", name: 'Mug that says "CEO"', price: 220 },
    { id: "headphones", name: "Headphones that cancel the flatmates", price: 1200 },
    { id: "ring-light", name: "Ring light for client calls", price: 5000 },
    { id: "real-desk", name: "Set up a real desk", price: 18_000 },
  ],
};
