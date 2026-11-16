# Spec: Four stages and a real visual design (version two)

Status: ready-for-agent

Use the vocabulary in `CONTEXT.md`. Respect `docs/adr/0001-web-ui-panels-with-canvas-scene.md`.

## Problem Statement

Version one works but the author's feedback after playing it is:

- The design is the simplest possible: flat panels and undefined cubes. It does not look like a game.
- There is only one view. The author wants four stages, each with its own view and its own things to buy, and reaching a stage's goal moves the player to the next.
- The upgrades sit below the scene; they should sit beside it, well sorted.

## Solution

The game becomes four stages played in order, each a re-skin of the same proven loop (gigs by hand, automation, skills, equipment, lifestyle ladder ending in the stage goal) with its own view, content and one twist:

1. **Screen stage.** The view is the character's computer desktop. Gigs are microtasks worked in a **Claude** app window. Desktop icons open apps; one is the **Casino**, with blackjack and roulette played for in-game money.
2. **Room stage.** The view is his bedroom, the version-one scene redrawn as real pixel art. Automation is agents.
3. **Office stage.** The view is the office of the startup he launched. Automation is hiring employees, who appear at desks.
4. **World stage.** After the IPO. The view is a world map. Gigs are markets; automation is offices bought in each market, shown on the map. Its stage goal ends version two with an end screen.

The whole game gets a designed retro pixel-art look: one palette, a pixel font, framed panels, drawn icons, and feedback when things happen. Upgrades sit in a tabbed side panel beside the view.

## User Stories

### Stages

1. As a player, I want the game to start on the Screen stage, so that the story begins with a guy and a computer.
2. As a player, I want each stage to have its own view, so that progress feels like going somewhere.
3. As a player, I want each stage to have its own gigs, automation, skills, equipment and lifestyle items, so that each stage has new things to buy.
4. As a player, I want to see the stage goal and how close I am to affording it at all times, so that I know what I am working towards.
5. As a player, I want buying the stage goal to move me to the next stage with a short transition, so that the moment feels like an event.
6. As a player, I want the money I have left after buying the stage goal to come with me, so that nothing is lost.
7. As a player, I want the automation I built in a finished stage to keep paying as passive income, so that earlier work still counts.
8. As a player, I want to see my passive income as part of my income per second, so that I understand where money comes from.
9. As a player, I want the World stage's goal to show an end screen with my stats, so that version two has an ending.
10. As a player, I want to keep playing after the end screen, so that finishing does not cost me my progress.

### Screen stage

11. As a player, I want the view to be a computer desktop with icons and windows, so that I feel I am looking at his screen.
12. As a player, I want to work a gig in a Claude window that shows a prompt being typed and an answer arriving as the gig progresses, so that the gig looks like AI-assisted work.
13. As a player, I want tapping or clicking the Claude window to speed up the gig, so that active play is rewarded.
14. As a player, I want the Screen stage's automation, skills and equipment to fit a guy with only a laptop (saved prompts, online courses, software), so that the stage has its own flavour.
15. As a player, I want a Casino icon on the desktop that opens the casino in a window, so that it feels like an app he should not have open.

### Casino

16. As a player, I want to choose how much money to bet, up to what I have, so that I control the risk.
17. As a player, I want to play blackjack against a dealer with hit and stand, so that I can gamble on a simple card game.
18. As a player, I want blackjack to pay 3:2 for a natural, 1:1 for a win and return my bet on a tie, so that it follows the rules I know.
19. As a player, I want to play roulette with bets on red or black, odd or even, and a single number, so that I can choose between safe and long-shot bets.
20. As a player, I want to see the cards dealt and the wheel result, so that the outcome is shown and not just a number.
21. As a player, I want gigs and automation to keep running while I am in the casino, so that gambling is a side activity.
22. As a player, I want casino winnings and losses kept out of my "money earned" stat and shown as their own stat, so that the stats are honest.

### Room stage

23. As a player, I want the bedroom drawn as real pixel art, with a recognisable bed, desk, computer, window and character, so that it no longer looks like cubes.
24. As a player, I want each equipment and lifestyle purchase to appear in the room as a recognisable object, so that my purchases are visible.
25. As a player, I want to see the character working and agents represented in the room, so that the room is alive.

### Office stage

26. As a player, I want the view to be an office that starts nearly empty, so that it can fill up.
27. As a player, I want to hire employees for each gig, with each hire costing more than the last, so that I always have something to scale.
28. As a player, I want hired employees to appear at desks in the office, so that I can see the company grow.
29. As a player, I want the Office stage's ladder to read like a startup's rise (funding rounds ending in the IPO), so that the stage goal is the IPO.

