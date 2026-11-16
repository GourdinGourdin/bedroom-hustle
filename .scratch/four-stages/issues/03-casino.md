# 03: Casino: blackjack and roulette

**What to build:** The casino window becomes real, behind the entry point the foundation fixed. The player picks a bet up to the money in hand (with 10%, 50% and all-in buttons) and plays blackjack or roulette. Blackjack: one deck reshuffled each hand, hit and stand, dealer draws to 16 and stands on all 17s, natural pays 3:2, tie returns the bet. Roulette: single-zero wheel, bets on red/black and odd/even at 1:1 and a single number at 35:1. Cards and the wheel result are drawn in the game's pixel-art style. The game logic is pure functions that take their randomness as input; the window supplies it. Results reach the game only through the casino-result action.

**Blocked by:** 01

**Status:** ready-for-agent

Spec: `.scratch/four-stages/spec.md`

- [ ] The player can set a bet from 1 up to their money, and cannot bet more than they have
- [ ] A blackjack hand can be played to a result with hit and stand, and the money changes by the right amount for a natural, win, tie, loss and bust
- [ ] A roulette spin can be played on red/black, odd/even or a single number, and the money changes by the right amount, with zero losing the even-money bets
- [ ] Cards dealt and the wheel result are shown as pixel art, with a short reveal that honours reduced motion
- [ ] Casino results change the casino net stat and not money earned
- [ ] Blackjack and roulette logic is tested with fixed decks and wheel numbers: natural, bust, tie, dealer drawing to 17, every roulette payout and zero
- [ ] Only the casino folder is changed, apart from any small shared change listed in the report
