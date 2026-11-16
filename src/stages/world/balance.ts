import type { StageBalance } from "../../rules/rules";

/**
 * The World stage's economy: the global company after the IPO. Placeholder
 * numbers and names from the foundation ticket; the World stage ticket
 * rewrites them and the balance ticket tunes them. Its stage goal ends the
 * game.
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
    { id: "north-america", name: "North America", unlockPrice: 0, durationSeconds: 4, payout: 200000, agentBaseCost: 2000000 },
    { id: "europe", name: "Europe", unlockPrice: 15000000, durationSeconds: 8, payout: 1500000, agentBaseCost: 18000000 },
    { id: "asia", name: "Asia", unlockPrice: 150000000, durationSeconds: 16, payout: 10000000, agentBaseCost: 180000000 },
    { id: "south-america", name: "South America", unlockPrice: 1500000000, durationSeconds: 32, payout: 70000000, agentBaseCost: 1800000000 },
    { id: "africa", name: "Africa", unlockPrice: 15000000000, durationSeconds: 64, payout: 500000000, agentBaseCost: 18000000000 },
  ],
  skills: [
    { id: "localisation", name: "Localisation programme", baseCost: 5000000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["north-america", "europe"] },
    { id: "partnerships", name: "Partner programme", baseCost: 80000000, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["asia", "south-america", "africa"] },
    { id: "lobbying", name: "Policy programme", baseCost: 30000000, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["north-america", "europe", "asia", "south-america", "africa"] },
  ],
  equipment: [
    { id: "datacentre", name: "A data centre", price: 25000000, speedMultiplier: 1.25 },
    { id: "cable", name: "An undersea cable", price: 250000000, speedMultiplier: 1.5 },
    { id: "satellites", name: "A satellite network", price: 2500000000, speedMultiplier: 2 },
  ],
  lifestyle: [
    { id: "hq", name: "A glass headquarters", price: 20000000 },
    { id: "campus", name: "A campus with a slide", price: 500000000 },
    { id: "summit", name: "Your own world summit", price: 10000000000 },
    { id: "everything", name: "Become a verb", price: 150000000000 },
  ],
};
