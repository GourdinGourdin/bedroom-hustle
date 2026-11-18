import type { StageBalance } from "../../rules/rules";

/**
 * The Universe stage's economy: the company has run out of planet. Its gigs
 * are seven colonies founded outward from Earth (the Moon, Mars, the asteroid
 * belt, Jupiter's moons, Saturn's moons, then two nearby stars), its
 * automation is fleets that work them, and the last item of its lifestyle
 * ladder is the final goal, which completes the run.
 *
 * Infrastructure and wonders are built where the camera is when they become
 * affordable: by Earth first, then the belt, Mars and Jupiter, then the Sun,
 * Proxima and the space between the stars (see upgrades.ts).
 *
 * Prices, payouts and growth rates are built by prototype/economy/build.ts
 * with the stage's settings in prototype/economy/targets.ts (ticket
 * six-stages-3d/10); check them with prototype/economy/play-game.ts.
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
  agentCostGrowth: 1.22,
  gigs: [
    { id: "moon", name: "Moon base, open-plan", unlockPrice: 0, durationSeconds: 4, payout: 4_000_000_000, agentBaseCost: 40_000_000_000 },
    { id: "mars", name: "Mars, a gated community", unlockPrice: 150_000_000_000, durationSeconds: 8, payout: 30_000_000_000, agentBaseCost: 180_000_000_000 },
    { id: "belt", name: "Asteroid mining, gig economy", unlockPrice: 68_000_000_000_000, durationSeconds: 16, payout: 10_000_000_000_000, agentBaseCost: 83_000_000_000_000 },
    { id: "europa", name: "Europa data centre, free cooling", unlockPrice: 990_000_000_000_000_000, durationSeconds: 32, payout: 530_000_000_000_000, agentBaseCost: 1_200_000_000_000_000_000 },
    { id: "titan", name: "Titan, offshore and tax-free", unlockPrice: 770_000_000_000_000_000_000, durationSeconds: 64, payout: 16_000_000_000_000_000, agentBaseCost: 950_000_000_000_000_000_000 },
    { id: "proxima", name: "Proxima b, first-contact sales", unlockPrice: 4.6e22, durationSeconds: 128, payout: 44_000_000_000_000_000_000, agentBaseCost: 5.7e22 },
    { id: "trappist", name: "TRAPPIST-1, seven planets, one EULA", unlockPrice: 6.4e26, durationSeconds: 256, payout: 4.5e21, agentBaseCost: 7.9e26 },
  ],
  skills: [
    { id: "rockets", name: "Reusable rockets (mostly)", baseCost: 580_000_000_000, costGrowth: 1.1297, payoutBoostPerLevel: 0.05, affects: ["moon", "mars"] },
    { id: "terraforming", name: "Terraforming by subscription", baseCost: 570_000_000_000_000, costGrowth: 1.1718, payoutBoostPerLevel: 0.05, affects: ["belt", "europa", "titan"] },
    { id: "warp", name: "Warp drive (in beta)", baseCost: 1.9e23, costGrowth: 1.2608, payoutBoostPerLevel: 0.05, affects: ["proxima", "trappist"] },
    { id: "brand", name: "Ads projected on the night sky", baseCost: 120_000_000_000_000, costGrowth: 1.0927, payoutBoostPerLevel: 0.03, affects: ["moon", "mars", "belt", "europa", "titan", "proxima", "trappist"] },
  ],
  equipment: [
    { id: "launchpad", name: "Launch loop: a rollercoaster to orbit", price: 310_000_000_000_000_000, speedMultiplier: 1.25 },
    { id: "space-elevator", name: "Mars space elevator (stairs under review)", price: 40_000_000_000_000_000_000, speedMultiplier: 1.5 },
    { id: "dyson", name: "Dyson swarm to power the chatbot", price: 1e26, speedMultiplier: 2 },
    { id: "wormhole", name: "Wormhole to TRAPPIST-1, with a toll booth", price: 1.8e28, speedMultiplier: 2.5 },
  ],
  lifestyle: [
    { id: "orbital-hq", name: "Orbital HQ with a zero-g ball pit", price: 6_600_000_000_000_000 },
    { id: "moon-logo", name: "An asteroid, carved into the logo", price: 2_300_000_000_000_000_000 },
    { id: "ring", name: "A ring for Jupiter, since Saturn has one", price: 3.9e21 },
    { id: "star", name: "Starlight from Proxima, bottled and resold", price: 6.5e25 },
    { id: "simulation", name: "Simulate a guy learning AI in his bedroom", price: 2.3e29 },
  ],
  /**
   * Anomaly: a signal on the star map every ten minutes, worth 3 minutes of
   * income if claimed within 20 seconds (tuned in ticket 10).
   */
  signature: { kind: "anomaly", intervalSeconds: 600, availableSeconds: 20, payoutSeconds: 180 },
};