### World stage

30. As a player, I want the view to be a pixel-art world map, so that the scale has visibly changed.
31. As a player, I want to open markets on the map by buying them, so that I expand globally.
32. As a player, I want to buy offices in each open market, shown on the map, so that I can see where the company is.
33. As a player, I want global upgrades that raise what markets pay and how fast, so that this stage has skills and equipment too.

### Design and layout

34. As a player, I want one consistent pixel-art look across all stages and panels, so that the game feels designed.
35. As a player, I want a pixel font for headings and numbers that stays readable, so that the look is retro without costing legibility.
36. As a player, I want every purchasable thing to have a drawn icon, so that I can recognise items at a glance.
37. As a player on a wide screen, I want the view on one side and the things to buy in a panel beside it, so that I never scroll past the view to buy something.
38. As a player, I want the side panel sorted into tabs (Gigs, Automation, Upgrades, Lifestyle), so that I can find things.
39. As a player, I want a tab to show a marker when something in it is affordable, so that I know where to look.
40. As a player, I want money, income per second and progress to the stage goal always visible in a top bar, so that the key numbers are never hidden.
41. As a player on a phone, I want the same game with the panel below the view as a tabbed sheet, so that it still works one-handed.
42. As a player, I want feedback when I earn or buy (a floating "+$", a button press, a short flash), so that actions feel good.
43. As a player, I want reduced motion respected, so that the game is comfortable if I have that setting on.

### Saving

44. As a player, I want my stage and everything in it saved and restored, so that I can play in short sessions.
45. As a returning version-one player, I want my old save replaced by a new game without errors, so that the game never opens broken.
46. As a player, I want offline earnings to include passive income from finished stages, so that time away pays for everything I built.

### Author

47. As the author, I want each stage's numbers and names in its own data table, so that a stage can be tuned without touching the others.
48. As the author, I want the art of each stage kept in its own files, so that better art can replace it later without touching the rules.
49. As the author, I want a simulated playthrough of all four stages, so that pacing is tuned before I play.

## Implementation Decisions

### Rules

- **One loop, four tables.** The rules module is generalised from one balance table to a game balance holding an ordered list of stage balances. Each stage balance has the same shape the bedroom has today: gigs, automation cost growth, skills, an equipment ladder and a lifestyle ladder whose last item is the stage goal. The engine keeps its current names (gig, agent, skill, equipment, lifestyle); each stage balance carries display labels for what the player sees (for example the Office stage labels its automation "Employees").
- **Stage state.** Game state holds the current stage and that stage's state (what today's state holds). State from finished stages is not kept, except the passive income they left.
- **Advancing.** Buying the last lifestyle item of a stage that has a next stage subtracts its price, adds the stage's automation income per second at that moment to passive income, resets stage state, and sets the current stage to the next. The UI is told a stage change happened so it can show a transition. Buying the last lifestyle item of the last stage completes the game and shows the end screen, as today.
- **Passive income.** Paid continuously by `advance` and by offline credit, counted in money earned, shown inside income per second.
- **No going back.** A finished stage cannot be revisited.
- **Casino money.** The rules module gets one action that applies a casino result (a signed amount, never taking money below zero) and tracks casino net in the stats separately from money earned. The rules module stays free of randomness.
- **Save.** The save version is bumped. A version-one save is discarded for a new game, as the existing rule says.
- **Tests** keep using their own small fixed balance, now with two short stages.

### Casino

- A self-contained module: pure functions for blackjack and roulette that take their randomness as an input (a shuffled deck, a wheel number), plus a window component. It talks to the game only through the casino-result action and the current money.
- Blackjack: one deck reshuffled every hand, hit and stand only, dealer draws to 16 and stands on all 17s, natural pays 3:2, tie returns the bet.
- Roulette: single-zero wheel; bets on red/black and odd/even pay 1:1, a single number pays 35:1; zero loses the even-money bets.
- Bets: any whole amount from 1 up to the money in hand, with quick buttons (10%, 50%, all in).

### Layout and design system

