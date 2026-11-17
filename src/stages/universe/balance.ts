import type { StageBalance } from "../../rules/rules";

/**
 * The Universe stage's economy: the company has run out of planet. Its gigs
 * are seven colonies founded outward from Earth (the Moon, Mars, the asteroid
 * belt, Jupiter's moons, Saturn's moons, then two nearby stars), its
 * automation is fleets that work them, and the last item of its lifestyle
 * ladder is the final goal, which completes the run.
 *
 * FIRST-PASS numbers (ticket six-stages-3d/08): every colony is worth
 * founding and the stage can be played through. Ticket 10 builds the final
 * prices with prototype/economy/build.ts.
 */
export const balance: StageBalance = {
  id: "universe",
  name: "Universe",
  tagline: "Every market on Earth is taken. Fortunately, there is up.",
  labels: {
    gigs: "Colonies",
    gig: "colony",
    automation: "Fleets",
    automationOne: "fleet",
    automationVerb: "Launch",
    upgrades: "Upgrades",
    skills: "Research",
    equipment: "Infrastructure",
    lifestyle: "Wonders",
  },
  tapSeconds: 0.5,
  agentCostGrowth: 1.15,
  gigs: [
    { id: "moon", name: "Moon base, open-plan", unlockPrice: 0, durationSeconds: 4, payout: 4_000_000_000, agentBaseCost: 40_000_000_000 },
    { id: "mars", name: "Mars, a gated community", unlockPrice: 150_000_000_000, durationSeconds: 8, payout: 30_000_000_000, agentBaseCost: 180_000_000_000 },
    { id: "belt", name: "Asteroid mining, gig economy", unlockPrice: 4_000_000_000_000, durationSeconds: 16, payout: 220_000_000_000, agentBaseCost: 2_600_000_000_000 },
    { id: "europa", name: "Europa data centre, free cooling", unlockPrice: 60_000_000_000_000, durationSeconds: 32, payout: 1_500_000_000_000, agentBaseCost: 30_000_000_000_000 },
    { id: "titan", name: "Titan, offshore and tax-free", unlockPrice: 900_000_000_000_000, durationSeconds: 64, payout: 10_000_000_000_000, agentBaseCost: 350_000_000_000_000 },
    { id: "proxima", name: "Proxima b, first-contact sales", unlockPrice: 3_000_000_000_000_000, durationSeconds: 128, payout: 150_000_000_000_000, agentBaseCost: 900_000_000_000_000 },
    { id: "trappist", name: "TRAPPIST-1, seven planets, one EULA", unlockPrice: 25_000_000_000_000_000, durationSeconds: 256, payout: 1_500_000_000_000_000, agentBaseCost: 8_000_000_000_000_000 },
  ],
  skills: [
    { id: "rockets", name: "Reusable rockets (mostly)", baseCost: 130_000_000_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["moon", "mars"] },
    { id: "terraforming", name: "Terraforming by subscription", baseCost: 8_000_000_000_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["belt", "europa", "titan"] },
    { id: "warp", name: "Warp drive (in beta)", baseCost: 2_000_000_000_000_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["proxima", "trappist"] },
    { id: "brand", name: "Ads projected on the night sky", baseCost: 5_600_000_000_000, costGrowth: 1.1423, payoutBoostPerLevel: 0.03, affects: ["moon", "mars", "belt", "europa", "titan", "proxima", "trappist"] },
  ],
  equipment: [
    { id: "launchpad", name: "Launch pad in the founder's backyard", price: 12_000_000_000_000, speedMultiplier: 1.25 },
    { id: "space-elevator", name: "Space elevator (stairs under review)", price: 230_000_000_000_000, speedMultiplier: 1.5 },
    { id: "dyson", name: "Dyson swarm to power the chatbot", price: 3_000_000_000_000_000, speedMultiplier: 2 },
    { id: "wormhole", name: "Wormhole with a toll booth", price: 40_000_000_000_000_000, speedMultiplier: 2.5 },
  ],
  lifestyle: [
    { id: "orbital-hq", name: "Orbital HQ with a ball pit", price: 16_000_000_000_000 },
    { id: "moon-logo", name: "Logo on the Moon, seen from Earth", price: 400_000_000_000_000 },
    { id: "ring", name: "Saturn's rings, rebranded", price: 5_000_000_000_000_000 },
    { id: "star", name: "A star named after you, trademarked", price: 60_000_000_000_000_000 },
    { id: "simulation", name: "Simulate a guy learning AI in his bedroom", price: 2_000_000_000_000_000_000 },
  ],
  /**
   * Anomaly: a signal on the star map every ten minutes, worth 2 minutes of
   * income if claimed within 20 seconds (tuned in ticket 10 to about a sixth
   * of the stage's income).
   */
  signature: { kind: "anomaly", intervalSeconds: 600, availableSeconds: 20, payoutSeconds: 120 },
};
