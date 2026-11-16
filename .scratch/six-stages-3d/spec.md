# Spec: Six stages, 3D views and signature mechanics (version three)

Status: ready-for-agent

## Problem Statement

The game has four stages (Screen, Room, Office, World) and takes about 2h20 to finish. The owner has played it and wants three things:

- **More story.** A stage between the Room and the Office where the character has a job at an AI lab, and a stage after the World where the company leaves the planet.
- **Better looks.** The pixel art authored in code is hard to read ("too pixelized, we can't even distinguish the different stuff"). He is willing to drop the retro style.
- **Better gameplay.** After the Screen stage, every stage is the same loop with new names. Only the Screen has something of its own (the casino and the spam pop-up).

## Solution

Version three is one release with three parts.

1. **Six stages**, played in order: Screen, Room, Rat Race, Office, World, Universe. Each starts from no money and is 1.6 times longer than the one before (about 15, 24, 38, 61, 98 and 157 minutes; about 6.5 hours for a run).
   - **Rat Race stage**: the character has a job at OmniMind, a fictional AI lab ("Safely building the thing we warn you about"). He works projects, is allocated GPUs that repeat projects for him, and climbs through promotions. The stage goal is "Quit and found your startup".
   - **Universe stage**: the company founds colonies outward from Earth and buys fleets that work them. The stage goal is "Simulate a guy learning AI in his bedroom", which ends the run and offers to start again.
2. **Real 3D views** (ADR 0002). The Room, Rat Race, Office, World and Universe are lit low-poly 3D scenes. The World is a globe; the Universe is a star map whose camera pulls back as colonies are founded. The Screen stays a flat computer desktop, redrawn in a clean modern look. Pixel fonts and pixel frames are replaced by a clean modern interface.
3. **More to do.** Every stage has one signature mechanic; owning 10, 25, 50 and 100 of one gig's automation doubles that gig's speed (milestones); the game has short generated sound effects with a mute button.

## User Stories

### Six stages and the story chain

1. As a player, I want to play six stages in order (Screen, Room, Rat Race, Office, World, Universe), so that the story runs from a bedroom to the stars.
2. As a player, I want the Room's stage goal to be "Accept the lab's offer", so that moving to the Rat Race makes sense.
3. As a player, I want the Rat Race's stage goal to be "Quit and found your startup", so that the Office stage is the company I chose to start.
4. As a player, I want the Office and World goals to stay "IPO" and "Too big to regulate", so that the existing story is kept.
5. As a player, I want every stage to start from no money and no income, so that each stage is a fresh climb.
6. As a player, I want each stage to take about 1.6 times longer than the one before, so that deeper stages feel bigger.
7. As a player, I want the two longest stages (World and Universe) to have seven gigs instead of five, so that their length does not feel thin.
8. As a player, I want a short transition when I reach a new stage, so that the change feels like an event.
9. As a player moving from the Screen to the Room, I want the camera to pull out of the computer screen into the 3D bedroom, so that the first 3D moment lands.
10. As a returning player with a save from the four-stage version, I want the game to start a clean new game instead of opening broken, so that I can keep playing.

### Rat Race stage

11. As a player, I want to see the lab in 3D with the character at his desk among colleagues, so that I feel employed, not self-employed.
12. As a player, I want the lab to be called OmniMind with its slogan visible in the scene, so that the satire is clear.
13. As a player, I want to work projects (run evals, fine-tune a model, write the safety paper, demo for the board, and one more) by hand, so that the stage plays like the others.
14. As a player, I want to be allocated GPUs that each repeat one project type forever, so that the stage has its own automation.
15. As a player, I want the automation tab in this stage to say "GPUs", so that the words match the place.
16. As a player, I want skills and equipment that fit a lab job, so that upgrades have their own jokes.
17. As a player, I want the lifestyle ladder to be promotions (Junior, Senior, Staff, and up), so that my progress is a career.
18. As a player, I want each promotion to change the lab scene visibly (a better desk, a corner seat, an office with a door), so that the career is visible.
19. As a player, I want a performance review every 3 minutes of play, so that the stage has its own rhythm.
20. As a player, I want my review grade (Needs improvement, Meets expectations, Exceeds expectations) to depend on the projects I finished by hand since the last review, so that active play is rewarded.
21. As a player, I want the review to pay a bonus worth 30, 60 or 120 seconds of income, so that a better grade is worth chasing.
22. As a player, I want to see a countdown to the next review and how many hand-finished projects each grade needs, so that I can aim for a grade.
23. As a player, I want a review never to take money away, so that it is a reward and not a punishment.
24. As a player who was away, I want reviews not to pile up while the game was closed, so that returning gives at most one review.

