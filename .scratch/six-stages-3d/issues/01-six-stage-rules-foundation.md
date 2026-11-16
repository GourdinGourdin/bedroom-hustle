# 01: Six stages, milestones and runs in the rules

**What to build:** The game is playable from the Screen to the Universe through six stages in order: Screen, Room, Rat Race, Office, World, Universe. The Rat Race and Universe stages exist with temporary content and a plain placeholder view (their real content and views come in tickets 05 and 08), so the whole chain can be played and tested. The Room's stage goal is now "Accept the lab's offer", the Rat Race's is "Quit and found your startup", and the Universe's is "Simulate a guy learning AI in his bedroom". Milestones work in every stage: owning 10, 25, 50 and 100 of one gig's automation each doubles that gig's speed, by hand and automated, and the automation tab shows the next milestone and progress to it. Buying the Universe goal completes the run: an end screen shows the run's stats, can be dismissed, and offers "Run the simulation again", which resets everything except a saved run counter shown in the top bar when above zero. The game state carries a seed, set by the caller when a game is created, for later mechanics that need chance. Saves from the four-stage version are discarded.

**Blocked by:** None (can start immediately)

**Status:** done

**Model:** Opus 5.5, medium effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 1–7, 10, 35–40, 55–59, 84)

- [x] Six stages are registered in order; each starts from no money and no income
- [x] The Rat Race and Universe have temporary balance tables, labels ("GPUs", "Fleets") and a placeholder view, enough to play through
- [x] The three stage goals named above are in place; "IPO" and "Too big to regulate" are unchanged
- [x] Stages may have seven gigs; no rule or panel assumes five
- [x] Milestones at 10, 25, 50 and 100 double a gig's speed; thresholds and multiplier come from the balance table; income per second includes them
- [x] The automation tab shows the next milestone and progress for each gig
- [x] Completing the Universe goal shows the end screen once; it can be dismissed; "Run the simulation again" resets the game and raises the run counter
- [x] The run counter is saved, survives the reset, and shows in the top bar when above zero
- [x] Game state holds a seed supplied at creation; the same seed and actions give the same state
- [x] The save version is raised; an older save is discarded and a new game starts
- [x] All of the above is tested through the rules module's interface with small round-number balance tables; the stage data checks cover six stages
- [x] This ticket owns the rules module, the stage registry and stage types, the game balance list, the automation tab and the end screen. It does not touch stage views other than adding the two placeholders

## Answer

- Rules: milestones (`GameBalance.milestones`, 10/25/50/100, ×2 each) speed up a gig by hand and automated, and are in durations, income per second and offline time; each gig's view carries `milestone` (reached, previous, next, progress, current and next speed). `createGame(seed)` stores a seed; `loadGame(balance, text, seed)` gives a fresh game with that seed when the save is unusable. `runAgain { seed }` (only once the run is complete) starts a new game keeping `runsCompleted + 1`. Save version 4; older saves start a new game. Seven-gig stages tested.
- Stages: six registered (Rat Race third, Universe sixth). Room goal is "Accept the lab's offer". Rat Race (Office table ÷10; "Projects", "GPUs", "Promotions") and Universe (World table ×1000 plus two colonies, seven gigs; "Colonies", "Fleets", "Wonders") have TEMPORARY balance, generic icons, a shared emblem and a plain placeholder view.
- Interface: automation tab shows "Next milestone: n/next → ×speed" with a gold bar; end screen says "Run N complete", offers "Run the simulation again" and "Keep playing this run"; after dismissing, the top-bar menu offers "Run the simulation again"; the top bar shows "· N runs done" once above zero.
- Play simulator (`prototype/economy/play-game.ts --quick`) with milestones on: Screen 08:26, Room 11:40, Rat Race 15:39, Office 15:39, World 23:57, Universe 36:54; whole game 1h52 against a 6.5h target. Every stage is now well under target because milestones were not in the builder: ticket 10's rebalance.
