# 10: Final balance and satire pass

**What to build:** The tuned balance table from ticket 01 replaces the starting numbers in the real game, and the placeholder names of gigs, skills, equipment and lifestyle items are replaced with jokes about AI hustle culture. A real playthrough is checked against the 15-30 minute target.

**Blocked by:** 01, 05, 06, 07

**Status:** done

Spec: `.scratch/bedroom-stage/spec.md`

- [x] The game's balance table matches the one accepted in ticket 01
- [x] Every gig, skill, equipment and lifestyle item has a final name in the game's satirical voice, in English
- [x] A playthrough from a new game reaches the end screen in 15-30 minutes
- [x] The rules module's tests still pass unchanged, since they use their own balance table

## Answer

Done on 2026-11-16. The author approved the numbers and the names.

**Balance.** `src/rules/balance.ts` already held exactly the ticket 01 table: gigs, agent cost growth, skills, the equipment ladder and the lifestyle ladder, tap strength and the offline cap. No number changed. The same simulated player as in ticket 01 was re-run against the real rules module, with every system in place and money paid in lumps on each completion: `node --experimental-strip-types prototype/economy/play-real.ts` (add `--log` for every purchase).

| Taps per second | Stage complete | Longest wait |
| --- | --- | --- |
| 0 | 20:13 | 2:01 |
| 1 | 19:18 | 1:58 |
| 2 | 18:35 | 1:53 (final save for the co-working desk) |
| 4 | 17:09 | 1:53 |

One difference from the rules in ticket 01: in the game a tap is 0.5 s of sped-up work, so equipment also makes taps stronger. This changes the total by about half a minute. The author kept it.

The playthrough was checked by this simulation, which drives the real rules module. Nobody has played the full 15-30 minutes by hand.

**Names** (ids unchanged):

- Gigs: Write a "thought leadership" post; Generate a logo, bill it as branding; Give the corner shop a chatbot; Rename a spreadsheet "AI pipeline"; Ship a wrapper app, call it a platform.
- Skills: Prompt whispering (was Prompting), Vibe coding (was Coding), Personal brand (was Sales).
- Equipment: RGB keyboard (it's faster); Second monitor for dashboards; Laptop with "AI" on the box; GPU from a retired crypto bro; Liquid-cooled rig that heats the room.
- Lifestyle: Gaming chair (it's ergonomic); Espresso machine (business expense); Standing desk (used sitting); A plant that is still alive; Rent a co-working desk.

**Scene.** The plant now stands by the window, between the GPU and the bed. The espresso table now stands on the right of the floor, in front of the standing desk. Every owned item is visible.
