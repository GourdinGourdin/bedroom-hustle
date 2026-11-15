# Spec: The bedroom stage (version one)

Status: ready-for-agent

## Problem Statement

There is no game yet. The player wants a short, funny idle game about a guy who learns to use AI: he starts by doing paid AI work by hand in his bedroom, and gradually automates himself with agents while upgrading his skills, equipment and lifestyle. The author wants a small, public, playable first version that proves the core loop and the economy curve are fun before any more content is built.

## Solution

A free web idle game, portrait first, playable in any browser from a public link. Version one is the bedroom **stage** only: 15–30 minutes of play.

The player picks a **gig** and the character works it on a timer bar; tapping speeds the bar up; finishing pays **money**. Money unlocks better gigs, levels up **skills** (higher payout), buys **equipment** (higher speed) and buys **agents** that repeat a gig forever without the player. **Lifestyle** purchases improve the room and, bought in order, lead to "Rent a co-working desk", which shows an end screen with the player's stats. The game saves in the browser and pays **offline earnings** from agents for up to two hours away.

The tone is a light satire of AI hustle culture, in English.

## User Stories

### Gigs by hand

1. As a player, I want to see a list of gig types with their payout and duration, so that I can choose what to work on.
2. As a player, I want to start a gig with one tap, so that the character begins working.
3. As a player, I want to see a progress bar for the gig the character is working, so that I know when it will pay.
4. As a player, I want tapping to speed up the character's current gig, so that active play is rewarded.
5. As a player, I want money added the moment a gig completes, so that the reward is immediate.
6. As a player, I want the character to work only one gig at a time, so that choosing which gig to run is a real decision.
7. As a player, I want to switch the character to a different unlocked gig, so that I can move to better-paying work.
8. As a player, I want the character to repeat his current gig automatically once it finishes, so that I am not forced to re-tap after every completion.
9. As a new player, I want the first gig to be available with no purchase, so that I can start earning immediately.

### Unlocking gigs

10. As a player, I want to see locked gigs with their unlock price, so that I know what to save for.
11. As a player, I want to unlock a gig with a one-off purchase, so that I gain a better income source.
12. As a player, I want each of the five gigs to be slower and better paid than the one before, so that progress feels like moving up.
13. As a player, I want a purchase I cannot afford to be visibly disabled, so that I do not tap it in vain.

### Agents

14. As a player, I want to buy an agent for an unlocked gig, so that the gig earns without me.
15. As a player, I want to buy several agents for the same gig, each adding output, so that I always have something to scale.
16. As a player, I want each additional agent of a gig to cost more than the last, so that the choice between gigs stays interesting.
17. As a player, I want to see how many agents each gig has and what the next one costs, so that I can plan.
18. As a player, I want agents to be unavailable for gigs I have not unlocked, so that the progression order holds.
19. As a player, I want the character to still work one gig by hand while agents run, so that playing actively gives a modest edge.
20. As a player, I want tapping to speed up only the character's own bar, not the agents, so that tapping never becomes compulsory.
21. As a player, I want to see my total income per second from agents, so that I can feel the growth.

### Skills

22. As a player, I want to level up skills (Prompting, Coding, Sales) repeatedly at rising cost, so that I have a steady supply of small upgrades.
23. As a player, I want each skill to raise the payout of specific gigs, so that I decide what to specialise in.
24. As a player, I want to see which gigs a skill affects and by how much before buying, so that the purchase is an informed choice.
25. As a player, I want skill boosts to apply to gigs done by agents as well as by hand, so that skills stay worth buying after automation.

### Equipment

26. As a player, I want a ladder of named equipment bought one at a time in order, so that I have visible milestones.
27. As a player, I want equipment to raise the speed of gigs for the character and for agents, so that it matters throughout the stage.
28. As a player, I want each equipment purchase to change what I see in the room, so that progress is visible.

### Lifestyle and the ending

29. As a player, I want a list of about five lifestyle items bought in order, so that I have a clear long-term goal.
30. As a player, I want each lifestyle purchase to change the room, so that the character's life visibly improves.
31. As a player, I want the last lifestyle item to be "Rent a co-working desk", so that the stage has a destination.
32. As a player, I want an end screen when I rent the desk, saying the next stage is coming soon, so that I know I have finished version one.
33. As a player, I want the end screen to show my stats (time played, money earned, gigs completed, agents owned), so that I have something to show for it.
34. As a player, I want to dismiss the end screen and keep playing the bedroom with my save intact, so that finishing does not cost me my progress.

### Saving and time away

35. As a player, I want the game to save automatically in my browser, so that I never lose progress by closing the tab.
36. As a player, I want my game restored when I come back, so that I can play in short sessions.
37. As a player, I want agents to keep earning while the game is closed, so that coming back is rewarding.
38. As a player, I want offline earnings capped at two hours, so that the game expects me back and the economy is not broken by long absences.
39. As a player, I want a "while you were away" summary when I return, so that I see what I earned.
40. As a player, I want a hidden browser tab treated the same as a closed game, so that income never depends on browser behaviour.
41. As a player, I want a gig the character was doing by hand to pause while I am away, so that offline earnings come from agents only.
42. As a player, I want a "reset my save" button with a confirmation, so that I can start over deliberately and never by accident.
43. As a player returning after an update, I want an old save to still load or be safely discarded, so that the game never opens broken.

### Presentation

