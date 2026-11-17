import type { StageBalance } from "../../rules/rules";

/**
 * The Universe stage's economy: the company leaves the planet. Its gigs are
 * seven colonies founded outward from Earth, its automation is fleets that
 * work them, and the last item of its lifestyle ladder is the final goal,
 * which completes the run.
 *
 * TEMPORARY numbers (ticket six-stages-3d/01): the World's table scaled up a
 * thousand times, with two more colonies on the same pattern, so the stage
 * can be played through. Ticket 08 writes the content and ticket 10 builds
 * the real prices with prototype/economy/build.ts.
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
    { id: "moon", name: "Moon base", unlockPrice: 0, durationSeconds: 4, payout: 4_000_000_000, agentBaseCost: 40_000_000_000 },
    { id: "mars", name: "Mars colony", unlockPrice: 150_000_000_000, durationSeconds: 8, payout: 30_000_000_000, agentBaseCost: 180_000_000_000 },
    { id: "belt", name: "Asteroid belt mines", unlockPrice: 90_000_000_000_000, durationSeconds: 16, payout: 1_100_000_000_000, agentBaseCost: 110_000_000_000_000 },
    { id: "europa", name: "Europa under the ice", unlockPrice: 640_000_000_000_000, durationSeconds: 32, payout: 6_200_000_000_000, agentBaseCost: 780_000_000_000_000 },
    { id: "titan", name: "Titan methane lakes", unlockPrice: 3_100_000_000_000_000, durationSeconds: 64, payout: 31_000_000_000_000, agentBaseCost: 3_800_000_000_000_000 },
    { id: "proxima", name: "Proxima b", unlockPrice: 15_000_000_000_000_000, durationSeconds: 128, payout: 150_000_000_000_000, agentBaseCost: 19_000_000_000_000_000 },
    { id: "trappist", name: "TRAPPIST-1 system", unlockPrice: 75_000_000_000_000_000, durationSeconds: 256, payout: 750_000_000_000_000, agentBaseCost: 95_000_000_000_000_000 },
  ],
  skills: [
    { id: "rockets", name: "Reusable rockets (mostly)", baseCost: 130_000_000_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["moon", "mars"] },
    { id: "terraforming", name: "Terraforming by subscription", baseCost: 15_000_000_000_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["belt", "europa", "titan"] },
    { id: "warp", name: "Warp drive (in beta)", baseCost: 9_000_000_000_000_000, costGrowth: 1.2455, payoutBoostPerLevel: 0.05, affects: ["proxima", "trappist"] },
    { id: "brand", name: "Interstellar brand awareness", baseCost: 5_600_000_000_000, costGrowth: 1.1423, payoutBoostPerLevel: 0.03, affects: ["moon", "mars", "belt", "europa", "titan", "proxima", "trappist"] },
  ],
  equipment: [
    { id: "launchpad", name: "Launch pad in the backyard", price: 12_000_000_000_000, speedMultiplier: 1.25 },
    { id: "space-elevator", name: "Space elevator", price: 230_000_000_000_000, speedMultiplier: 1.5 },
    { id: "dyson", name: "Dyson swarm for the chatbot", price: 1_800_000_000_000_000, speedMultiplier: 2 },
    { id: "wormhole", name: "Wormhole with a toll booth", price: 4_100_000_000_000_000, speedMultiplier: 2.5 },
  ],
  lifestyle: [
    { id: "orbital-hq", name: "Orbital headquarters", price: 16_000_000_000_000 },
    { id: "moon-logo", name: "Logo on the Moon", price: 53_000_000_000_000 },
    { id: "ring", name: "A ring around Saturn, rebranded", price: 170_000_000_000_000 },
    { id: "star", name: "A star named after you", price: 810_000_000_000_000 },
    { id: "simulation", name: "Simulate a guy learning AI in his bedroom", price: 400_000_000_000_000_000 },
  ],
  /** Anomaly: a signal on the star map worth 5 minutes of income if claimed in time. First-pass numbers; ticket 10 tunes them. */
  signature: { kind: "anomaly", intervalSeconds: 180, availableSeconds: 15, payoutSeconds: 300 },
};
