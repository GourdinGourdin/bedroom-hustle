# 07: Balance, names and polish across all four stages

**What to build:** The four stages are tuned as one game. A simulated playthrough against the real rules module, extended from the existing prototype, plays all four stages and reports when each milestone is reached; the stage balance tables are adjusted until each stage takes 10-20 minutes for a first playthrough (about an hour in all) with no wait longer than about two minutes. Every gig, skill, equipment and lifestyle name in every stage gets its final name in the game's satirical voice. A visual pass fixes inconsistencies between stages built separately (palette drift, icon style, spacing, labels). The Main session shows the author the timeline and names for approval.

**Blocked by:** 02, 03, 04, 05, 06

**Status:** ready-for-agent

Spec: `.scratch/four-stages/spec.md`

- [ ] A simulated first playthrough reaches each stage goal in 10-20 minutes and the end screen in about an hour, with no gap between purchases longer than about two minutes; the timeline is recorded under an `## Answer` heading
- [ ] Passive income carried between stages is included in the simulation
- [ ] Every named thing in all four stages has a final satirical name in English
- [ ] All four views and the panels use the same palette, icon style and spacing; differences found are fixed or listed
- [ ] The rules tests pass unchanged; typecheck and build pass
- [ ] The game is played in the browser through at least one stage change, at wide and narrow widths, with no console errors