44. As a player on a phone, I want a portrait layout with large tap targets, so that I can play one-handed.
45. As a player on a desktop, I want the same layout to work in a browser window, so that I can play anywhere.
46. As a player, I want an isometric view of the bedroom above the panels, so that the game feels like a place.
47. As a player, I want to see the character working at his desk, so that the scene reacts to what I do.
48. As a player, I want large numbers shown in a short form (1.2K, 3.4M), so that they stay readable.
49. As a player, I want the gig, upgrade and lifestyle names to be jokes about AI hustle culture, so that the game has a voice.
50. As a player, I want the game to open from a public link with no install and no account, so that I can share it.

### Author

51. As the author, I want every price, payout, duration and growth rate in one data table, so that the economy can be tuned without touching the rules.
52. As the author, I want to play a text-only prototype of the economy before the real build, so that the curve is tuned while changes are cheap.
53. As the author, I want the game built with placeholder shapes first, so that art is not made for a loop that may change.

## Implementation Decisions

- **Stack** (see ADR 0001): TypeScript + Vite; React for the panels; PixiJS for the isometric scene; a separate plain-TypeScript rules module that knows nothing about either.
- **Rules module**: one deep module that owns all game state and behaviour. Its interface is small: create a new game, apply a player action (start gig, tap, unlock gig, buy agent, level skill, buy equipment, buy lifestyle item), advance time by a number of seconds, and read the resulting state and derived figures (prices, payouts, income per second, what is affordable). It is deterministic: no clocks, timers, randomness or browser APIs inside it. Time enters only through "advance".
- **Balance table**: all economy numbers live in one data table consumed by the rules module: per gig (unlock price, duration, base payout, agent base cost), agent cost growth, per skill (base cost, cost growth, payout boost per level, which gigs it affects), the equipment ladder (price, speed multiplier), the lifestyle ladder (price), tap strength and the offline cap. Starting values follow the genre convention of each repeat purchase costing a fixed percentage more than the last (7–15%); final values come from the economy prototype.
- **Economy prototype**: a throwaway text-only program that plays the bedroom stage from the balance table, used to tune the numbers so a first playthrough lasts 15–30 minutes. Its only output carried forward is the tuned balance table.
- **Offline and hidden tabs**: when the page becomes hidden or closes, the time is recorded. On return, the elapsed time, capped at two hours, is applied to agents only; the character's own gig does not progress. The result is shown in a "while you were away" summary. While visible, the game advances the rules module on a regular tick.
- **Saving**: the full game state is serialised to browser storage automatically, with a version number. A save from an unknown or incompatible version is discarded and a new game starts. Reset wipes the save after confirmation. No accounts, no server.
- **Content for the bedroom**: five gigs (placeholder names: write a blog post, generate a logo, build a chatbot for a local shop, automate a client's spreadsheet, ship a "wrapper" app); three skills (Prompting boosts blog posts and logos; Coding boosts chatbots, spreadsheets and apps; Sales boosts every gig a little); an equipment ladder of named one-off items; about five lifestyle items ending in "Rent a co-working desk".
- **Ending**: buying the last lifestyle item marks the stage complete and shows the end screen once. The save is kept and play continues.
- **Scene**: the PixiJS scene is a read-only view of game state: the room, the character at his desk, and the equipment and lifestyle items owned. Version one uses placeholder shapes. It never changes game state.
- **Layout**: portrait first; scene on top, panels (gigs, agents, upgrades, lifestyle) below; scales up to desktop.
- **Hosting**: a static build on a free static host, public from the first playable version.
- **Stages two to four** (co-working desk, office, campus) are named but not designed; nothing is built for them beyond the rules module not assuming there is only ever one stage in its naming.

## Testing Decisions

- **One seam**: the rules module's interface. Tests create a game, apply player actions, advance time, and assert on the visible state (money, what is owned, what is affordable, income per second, stage complete). This is the highest seam that covers every rule of the game.
- **A good test** describes behaviour a player could observe ("after an agent is bought for blog posts, money rises without any action"), and survives a rewrite of the module's internals. Tests do not assert on internal data structures.
- **Tests use a small fixed balance table** of their own, with round numbers, so that tuning the real economy never breaks them.
- **Covered through the seam**: gig timing and payout, tapping, one-gig-at-a-time, unlocking, agent purchase and rising cost, skill targeting, equipment speed, lifestyle order and stage completion, affordability, the offline cap and agents-only offline rule, and save round-tripping including version mismatch.
- **Not tested automatically**: the React panels and the PixiJS scene. They are thin views over the rules module and are checked by playing.
- **Prior art**: none; this is a new codebase. Vitest is the test runner.

## Out of Scope

- Stages beyond the bedroom, and any prestige or reset-for-bonus system.
- A second currency.
- Monetisation: ads, purchases, pricing.
- Accounts, cloud saves, leaderboards.
- Sound effects and music.
- Analytics.
- Final art; version one ships with placeholder shapes. AI-generated sprites follow once the loop is fun.
- Human employees as an automation type.
- Languages other than English.
- Native mobile or Steam packaging.

## Further Notes

- The riskiest part is the economy curve. The economy prototype comes first so that only a data table, not the shape of the build, depends on it.
- Gig, skill, equipment and lifestyle names in this spec are placeholders; the satire is written when the content is filled in.
- The author directs the agent and rarely edits code, so the stack favours mainstream, simple tools.
