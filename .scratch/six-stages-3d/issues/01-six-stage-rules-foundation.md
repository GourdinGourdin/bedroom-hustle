# 01: Six stages, milestones and runs in the rules

**What to build:** The game is playable from the Screen to the Universe through six stages in order: Screen, Room, Rat Race, Office, World, Universe. The Rat Race and Universe stages exist with temporary content and a plain placeholder view (their real content and views come in tickets 05 and 08), so the whole chain can be played and tested. The Room's stage goal is now "Accept the lab's offer", the Rat Race's is "Quit and found your startup", and the Universe's is "Simulate a guy learning AI in his bedroom". Milestones work in every stage: owning 10, 25, 50 and 100 of one gig's automation each doubles that gig's speed, by hand and automated, and the automation tab shows the next milestone and progress to it. Buying the Universe goal completes the run: an end screen shows the run's stats, can be dismissed, and offers "Run the simulation again", which resets everything except a saved run counter shown in the top bar when above zero. The game state carries a seed, set by the caller when a game is created, for later mechanics that need chance. Saves from the four-stage version are discarded.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Model:** Opus 5.5, medium effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 1–7, 10, 35–40, 55–59, 84)

- [ ] Six stages are registered in order; each starts from no money and no income
- [ ] The Rat Race and Universe have temporary balance tables, labels ("GPUs", "Fleets") and a placeholder view, enough to play through
- [ ] The three stage goals named above are in place; "IPO" and "Too big to regulate" are unchanged
- [ ] Stages may have seven gigs; no rule or panel assumes five
- [ ] Milestones at 10, 25, 50 and 100 double a gig's speed; thresholds and multiplier come from the balance table; income per second includes them
- [ ] The automation tab shows the next milestone and progress for each gig
- [ ] Completing the Universe goal shows the end screen once; it can be dismissed; "Run the simulation again" resets the game and raises the run counter
- [ ] The run counter is saved, survives the reset, and shows in the top bar when above zero
- [ ] Game state holds a seed supplied at creation; the same seed and actions give the same state
- [ ] The save version is raised; an older save is discarded and a new game starts
- [ ] All of the above is tested through the rules module's interface with small round-number balance tables; the stage data checks cover six stages
- [ ] This ticket owns the rules module, the stage registry and stage types, the game balance list, the automation tab and the end screen. It does not touch stage views other than adding the two placeholders
