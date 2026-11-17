import type { StageBalance } from "../../rules/rules";

/**
 * The World stage's economy: the global company after the IPO. Its gigs are
 * seven markets, each a region of the globe; its automation is offices
 * opened in a market; its skills are global programmes; its equipment is
 * infrastructure; its lifestyle ladder is the landmarks of a global company.
 * The last landmark is the final stage goal: buying it ends the game.
 *
 * Prices, payouts and growth rates are built by prototype/economy/build.ts
 * (ticket playtest-1/04): the stage starts from $0 and takes its target
 * length; check them with prototype/economy/play-game.ts.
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
  // Seven markets (spec story 7). The two added in version three, South Asia
  // and Oceania, have first-pass numbers; ticket 10 sets the final ones. The
  // ids of the first five are kept so World saves keep their offices.
  gigs: [
    { id: "north-america", name: "North America, where it's called freedom", unlockPrice: 0, durationSeconds: 4, payout: 4_000_000, agentBaseCost: 40_000_000 },
    { id: "europe", name: "Europe, after 400 pages of consent forms", unlockPrice: 150_000_000, durationSeconds: 8, payout: 30_000_000, agentBaseCost: 180_000_000 },
    { id: "asia-pacific", name: "East Asia, who already built it cheaper", unlockPrice: 90_000_000_000, durationSeconds: 16, payout: 1_100_000_000, agentBaseCost: 110_000_000_000 },
    { id: "south-asia", name: "South Asia, a billion users on one server", unlockPrice: 250_000_000_000, durationSeconds: 24, payout: 2_700_000_000, agentBaseCost: 310_000_000_000 },
    { id: "latin-america", name: "Latin America, launched in Spanish, fixed in Portuguese", unlockPrice: 640_000_000_000, durationSeconds: 32, payout: 6_200_000_000, agentBaseCost: 780_000_000_000 },
    { id: "middle-east-africa", name: "Middle East & Africa, sovereign funds included", unlockPrice: 3_100_000_000_000, durationSeconds: 64, payout: 31_000_000_000, agentBaseCost: 3_800_000_000_000 },
    { id: "oceania", name: "Oceania, where even the latency bites", unlockPrice: 9_000_000_000_000, durationSeconds: 110, payout: 92_000_000_000, agentBaseCost: 11_000_000_000_000 },
  ],
  skills: [
    {
      id: "localisation",
      name: "Pitch deck in 40 languages",
      baseCost: 130_000_000,
      costGrowth: 1.2455,
      payoutBoostPerLevel: 0.05,
      affects: ["north-america", "europe"],
    },
    {
      id: "partners",
      name: "Partner ecosystem of resellers",
      baseCost: 15_000_000_000,
      costGrowth: 1.2455,
      payoutBoostPerLevel: 0.05,
      affects: ["asia-pacific", "south-asia", "latin-america", "middle-east-africa", "oceania"],
    },
    {
      id: "ambassadors",
      name: "Brand ambassadors with ring lights",
      baseCost: 5_600_000_000,
      costGrowth: 1.1423,
      payoutBoostPerLevel: 0.03,
      affects: ["north-america", "europe", "asia-pacific", "south-asia", "latin-america", "middle-east-africa", "oceania"],
    },
    {
      id: "policy",
      name: "Policy outreach (lobbying, but nicer)",
      baseCost: 64_000_000_000,
      costGrowth: 1.193,
      payoutBoostPerLevel: 0.04,
      affects: ["north-america", "europe", "asia-pacific", "south-asia", "latin-america", "middle-east-africa", "oceania"],
    },
  ],
  equipment: [
    { id: "datacentre", name: "Data centre in Iceland", price: 12_000_000_000, speedMultiplier: 1.25 },
    { id: "cables", name: "Undersea cables of your own", price: 230_000_000_000, speedMultiplier: 1.5 },
    { id: "satellites", name: "Satellite constellation for the Wi-Fi", price: 1_800_000_000_000, speedMultiplier: 2 },
    { id: "reactor", name: "Nuclear plant for the chatbot", price: 4_100_000_000_000, speedMultiplier: 2.5 },
  ],
  lifestyle: [
    { id: "hq", name: "Glass headquarters with a lobby waterfall", price: 16_000_000_000 },
    { id: "campus", name: "Campus with a slide", price: 53_000_000_000 },
    { id: "yacht", name: "Superyacht with a helipad", price: 170_000_000_000 },
    { id: "island", name: "Private island (for thinking)", price: 810_000_000_000 },
    { id: "too-big", name: "Too big to regulate", price: 28_000_000_000_000 },
  ],
  /**
   * Headline: a short boost or freeze of one entered market, every two
   * minutes. Tuned in ticket 10: one market is a small part of the income,
   * so a boost must be big to be felt.
   */
  signature: {
    kind: "headline",
    intervalSeconds: 120,
    boostSeconds: 40,
    boostMultiplier: 5,
    freezeSeconds: 30,
    freezeChance: 0.3,
    lobbyingPriceSeconds: 20,
  },
};
