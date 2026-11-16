# 04: Each stage starts from zero, and the economy is rebalanced

**What to build:** Three rule and balance changes from the author's playtest. (1) Nothing carries between stages: buying a stage goal moves the player to the next stage with no money and no income from earlier stages. Remove passive income from the rules, the top bar, the offline credit, the save and the tests (bump the save version). (2) The game is too short. Each stage must take longer than the one before, and the author will add more stages later, so the growth must come from a stated rule, not hand-tuned numbers per stage. Targets for a first playthrough: Screen about 15 minutes, Room about 25, Office about 40, World about 60. Since every stage starts from zero, each stage's first purchases must be cheap enough to buy within the first seconds to a minute. (3) Upgrades are unevenly priced: the author found a $100K upgrade that raised income more than some $2M ones. Add a check to the simulator that, at the moment each purchase becomes affordable for a sensible player, computes its payback time (price divided by the income per second it adds), and tune until payback times within a stage rise smoothly, with no later, dearer purchase paying back several times faster than an earlier one and no purchase that is never worth buying before the stage goal. Record the rule used to scale a stage's length so a fifth stage can follow it.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Source: the author's playtest of version two, 2026-11-16. Background: `.scratch/four-stages/spec.md`.

- [ ] After buying a stage goal the player has no money and no income until they earn it in the new stage; passive income no longer exists anywhere in the rules, UI or save
- [ ] An old save loads as a clean new game
- [ ] In every stage the first automation and the second gig are affordable within about a minute of starting from zero
- [ ] A simulated first playthrough takes about 15, 25, 40 and 60 minutes for the four stages (within 15 percent), each longer than the last, with no wait between purchases longer than about three minutes
- [ ] The simulator prints each purchase's payback time; within each stage no purchase pays back more than about three times faster than a cheaper one bought before it, and nothing is skipped by the simulated player
- [ ] The rule for how stage length and prices scale with stage depth is written under `## Answer`, with the timeline
- [ ] Rules tests are updated for the new behaviour and pass; typecheck and build pass