- **Shell.** A top bar (money, income per second, stage name, progress to the stage goal), the stage's view, and a side panel with tabs: Gigs, Automation, Upgrades (skills and equipment), Lifestyle. Tab titles use the stage's labels. A tab shows a marker when it holds something affordable.
- **Landscape first.** At wide widths the view is on the left and the panel on the right at a fixed comfortable width, each scrolling on its own. At narrow widths the view sits on top and the panel becomes a tabbed sheet below. This reverses version one's portrait-first choice, at the author's request.
- **Design tokens.** One palette, spacing scale, border and shadow style defined once and used everywhere. Panels and buttons have a pixel-art frame (hard edges, a 2–3 tone bevel, no blur). A pixel font for headings, labels and numbers, bundled with the app (no font fetched from another site at runtime); body text may use a clean readable face if the pixel font is too dense at small sizes.
- **Feedback.** A floating "+$" on gig completion, a press state on every button, a brief highlight when something becomes affordable, a transition between stages. All motion honours the reduced-motion setting.
- **Art.** All scene art is authored pixel art drawn at low resolution and scaled up with nearest-neighbour so pixels stay crisp. Sprites are data in the stage's own files (pixel grids with a palette, or equivalent), drawn through PixiJS. Objects must be recognisable as what they are. Isometric for the Room and Office; a flat front view for the Screen (it is a monitor); a flat map for the World.
- **Icons.** Small pixel icons for gigs, skills, equipment and lifestyle items, in the same palette.

### Code layout (so stages can be built in parallel)

- Shared code: the rules module, the shell, the design system, and a stage registry that maps each stage id to its balance, its view component and its icons.
- One folder per stage holding everything specific to it: its balance table (numbers, names, labels), its view, its sprites and icons. A stage is added or changed by editing only its folder.
- The casino lives in its own folder with a fixed entry point (a window component taking the current money and a callback for the result). The Screen stage imports it from there.
- The foundation ticket creates all four stage folders and the casino folder with working placeholders, so every later ticket only edits its own folder. A later ticket that needs a change in shared code makes the smallest change it can and reports it.

### Claude in the game

- Claude is referred to by name, in text, as the assistant the character uses. The app icon and window are original pixel art in the game's own style: no Anthropic logo, no copy of the real product's interface.

### Stage content (starting point; names are finalised in the last ticket)

- **Screen.** Gigs: five microtasks (summarise a PDF, rewrite an email, fix a spreadsheet formula, write product descriptions, build a landing page). Automation: saved prompts that re-run a gig. Skills: online courses. Equipment: software and connection upgrades. Lifestyle ladder: small comforts around the laptop, ending in the stage goal "Set up a real desk".
- **Room.** Version one's content: client gigs, agents, skills, equipment, lifestyle. Stage goal: "Rent an office".
- **Office.** Gigs: contracts (pilot projects, subscriptions, enterprise deals). Automation: employees. Skills: company capabilities (sales playbook, engineering culture, brand). Equipment: office infrastructure. Lifestyle ladder: funding rounds, ending in the stage goal "IPO".
- **World.** Gigs: five markets. Automation: offices per market. Skills: global programmes. Equipment: infrastructure (data centres). Lifestyle ladder: landmarks of a global company, ending in the final stage goal.

### Pacing

- Target: 10–20 minutes per stage for a first playthrough, about an hour in all, with no wait between purchases longer than about two minutes. Tuned by a simulated playthrough in the last ticket.

## Testing Decisions

- **Rules seam** stays the one place rules are tested: create a game, apply actions, advance time, assert on what a player could observe. New coverage: advancing a stage, money and passive income carried over, stage state reset, offline credit including passive income, the casino-result action and its stat, save round-trip across a stage change, version-one save discarded.
- **Casino seam**: the pure blackjack and roulette functions, tested with fixed decks and wheel numbers (naturals, busts, ties, dealer drawing to 17, each roulette bet's payout, zero).
- **Not tested automatically**: views, sprites, layout. They are checked by looking: each stage ticket checks its own view in the browser at a wide and a narrow width, and the Main session checks the merged game.
- **Prior art**: the existing rules tests and their fixed balance table.

## Out of Scope

- Sound and music.
- Revisiting finished stages; prestige or reset-for-bonus.
- A second currency.
- Monetisation, accounts, cloud saves, analytics.
- Real-money anything: the casino uses in-game money only.
- Art from an artist or an image-generation tool; the art is authored in code for now and kept replaceable.
- Languages other than English.
- Native mobile or Steam packaging.

## Further Notes

- The public site keeps running version one until the author approves a deploy.
- The biggest risk is visual quality: pixel art authored in code has a ceiling. Each stage ticket must look at its own result in the browser and iterate; the Main session reviews screenshots before merging.
