# 02: Screen: movable windows and icons, a real casino logo, double and split

**What to build:** On the Screen stage the player can drag the Claude window and the desktop icons around the desktop, like a real computer. Positions stay inside the desktop area, are remembered between visits, and never let a window be lost off-screen (a sensible reset if the layout no longer fits, for example after resizing to a phone). Dragging must not trigger a click on release. The casino's desktop icon and its window header get a realistic, polished logo (chips, cards or a roulette wheel, rendered with depth, gradients and highlights; authored in code). Blackjack gains **double down** (double the bet, take exactly one card, then stand) and **split** (when the first two cards have the same rank: two hands each with the original bet, played in turn), following common casino rules, with clear buttons shown only when the move is allowed and affordable.

**Blocked by:** None (can start immediately)

**Status:** done

**Model:** Opus 5.5, high effort

Owner's words: "we should be able to move around the claude tab and the other logos on the desk screen around"; "do a better logo, realistic for the casino. also for the casino, add the possibility to double and split on blackjack." Screenshot: `.scratch/playtest-2/screenshots/screen-claude-minimised.png`.

- [x] The Claude window (open or minimised) and every desktop icon can be dragged and stay where dropped, after a reload too
- [x] Nothing can be dragged out of reach; a broken layout resets cleanly; touch dragging works on a phone
- [x] A drag never counts as a click; a plain click still opens or works as before
- [x] The casino icon and header show the new realistic logo; it reads clearly at icon size
- [x] Double down and split work per common rules (split only on a pair, one split per hand is enough, split aces get one card each, double allowed on the first two cards of a hand including after a split); the payout of each hand is settled separately; the money check covers the extra bet
- [x] Blackjack rules are tested through its own pure module with injected randomness, as the existing casino tests do
- [x] Checked in the browser at 1280×800 and phone width
- [x] This ticket owns `src/stages/screen/` and `src/casino/`

## Comments

Built on branch `claude/p2-02-screen-casino-b50c78`.

- **Dragging:** `src/stages/screen/layout.ts` (pure, tested in `layout.test.ts`) and `useDesktopDrag.ts`. Items stay in their normal place in the page and are shifted with the CSS `translate` property, so a drag never re-renders the game. Draggable: every desktop icon, the Claude window by its title bar (open and minimised keep separate positions), and the casino window by its title bar. Positions are saved on drop under their own key `ai-game.screen-desktop` (never the game save), checked entry by entry on load, and kept fully on the desktop on every render and resize. An item too big for the desktop goes back where it starts. Phone width (520 px and under, same as the stylesheet) keeps its own layout; there the icons move only up and down their column so they can't be lost behind the window. Right-click on the empty desktop gives "Tidy up desktop", which puts everything back.
- **Drag is not a click:** a press becomes a drag after 4 px (mouse) or 8 px (finger); the click that follows a drop is swallowed. A plain click on an icon still selects and opens it; a plain click on the Claude title bar still works the gig (on release).
- **Logo:** `src/casino/CasinoLogo.tsx`, an SVG drawn in code (felt tile, gold rim, ace of spades and ace of hearts fanned, a tilted red chip with edge inserts, shine and shadows). Used on the desktop icon, the taskbar button and the casino window's title bar. Iterated three times from pixel-accurate renders at 44 px and 20 px.
- **Blackjack:** `src/casino/blackjack.ts` now plays a round with one or two hands: `dealRound`, `hit`, `stand`, `double`, `split`, `finishRound`, `settle`, with `canDouble` / `canSplit`. Split only on two cards of the same rank, once per round; split aces get one card each; a two-card 21 after a split pays 1:1; double on any hand's first two cards, including after a split; the dealer does not draw when every hand is bust; each hand is settled on its own bet. The money check (`canAddStake` in `bet.ts`) requires the money to cover every stake on the table; `liveStake` shares the money left between them if the player spends mid-round. The Double and Split buttons show only when the move is allowed and affordable, with the extra stake under the name. A doubled card is laid sideways; split hands sit side by side, the one being played ringed in gold, each with its own result tag.
- No rules change was needed: the casino still reports one signed amount per round.
- Checked in the browser at 1280x800 and 375x812 (mouse drags, simulated touch drags, reload, corrupt and off-screen saved positions, tidy up, split and double rounds, all-in hides Double and Split). No console errors.
- Not changed, worth a look: on a phone the casino window's scrolling body is only about 160 px tall, so the table needs scrolling; that predates this ticket.