### Universe stage

25. As a player, I want to see a 3D star map that starts on Earth, so that the stage begins where the World stage ended.
26. As a player, I want to found colonies in order (Moon, Mars, the asteroid belt, Jupiter's moons, and outward to nearby stars; seven in all), so that I expand step by step.
27. As a player, I want each colony to be this stage's gig, worked by hand like any other gig, so that the loop is familiar.
28. As a player, I want to buy fleets that each work one colony forever, so that the stage has its own automation.
29. As a player, I want the camera to pull back each time I found a colony, so that the map visibly grows.
30. As a player, I want fleets to appear as small moving lights between Earth and the colonies, so that I can see my automation at work.
31. As a player, I want to drag to rotate the star map, so that I can look around.
32. As a player, I want an anomaly to appear on the star map from time to time, so that there is something to watch for.
33. As a player, I want clicking an anomaly in time to pay a large sum, so that watching the map is rewarded.
34. As a player, I want an anomaly I miss to vanish with no penalty, so that it never punishes me.
35. As a player, I want the last lifestyle purchase to be "Simulate a guy learning AI in his bedroom", so that the game ends on its own joke.

### The ending and runs

36. As a player who buys the last goal, I want an end screen with my stats for the run, so that I have something to show for it.
37. As a player, I want one button on the end screen, "Run the simulation again", so that I can start over.
38. As a player, I want starting again to reset everything except a run counter, so that a new run is a true fresh start.
39. As a player, I want the number of finished runs shown in the top bar once it is above zero, so that my completed runs are visible.
40. As a player, I want to dismiss the end screen and stay in the Universe stage, so that I am not forced to restart.

### Signature mechanics in the existing stages

41. As a player in the Room, I want a "Post a thread" button, so that I have something to press besides gigs.
42. As a player, I want a thread to double all income for 30 seconds, so that timing it matters.
43. As a player, I want a visible cooldown after posting a thread, so that I know when I can post again.
44. As a player, I want the room to react while a thread is live (phone buzzing, notifications), so that the boost is felt.
45. As a player in the Office, I want an investor's offer to appear every few minutes, so that the stage has its own rhythm.
46. As a player, I want accepting a funding round to pay a lump sum worth several minutes of income, so that it is worth stopping for.
47. As a player, I want an offer I ignore to expire with no penalty, so that it never punishes me.
48. As a player, I want each funding round to carry a joke name (pre-seed, seed, Series A to Z), so that the satire continues.
49. As a player in the World, I want headlines to appear from time to time, so that the map feels alive.
50. As a player, I want a headline to boost one market's income for a short time or freeze it for a short time, so that events matter.
51. As a player, I want to pay lobbyists to end a freeze early, at a price shown before I pay, so that I can choose between waiting and paying.
52. As a player, I want the affected market highlighted on the globe while a headline is active, so that I can see what is happening.
53. As a player, I want the casino and the spam pop-up to stay on the Screen stage only, so that each stage keeps its own identity.
54. As a player, I want signature mechanics to pause while the game is closed, so that I miss nothing by being away.

### Milestones

55. As a player, I want a gig's speed to double when I own 10, 25, 50 and 100 of its automation, so that bulk buying has goals.
56. As a player, I want the automation tab to show the next milestone and how far I am from it, so that I know what to aim for.
57. As a player, I want a clear moment (sound, flash, message) when I reach a milestone, so that it feels like an achievement.
58. As a player, I want milestones in every stage, whatever the automation is called there, so that the rule is the same everywhere.
59. As a player, I want income per second to include milestone doublings, so that the number I see is true.

### 3D views

60. As a player, I want the Room, Rat Race and Office drawn as lit low-poly 3D rooms with real shadows, so that I can tell every object apart.
61. As a player, I want the character and his screen clearly visible in each room, so that I know where he is and what he is doing.
62. As a player, I want every equipment and lifestyle purchase to appear in the scene, so that progress is visible.
63. As a player, I want agents, GPUs and employees shown as separate objects that never overlap, so that I can see how many I have.
64. As a player with many of them, I want large counts shown in a tidy way (filled racks, rows of desks, a counter past a limit), so that the scene stays readable.
65. As a player, I want a light idle animation in each scene (typing, blinking lights, a gentle camera sway), so that the scene feels alive.
66. As a player, I want the room camera fixed at an isometric angle, so that I never lose the view.
67. As a player in the World, I want a slowly rotating low-poly globe, so that the stage looks like a world.
68. As a player, I want markets I have entered to light up on the globe and offices to appear as small towers, so that expansion is visible.
69. As a player, I want to drag to spin the globe, so that I can look at any market.
70. As a player, I want the Screen stage to stay a flat computer desktop with windows, redrawn in the clean modern look, so that it still reads as a screen.

### Interface

71. As a player, I want rounded panels, soft shadows and one friendly rounded font, so that the interface matches the 3D scenes.
72. As a player, I want big clear numbers for money and income, so that the most important figures stand out.
73. As a player, I want the layout kept (view on the left, tabbed panel on the right; panel below on a phone), so that nothing I learned is lost.
74. As a player, I want each stage's signature mechanic to have its own clear control near the view, so that I notice it.

### Sound

75. As a player, I want short sound effects for a gig paying, a purchase, a milestone, a stage change, a casino win or loss and a review result, so that actions have weight.
76. As a player, I want a mute button in the top bar, so that I can play silently.
77. As a player, I want my mute choice remembered between visits, so that I set it once.
78. As a player, I want no sound before my first tap or click, so that the page never surprises me.
79. As a player, I want gig-paid sounds limited when many gigs finish at once, so that late-game income is not a wall of noise.

### Slow devices

80. As a player on a slow phone, I want the game to switch by itself to a light mode (no shadows, simpler lighting), so that it stays smooth.
81. As a player, I want a setting that forces light mode or full quality, so that I can overrule the game's choice.
82. As a player who prefers reduced motion, I want camera sway, pull-backs and transitions cut to simple fades, so that the game respects my setting.
83. As a player, I want the 3D scene to stop drawing while the tab is hidden, so that the game does not drain my battery.

### Author

84. As the author, I want the two new stages added as their own folders plus balance tables, like the existing four, so that stages can be built in parallel.
85. As the author, I want one shared 3D kit (camera, lighting, materials, furniture pieces, people), so that all stages share one look.
86. As the author, I want the balance builder and the play simulator to cover six stages, milestones and signature mechanics, so that the timeline is measured and not guessed.
87. As the author, I want the known rough spots fixed in the rebalance (World waits over 3 minutes, slow paybacks mid-World, the Office upgrade the simulated player skips), so that the long stages play well.
88. As the author, I want the answer of the rebalance ticket to list the measured time of each stage and any target missed, so that I know what I am shipping.

## Implementation Decisions

- **Renderer** (ADR 0002): stage views other than the Screen are Three.js scenes. PixiJS and the pixel-art module are removed once no stage uses them. React panels and the rules module are unchanged in role.
- **Starting point for the art**: the 3D half of the art-style prototype (branch `claude/prototype-art-style-d789f8`, folder `prototype/art-style/`) is the reference for the look and the starting code for the shared kit and the Room. The vector half is dropped. The prototype branch is never merged as it is.
- **Shared 3D kit**: one module that owns the renderer set-up, the isometric camera with its sway, the lighting rig, a small set of named materials, reusable low-poly pieces (desk, chair, monitor, shelf, plant, person), the quality modes, and pausing when the tab is hidden. Stage scenes are built from it and stay read-only views of game state, as today.
- **Stage contract**: unchanged in shape. A stage is still a definition (balance, labels, icons, view) registered in order. The registry grows from four to six. Two additions to the contract: a stage may declare its signature mechanic, and a view receives the signature mechanic's state and a way to trigger it.
- **Stage order and saves**: the Rat Race is inserted at the third position and the Universe added at the sixth. The save version is raised; saves from earlier versions are discarded and a new game starts.
- **Rules module, signature mechanics**: each mechanic is game state plus actions in the rules module, active only in its stage:
  - *Thread* (Room): an action that starts a 30-second window doubling all income, then a cooldown.
  - *Performance review* (Rat Race): every 3 minutes of stage play time; grade from hand-finished projects since the last review; bonus of 30, 60 or 120 seconds of current income; a pending review is shown once and acknowledged by an action.
  - *Funding round* (Office): an offer becomes available on an interval of stage play time, stays for a limited time, and pays several minutes of current income when accepted.
  - *Headline* (World): on an interval, one entered market gets a short boost or a short freeze; a freeze can be ended by a paid action.
  - *Anomaly* (Universe): on an interval, an anomaly is available for a short time; claiming it pays a large multiple of current income.
  - All intervals, durations, multipliers and thresholds live in the balance table.
- **Chance stays outside the clock**: the rules module remains deterministic. Mechanics that need chance (which market a headline hits, boost or freeze) draw from a seed stored in game state and set by the caller when the game is created. The same seed and actions always give the same game.
- **Time away**: signature mechanics do not progress in offline time. Thread windows, offers, headlines and anomalies are paused or cleared on return; at most one performance review is pending.
- **Milestones**: per gig, owning 10, 25, 50 and 100 of its automation each doubles that gig's speed, for the hand-worked gig and the automated one alike. Thresholds and multiplier are in the balance table and apply to all six stages. The derived figures the panels read (durations, income per second, next milestone and progress) include them.
- **Runs**: buying the Universe goal marks the run complete and shows the end screen. A "run again" action resets the game to a new one and adds one to a run counter that survives the reset and is saved.
- **Seven gigs**: the World and Universe stages carry seven gigs; the others keep five. Panels and scenes must not assume five.
- **Balance**: the builder generates prices for all six stages from the target times (15, 24, 38, 61, 98, 157 minutes), with milestones and expected signature-mechanic income included. The play simulator plays milestones and a simple policy for each signature mechanic (always post threads, always accept funding, always claim anomalies, a middling review grade). The casino and offline earnings stay out of the simulation.
- **Interface**: design tokens are replaced (rounded panels, soft shadows, one rounded font bundled with the game, larger number sizes); the kit components keep their names and props so stage code changes little. Pixel fonts are removed.
- **Screen stage**: stays HTML and CSS. Its windows, icons, the Claude window and the casino are restyled to the new tokens; behaviour is unchanged.
- **Sound**: effects are generated in the browser with the Web Audio API; there are no audio files. One small sound module exposes named effects, a mute setting stored separately from the game save, and rate limiting for repeated effects. It starts only after the first user gesture.
- **Quality modes**: full (shadows, full lighting) and light (no shadows, simpler lighting, lower pixel ratio). The game measures frame time in the first seconds of a scene and drops to light when it is too slow; a setting forces either. Reduced motion replaces camera moves and transitions with fades.
- **Lab naming**: the lab is fictional (OmniMind). No real lab's name, logo or look is used. Claude remains the assistant the character uses.
- **Model settings for the build**: tickets that draw scenes run on Opus 5.5 at high effort; all other tickets at medium. The Main session reviews and merges.

## Testing Decisions

- **One seam, the existing one**: the rules module's interface (create a game, apply an action, advance time, advance time away, read state, save, load). Every new rule is tested there: stage order and goals, thread window and cooldown, review timing, grades and bonus, funding offers and expiry, headline boost, freeze and lobbying, anomaly claim and expiry, milestones at each threshold, runs and the run counter, seven-gig stages, the save version change, and the offline behaviour of each mechanic.
- **A good test** describes what a player could observe ("after posting a thread, a finished gig pays double; 31 seconds later it pays the normal amount") and survives a rewrite of the internals. Tests use their own small balance tables with round numbers, as the existing rules tests do.
- **Determinism**: tests of chance-based mechanics fix the seed and assert on the outcome; one test asserts that the same seed and actions give the same state.
- **Stage data checks**: the existing per-stage test that every registered stage has a complete, well-formed definition is extended to six stages and the new fields (signature mechanic, milestone thresholds, gig count).
- **Balance check**: the play simulator's measured time per stage is reported in the rebalance ticket; it is a tool, not an automated test.
- **Not tested automatically**: 3D scenes, panels and sound. They are thin views over the rules module and are checked by looking in the browser at desktop and phone widths, in full and light modes.
- **Prior art**: the rules tests and the stage registry tests already in the codebase.

## Out of Scope

- Prestige or any bonus carried between runs; the run counter is display only.
- A second currency.
- Music, and recorded audio files.
- Art made by an artist or an image tool; all art stays authored in code.
- Free camera movement in the room scenes.
- A 3D Screen stage.
- New casino games, or the casino outside the Screen stage.
- Converting saves from the four-stage version.
- Accounts, cloud saves, leaderboards, analytics, monetisation.
- Languages other than English.
- A code back-up to a remote host (recommended separately).

## Further Notes

- **Order of work**: the foundation first (six-stage registry, new rules for mechanics and milestones, the 3D kit and new interface tokens), then the six stage views in parallel, then sound, then the rebalance and a final polish pass.
- **Biggest risks**: 3D performance on phones (hence the light mode and the early frame-time check), and the length of the Universe stage (157 minutes on seven gigs), which the rebalance must measure and report honestly.
- Names of projects, promotions, colonies, funding rounds and headlines in this spec are placeholders; the satire is written when each stage's content is filled in.
- The owner directs agents and does not read code. Every ticket's result is judged by how the game looks and plays in the browser.
