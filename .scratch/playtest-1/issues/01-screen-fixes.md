# 01: Screen stage fixes: roulette, spam pop-up, Claude window

**What to build:** Three things the author hit while playing the Screen stage. (1) Roulette is broken: after placing a bet the ball never rolls and the spin never resolves, so the player is stuck with no win or loss. Diagnose with `/diagnosing-bugs` in the real browser (not only with reduced motion on), fix it, and add a regression test at the highest seam that would have caught it. (2) The spam pop-up currently appears repeatedly and from the start. It must appear exactly once per game, not at the start (some minutes in, once the player has money worth losing), and if the player clicks all the way through it they lose all the money they hold; closing it early costs nothing. After that one appearance, whatever the player did, it never appears again, including after a reload. (3) The Claude window fills the desktop with text. The player must be able to minimise it to a compact strip that still shows the current gig and its progress and still takes taps, and restore it, so the desktop can be seen and used.

**Blocked by:** None (can start immediately)

**Status:** done

Source: the author's playtest of version two, 2026-11-16. Background: `.scratch/four-stages/spec.md`.

- [x] A roulette spin placed in the browser with normal motion settings always resolves to a win or a loss and pays correctly; a regression test covers the cause
- [x] Blackjack still works
- [x] The spam pop-up does not appear at the start of a game and appears exactly once per game
- [x] Clicking through the pop-up to its end sets the player's money to zero, and this is not counted as a casino loss or as money earned
- [x] Dismissing the pop-up early costs nothing
- [x] The pop-up never appears again after its one appearance, including after saving and reloading
- [x] The Claude window can be minimised to a compact strip showing the current gig and progress, which still accepts taps, and restored
- [x] Checked in the browser at 1280x800 and 375 wide

## Comments

### Done (branch claude/p1-01-screen-fixes-971632)

- **Roulette root cause:** `RouletteTable` passed `spin={{ number, id }}`, a new object on every render, and the game re-renders every animation frame. `Wheel`'s spin effect depended on `spin`, so each frame it cancelled the animation and its fallback timer and restarted from t=0: the ball never landed. It only worked when frames stopped (hidden tab: the fallback timer fired) or with reduced motion (lands at once). Fix: the spin carries `startedAt`, the effect keys on the spin id, and `spinFrame()` measures time from the throw, so restarts cannot reset it. Regression test: `src/casino/wheel.test.ts`. No DOM test environment exists (adding jsdom was not allowed), so the test covers the timing seam, not the React re-render itself.
- **Spam pop-up:** `src/stages/screen/SpamPopup.tsx`, three steps (claim, "I am human", pay a fee of all your money) then a receipt. Appears once when `spamPopupDue()` (`src/stages/screen/spam.ts`): 4 minutes played and $200 in hand, not yet seen. It ignores the ad blocker ("got past your ad blocker"); the old repeating ad is gone.
- **Claude window:** a minimise button on the title bar (also the taskbar's Claude button) shrinks it to a strip at the bottom of the work area with the gig, payout and progress; the strip still takes taps. The choice is remembered per browser in localStorage.
- **Shared-file changes (`src/rules/rules.ts`):** `GameState.spamPopupSeen: boolean` (default `false` in `createGame`, older saves load as `false`); `GameView.spamPopupSeen` filled in `readGame`; actions `{ type: "spamPopupShown" }` (sets the flag) and `{ type: "spamPopupScam" }` (money to 0 if the flag is set; casinoNet and moneyEarned untouched). Tests: `describe("The spam pop-up")` at the end of `src/rules/rules.test.ts`.
