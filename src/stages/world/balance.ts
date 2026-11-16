import type { StageBalance } from "../../rules/rules";

/**
 * The World stage's economy: the global company after the IPO. Its gigs are
 * five markets, each a region of the world map; its automation is offices
 * opened in a market; its skills are global programmes; its equipment is
 * infrastructure; its lifestyle ladder is the landmarks of a global company.
 * The last landmark is the final stage goal: buying it ends the game.
 *
 * Numbers are rough, at the foundation's scale; the balance ticket tunes them.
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
    { id: "north-america", name: "North America", unlockPrice: 0, durationSeconds: 4, payout: 200_000, agentBaseCost: 2_000_000 },
    { id: "europe", name: "Europe", unlockPrice: 15_000_000, durationSeconds: 8, payout: 1_500_000, agentBaseCost: 18_000_000 },
    { id: "asia-pacific", name: "Asia-Pacific", unlockPrice: 150_000_000, durationSeconds: 16, payout: 10_000_000, agentBaseCost: 180_000_000 },
    { id: "latin-america", name: "Latin America", unlockPrice: 1_500_000_000, durationSeconds: 32, payout: 70_000_000, agentBaseCost: 1_800_000_000 },
    { id: "middle-east-africa", name: "Middle East & Africa", unlockPrice: 15_000_000_000, durationSeconds: 64, payout: 500_000_000, agentBaseCost: 18_000_000_000 },
  ],
  skills: [
    {
      id: "localisation",
      name: "Localisation programme",
      baseCost: 5_000_000,
      costGrowth: 1.15,
      payoutBoostPerLevel: 0.05,
      affects: ["north-america", "europe"],
    },
    {
      id: "partners",
      name: "Partner ecosystem",
      baseCost: 80_000_000,
      costGrowth: 1.15,
      payoutBoostPerLevel: 0.05,
      affects: ["asia-pacific", "latin-america", "middle-east-africa"],
    },
    {
      id: "ambassadors",
      name: "Brand ambassadors",
      baseCost: 30_000_000,
      costGrowth: 1.15,
      payoutBoostPerLevel: 0.03,
      affects: ["north-america", "europe", "asia-pacific", "latin-america", "middle-east-africa"],
    },
    {
      id: "policy",
      name: "Policy outreach",
      baseCost: 400_000_000,
      costGrowth: 1.18,
      payoutBoostPerLevel: 0.04,
      affects: ["north-america", "europe", "asia-pacific", "latin-america", "middle-east-africa"],
    },
  ],
  equipment: [
    { id: "datacentre", name: "A data centre in Iceland", price: 25_000_000, speedMultiplier: 1.25 },
    { id: "cables", name: "Your own undersea cables", price: 250_000_000, speedMultiplier: 1.5 },
    { id: "satellites", name: "A satellite constellation", price: 2_500_000_000, speedMultiplier: 2 },
    { id: "reactor", name: "A nuclear plant for the chatbot", price: 25_000_000_000, speedMultiplier: 2.5 },
  ],
  lifestyle: [
    { id: "hq", name: "A glass headquarters", price: 20_000_000 },
    { id: "campus", name: "A campus with a slide", price: 500_000_000 },
    { id: "yacht", name: "A superyacht with a helipad", price: 5_000_000_000 },
    { id: "island", name: "A private island", price: 30_000_000_000 },
    { id: "too-big", name: "Too big to regulate", price: 150_000_000_000 },
  ],
};
