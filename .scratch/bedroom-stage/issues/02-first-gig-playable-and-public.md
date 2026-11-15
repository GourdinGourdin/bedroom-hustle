# 02: First gig, playable and public

**What to build:** The whole skeleton end to end, as thin as possible. The player opens a public link on a phone or desktop, sees a placeholder isometric bedroom with the character at his desk above a panel showing the first gig. Starting the gig fills a timer bar; tapping speeds it up; finishing adds money; the gig repeats on its own. Sets up the stack from ADR 0001: the rules module (create game, apply action, advance time, read state) with its balance table, the React panel, the PixiJS scene as a read-only view, and the test runner. Putting it on a free static host needs the author to create or sign in to a hosting account.

**Blocked by:** None (can start immediately)

**Status:** done

Spec: `.scratch/bedroom-stage/spec.md`

- [x] The first gig is available with no purchase and starts with one tap
- [x] A progress bar shows the gig advancing; tapping visibly speeds it up
- [x] Money increases by the gig's payout when the bar completes, and the gig restarts automatically
- [x] Money is shown in short form (1.2K, 3.4M)
- [x] A placeholder isometric room with the character is drawn above the panel, in a portrait layout that also works in a desktop window
- [x] The rules module has no clocks, timers, randomness or browser APIs; time enters only through advance
- [x] Tests drive the rules module through its interface with their own small fixed balance table, and pass
- [x] The game is reachable at a public link

## Comments

- 2026-11-16: Implemented. Public link: https://bedroom-hustle.vercel.app (Vercel project `bedroom-hustle`, deployed with `vercel deploy --prod`). The first gig uses the tuned numbers from `prototype/economy/balance.mjs`. Not handled yet: a gig duration of 0 in the balance table would break money (no table validation).
