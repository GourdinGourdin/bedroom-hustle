# 01: Foundation: stage engine, shell and design system

**What to build:** The base every other ticket builds on. After this ticket the game plays through all four stages end to end with placeholder views: the rules module holds an ordered list of stage balances, buying a stage goal moves the player to the next stage with money and passive income carried over, and the save handles it. The UI is rebuilt as the shell from the spec (top bar, stage view, tabbed side panel beside the view on wide screens and below it on narrow ones) in the new pixel-art design system (palette, bundled pixel font, framed panels and buttons, feedback on earning and buying, stage transition). The code is laid out so stages can be built in parallel: a stage registry, one folder per stage (Screen, Room, Office, World) each with a working placeholder balance, view and icons, and a casino folder with a placeholder window behind its fixed entry point. Version one's bedroom content and scene move into the Room stage's folder unchanged in substance.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Spec: `.scratch/four-stages/spec.md`

- [ ] A new game starts on the Screen stage and can be played through Screen, Room, Office and World to the end screen, with placeholder content and views
- [ ] Buying a stage goal subtracts its price, keeps the remaining money, adds the finished stage's automation income to passive income, resets stage state and shows a transition
- [ ] Passive income is paid by advance and by offline credit, counts in money earned and shows in income per second
- [ ] The rules module has an action that applies a casino result without taking money below zero, with casino net tracked as its own stat
- [ ] The save round-trips mid-stage and across a stage change; a version-one save gives a clean new game
- [ ] The top bar shows money, income per second, stage name and progress to the stage goal
- [ ] The side panel has tabs for Gigs, Automation, Upgrades and Lifestyle using the stage's labels, with a marker on tabs holding something affordable
- [ ] At wide widths the panel sits beside the view; at narrow widths it sits below; neither layout scrolls the page sideways
- [ ] Palette, spacing, frames and fonts are defined once as tokens and used by every component; the pixel font is bundled, not fetched at runtime
- [ ] Gig completion shows a floating +$; buttons have a press state; reduced motion is honoured
- [ ] Each stage folder and the casino folder has a README-free, obvious entry point; a short note in the ticket's Comments lists the exact files a stage ticket and the casino ticket are expected to edit and the interfaces they must keep
- [ ] Rules tests use a small fixed two-stage balance and pass; typecheck and build pass
