# 03: Casino: blackjack and roulette

**What to build:** The casino window becomes real, behind the entry point the foundation fixed. The player picks a bet up to the money in hand (with 10%, 50% and all-in buttons) and plays blackjack or roulette. Blackjack: one deck reshuffled each hand, hit and stand, dealer draws to 16 and stands on all 17s, natural pays 3:2, tie returns the bet. Roulette: single-zero wheel, bets on red/black and odd/even at 1:1 and a single number at 35:1. Cards and the wheel result are drawn in the game's pixel-art style. The game logic is pure functions that take their randomness as input; the window supplies it. Results reach the game only through the casino-result action.

**Blocked by:** 01

**Status:** done

Spec: `.scratch/four-stages/spec.md`

- [x] The player can set a bet from 1 up to their money, and cannot bet more than they have
- [x] A blackjack hand can be played to a result with hit and stand, and the money changes by the right amount for a natural, win, tie, loss and bust
- [x] A roulette spin can be played on red/black, odd/even or a single number, and the money changes by the right amount, with zero losing the even-money bets
- [x] Cards dealt and the wheel result are shown as pixel art, with a short reveal that honours reduced motion
- [x] Casino results change the casino net stat and not money earned
- [x] Blackjack and roulette logic is tested with fixed decks and wheel numbers: natural, bust, tie, dealer drawing to 17, every roulette payout and zero
- [x] Only the casino folder is changed, apart from any small shared change listed in the report

## Comments

### Casino hand-over (ticket 03)

- Files: `src/casino/` only. Logic: `blackjack.ts`, `roulette.ts`, `bet.ts` (pure, tested). UI: `CasinoWindow.tsx` (entry point, props unchanged), `BlackjackTable.tsx`, `RouletteTable.tsx`, `Wheel.tsx` (wheel drawn per pixel on a 96x96 canvas, scaled 2x or 3x), `parts.tsx` (card, chip pile, bet bar, result plaque, quips), `sprites.ts` (cards, card back, chips), `casino.css` (container queries on the window's own width).
- Bets: whole amounts from 1 to the money in hand; 10%, 50%, all in. Nothing is taken at the start of a game; one signed amount is reported at the end.
- Money dropping mid-game: the stake shrinks to the whole money left (`liveStake`), wins and losses alike, and a note says so. Closing the window mid-game settles it (a hand is stood, a spin is paid) and reports once.
- Checked in the browser at 1280x800 (the casino gets about 300px beside the Claude window) and at 375 wide, with and without reduced motion.
- For the Screen stage: the window works from ~300px; 420-480px looks best. At 375 the placeholder desktop gives windows ~200px of height, so the casino scrolls inside it.
- Seen in passing, not the casino's: at 375 the page is 415px wide (horizontal scroll) with the casino closed; it comes from the shell's top bar.
