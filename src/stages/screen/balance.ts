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
 * Prices, payouts and growth rates are built by prototype/economy/build.ts
 * (ticket playtest-1/04): the stage starts from $0 and takes its target
 * length; check them with prototype/economy/play-game.ts.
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
    { id: "formula", name: "Fix a formula, bill an hour", unlockPrice: 7_500, durationSeconds: 8, payout: 250, agentBaseCost: 9_200 },
    { id: "products", name: 'Write 200 product blurbs that say "elevate"', unlockPrice: 67_000, durationSeconds: 14, payout: 1_300, agentBaseCost: 82_000 },
    { id: "landing", name: "Build a landing page with a waitlist", unlockPrice: 230_000, durationSeconds: 18, payout: 4_200, agentBaseCost: 280_000 },
  ],
  skills: [
    { id: "prompt-course", name: "Free prompting course (upsell inside)", baseCost: 3.6, costGrowth: 1.2155, payoutBoostPerLevel: 0.05, affects: ["pdf", "email"] },
    { id: "hustle-course", name: "Hustle masterclass from a guy with a Lambo", baseCost: 190, costGrowth: 1.0824, payoutBoostPerLevel: 0.02, affects: ["pdf", "email", "formula", "products", "landing"] },
    { id: "excel-course", name: "Spreadsheet bootcamp, certificate included", baseCost: 1_300, costGrowth: 1.2155, payoutBoostPerLevel: 0.05, affects: ["formula", "products", "landing"] },
  ],
  equipment: [
    { id: "adblock", name: "Ad blocker (blocks the courses too)", price: 350, speedMultiplier: 1.25 },
    { id: "wifi", name: "Wi-Fi that reaches the bed", price: 32_000, speedMultiplier: 1.5 },
    { id: "editor", name: "Code editor with a dark theme", price: 290_000, speedMultiplier: 1.75 },
    { id: "pro-plan", name: "The paid plan (the good model)", price: 570_000, speedMultiplier: 2.25 },
  ],
  lifestyle: [
    { id: "wallpaper", name: "Wallpaper that isn't the default", price: 4_700 },
    { id: "mug", name: 'Mug that says "CEO"', price: 31_000 },
    { id: "headphones", name: "Headphones that cancel the flatmates", price: 120_000 },
    { id: "ring-light", name: "Ring light for client calls", price: 1_700_000 },
    { id: "real-desk", name: "Set up a real desk", price: 5_000_000 },
  ],
  /** The casino app on the desktop: its games and odds live in src/casino. */
  signature: { kind: "casino" },
};
