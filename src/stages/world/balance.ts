import type { StageBalance } from "../../rules/rules";

/**
 * The World stage's economy: the global company after the IPO. Its gigs are
 * five markets, each a region of the world map; its automation is offices
 * opened in a market; its skills are global programmes; its equipment is
 * infrastructure; its lifestyle ladder is the landmarks of a global company.
 * The last landmark is the final stage goal: buying it ends the game.
 *
 * Tuned with the other stages by prototype/economy/play-game.ts (ticket 07).
 */
export const balance: StageBalance = {
  id: "world",
  name: "World",
  tagline: "Public, profitable on paper, and out of continents to disrupt. Almost.",
  labels: {
    gigs: "Markets",
    gig: "market",
    automation: "Offices",
    automationOne: "office",
    automationVerb: "Open",
    upgrades: "Upgrades",
    skills: "Programmes",
    equipment: "Infrastructure",
    lifestyle: "Landmarks",
  },
  tapSeconds: 0.5,
  agentCostGrowth: 1.15,
  gigs: [
    { id: "north-america", name: "North America", unlockPrice: 0, durationSeconds: 4, payout: 4_000_000, agentBaseCost: 40_000_000 },
    { id: "europe", name: "Europe", unlockPrice: 300_000_000, durationSeconds: 8, payout: 30_000_000, agentBaseCost: 360_000_000 },
    { id: "asia-pacific", name: "Asia-Pacific", unlockPrice: 3_000_000_000, durationSeconds: 16, payout: 200_000_000, agentBaseCost: 3_600_000_000 },
    { id: "latin-america", name: "Latin America", unlockPrice: 30_000_000_000, durationSeconds: 32, payout: 1_400_000_000, agentBaseCost: 36_000_000_000 },
    { id: "middle-east-africa", name: "Middle East & Africa", unlockPrice: 60_000_000_000, durationSeconds: 64, payout: 3_600_000_000, agentBaseCost: 70_000_000_000 },
  ],
  skills: [
    {
      id: "localisation",
      name: "Pitch deck in 40 languages",
      baseCost: 100_000_000,
      costGrowth: 1.15,
      payoutBoostPerLevel: 0.05,
      affects: ["north-america", "europe"],
    },
    {
      id: "partners",
      name: "Partner ecosystem of resellers",
      baseCost: 1_600_000_000,
      costGrowth: 1.15,
      payoutBoostPerLevel: 0.05,
      affects: ["asia-pacific", "latin-america", "middle-east-africa"],
    },
    {
      id: "ambassadors",
      name: "Brand ambassadors with ring lights",
      baseCost: 600_000_000,
      costGrowth: 1.15,
      payoutBoostPerLevel: 0.03,
      affects: ["north-america", "europe", "asia-pacific", "latin-america", "middle-east-africa"],
    },
    {
      id: "policy",
      name: "Policy outreach (lobbying, but nicer)",
      baseCost: 8_000_000_000,
      costGrowth: 1.18,
      payoutBoostPerLevel: 0.04,
      affects: ["north-america", "europe", "asia-pacific", "latin-america", "middle-east-africa"],
    },
  ],
  equipment: [
    { id: "datacentre", name: "Data centre in Iceland", price: 500_000_000, speedMultiplier: 1.25 },
    { id: "cables", name: "Undersea cables of your own", price: 5_000_000_000, speedMultiplier: 1.5 },
    { id: "satellites", name: "Satellite constellation for the Wi-Fi", price: 50_000_000_000, speedMultiplier: 2 },
    { id: "reactor", name: "Nuclear plant for the chatbot", price: 120_000_000_000, speedMultiplier: 2.5 },
  ],
  lifestyle: [
    { id: "hq", name: "Glass headquarters with a lobby waterfall", price: 400_000_000 },
    { id: "campus", name: "Campus with a slide", price: 10_000_000_000 },
    { id: "yacht", name: "Superyacht with a helipad", price: 100_000_000_000 },
    { id: "island", name: "Private island (for thinking)", price: 400_000_000_000 },
    { id: "too-big", name: "Too big to regulate", price: 800_000_000_000 },
  ],
};
