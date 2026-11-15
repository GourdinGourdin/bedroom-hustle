# 01: Economy prototype

**What to build:** A throwaway, text-only program that plays the bedroom stage from a balance table (gigs, agents, skills, equipment, lifestyle) using a sensible buying strategy, and reports how long a first playthrough takes and when each milestone is reached. The author and agent tune the numbers until a playthrough lasts 15-30 minutes with no long dead stretches. The only thing carried forward is the tuned balance table. Use `/prototype`; this needs the author in the loop to judge the result.

**Blocked by:** None (can start immediately)

**Status:** ready-for-human

Spec: `.scratch/bedroom-stage/spec.md`

- [x] Runs from one command with no graphics and prints a timeline of milestones (each gig unlock, first agent, each lifestyle item, stage complete)
- [x] All numbers come from a single balance table covering every field named in the spec's Implementation Decisions
- [x] Repeat purchases (agents, skill levels) cost a fixed percentage more each time, starting within the 7-15% convention
- [x] A simulated first playthrough reaches "Rent a co-working desk" in 15-30 minutes, with no gap between purchases longer than about two minutes
- [x] The tuned balance table is recorded in this ticket under an `## Answer` heading for ticket 10 to use
- [ ] The author has reviewed the timeline and accepted it

## Answer

Proposed balance table, tuned with the prototype. **Not yet accepted by the author** (last checkbox above).

Run the prototype: `node prototype/economy/play.mjs` (add `--log` for every purchase, `--taps=0` to change the tapping rate).

Result with a simulated player tapping twice a second: stage complete at **18:44**, 203 purchases, longest wait **1:59** (the final save for the co-working desk; the next longest is 0:41). Without tapping: 19:55. Tapping four times a second: 17:41. The simulated player buys near-optimally, so a real first playthrough should run a few minutes longer.

```js
const balance = {
  gigs: [
    { id: "blog", name: "Write a blog post", unlockPrice: 0, duration: 2, basePayout: 1, agentBaseCost: 10 },
    { id: "logo", name: "Generate a logo", unlockPrice: 60, duration: 5, basePayout: 8, agentBaseCost: 80 },
    { id: "chatbot", name: "Build a chatbot for a local shop", unlockPrice: 600, duration: 10, basePayout: 50, agentBaseCost: 700 },
    { id: "spreadsheet", name: "Automate a client's spreadsheet", unlockPrice: 6000, duration: 20, basePayout: 350, agentBaseCost: 7000 },
    { id: "wrapper", name: 'Ship a "wrapper" app', unlockPrice: 60000, duration: 40, basePayout: 2500, agentBaseCost: 70000 },
  ],
  agentCostGrowth: 1.15,
  skills: [
    { id: "prompting", name: "Prompting", baseCost: 25, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["blog", "logo"] },
    { id: "coding", name: "Coding", baseCost: 400, costGrowth: 1.15, payoutBoostPerLevel: 0.05, affects: ["chatbot", "spreadsheet", "wrapper"] },
    { id: "sales", name: "Sales", baseCost: 150, costGrowth: 1.15, payoutBoostPerLevel: 0.02, affects: ["blog", "logo", "chatbot", "spreadsheet", "wrapper"] },
  ],
  equipment: [
    { id: "keyboard", name: "Mechanical keyboard", price: 150, speedMultiplier: 1.25 },
    { id: "monitor", name: "Second monitor", price: 1500, speedMultiplier: 1.5 },
    { id: "laptop", name: "Maxed-out laptop", price: 12000, speedMultiplier: 2 },
    { id: "gpu", name: "Used GPU off a crypto miner", price: 80000, speedMultiplier: 2.5 },
    { id: "rig", name: "Liquid-cooled rig", price: 200000, speedMultiplier: 3 },
  ],
  lifestyle: [
    { id: "chair", name: "Ergonomic chair", price: 100 },
    { id: "coffee", name: "Coffee machine", price: 1500 },
    { id: "desk", name: "Standing desk", price: 20000 },
    { id: "plant", name: "A plant that is still alive", price: 250000 },
    { id: "coworking", name: "Rent a co-working desk", price: 1000000 },
  ],
  tapStrength: 0.5,
  offlineCapSeconds: 7200,
};
```

How the rules must read the table for these numbers to hold:

- A gig takes `duration` seconds at speed 1 and pays `basePayout` money.
- The Nth agent of a gig costs `agentBaseCost * agentCostGrowth^(N-1)`. Each agent repeats its gig at the current speed.
- Level N of a skill costs `baseCost * costGrowth^(N-1)`. A gig's payout is `basePayout * (1 + level * payoutBoostPerLevel)`, multiplied across each skill that affects it.
- `speedMultiplier` is the total speed once that equipment item is owned; it does not stack on the previous item.
- Each tap does `tapStrength` seconds of work on the character's own gig. Equipment does not multiply it.

Milestones of the tuned run:

| Time | Milestone |
| --- | --- |
| 00:10 | First agent (blog posts) |
| 01:04 | Lifestyle: Ergonomic chair |
| 01:34 | Unlock gig: Generate a logo |
| 02:20 | Equipment: Mechanical keyboard |
| 04:00 | Lifestyle: Coffee machine |
| 05:06 | Equipment: Second monitor |
| 05:24 | Unlock gig: Build a chatbot for a local shop |
| 08:09 | Equipment: Maxed-out laptop |
| 08:40 | Unlock gig: Automate a client's spreadsheet |
| 09:51 | Lifestyle: Standing desk |
| 13:17 | Equipment: Used GPU off a crypto miner |
| 13:47 | Unlock gig: Ship a "wrapper" app |
| 16:15 | Equipment: Liquid-cooled rig |
| 16:44 | Lifestyle: A plant that is still alive |
| 18:44 | Lifestyle: Rent a co-working desk (stage complete) |

Things the prototype showed that the author should judge:

- Tapping is a small edge: about two minutes over the whole stage between never tapping and tapping four times a second. It matters most in the first minute.
- The player makes about 200 purchases, one every five to six seconds. Old gigs stay worth buying agents for until the end (33 blog-post agents).
- Skills end near level 30 each.
- The prototype treats money as a continuous flow and assumes the character always works his best gig by hand. Item names other than the gigs and "Rent a co-working desk" are placeholders invented here.

## Comments

- Prototype code: `prototype/economy/` on `main` (throwaway; delete or move to a branch once the table is accepted and copied into the rules module).
