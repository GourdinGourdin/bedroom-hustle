# 01: Screen stage fixes: roulette, spam pop-up, Claude window

**What to build:** Three things the author hit while playing the Screen stage. (1) Roulette is broken: after placing a bet the ball never rolls and the spin never resolves, so the player is stuck with no win or loss. Diagnose with `/diagnosing-bugs` in the real browser (not only with reduced motion on), fix it, and add a regression test at the highest seam that would have caught it. (2) The spam pop-up currently appears repeatedly and from the start. It must appear exactly once per game, not at the start (some minutes in, once the player has money worth losing), and if the player clicks all the way through it they lose all the money they hold; closing it early costs nothing. After that one appearance, whatever the player did, it never appears again, including after a reload. (3) The Claude window fills the desktop with text. The player must be able to minimise it to a compact strip that still shows the current gig and its progress and still takes taps, and restore it, so the desktop can be seen and used.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Source: the author's playtest of version two, 2026-11-16. Background: `.scratch/four-stages/spec.md`.

- [ ] A roulette spin placed in the browser with normal motion settings always resolves to a win or a loss and pays correctly; a regression test covers the cause
- [ ] Blackjack still works
- [ ] The spam pop-up does not appear at the start of a game and appears exactly once per game
- [ ] Clicking through the pop-up to its end sets the player's money to zero, and this is not counted as a casino loss or as money earned
- [ ] Dismissing the pop-up early costs nothing
- [ ] The pop-up never appears again after its one appearance, including after saving and reloading
- [ ] The Claude window can be minimised to a compact strip showing the current gig and progress, which still accepts taps, and restored
- [ ] Checked in the browser at 1280x800 and 375 wide
