# 02: Screen: movable windows and icons, a real casino logo, double and split

**What to build:** On the Screen stage the player can drag the Claude window and the desktop icons around the desktop, like a real computer. Positions stay inside the desktop area, are remembered between visits, and never let a window be lost off-screen (a sensible reset if the layout no longer fits, for example after resizing to a phone). Dragging must not trigger a click on release. The casino's desktop icon and its window header get a realistic, polished logo (chips, cards or a roulette wheel, rendered with depth, gradients and highlights; authored in code). Blackjack gains **double down** (double the bet, take exactly one card, then stand) and **split** (when the first two cards have the same rank: two hands each with the original bet, played in turn), following common casino rules, with clear buttons shown only when the move is allowed and affordable.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Owner's words: "we should be able to move around the claude tab and the other logos on the desk screen around"; "do a better logo, realistic for the casino. also for the casino, add the possibility to double and split on blackjack." Screenshot: `.scratch/playtest-2/screenshots/screen-claude-minimised.png`.

- [ ] The Claude window (open or minimised) and every desktop icon can be dragged and stay where dropped, after a reload too
- [ ] Nothing can be dragged out of reach; a broken layout resets cleanly; touch dragging works on a phone
- [ ] A drag never counts as a click; a plain click still opens or works as before
- [ ] The casino icon and header show the new realistic logo; it reads clearly at icon size
- [ ] Double down and split work per common rules (split only on a pair, one split per hand is enough, split aces get one card each, double allowed on the first two cards of a hand including after a split); the payout of each hand is settled separately; the money check covers the extra bet
- [ ] Blackjack rules are tested through its own pure module with injected randomness, as the existing casino tests do
- [ ] Checked in the browser at 1280×800 and phone width
- [ ] This ticket owns `src/stages/screen/` and `src/casino/`
