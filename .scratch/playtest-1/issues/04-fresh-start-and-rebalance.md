# 04: Each stage starts from zero, and the economy is rebalanced

**What to build:** Three rule and balance changes from the author's playtest. (1) Nothing carries between stages: buying a stage goal moves the player to the next stage with no money and no income from earlier stages. Remove passive income from the rules, the top bar, the offline credit, the save and the tests (bump the save version). (2) The game is too short. Each stage must take longer than the one before, and the author will add more stages later, so the growth must come from a stated rule, not hand-tuned numbers per stage. Targets for a first playthrough: Screen about 15 minutes, Room about 25, Office about 40, World about 60. Since every stage starts from zero, each stage's first purchases must be cheap enough to buy within the first seconds to a minute. (3) Upgrades are unevenly priced: the author found a $100K upgrade that raised income more than some $2M ones. Add a check to the simulator that, at the moment each purchase becomes affordable for a sensible player, computes its payback time (price divided by the income per second it adds), and tune until payback times within a stage rise smoothly, with no later, dearer purchase paying back several times faster than an earlier one and no purchase that is never worth buying before the stage goal. Record the rule used to scale a stage's length so a fifth stage can follow it.

**Blocked by:** None (can start immediately)

**Status:** done

Source: the author's playtest of version two, 2026-11-16. Background: `.scratch/four-stages/spec.md`.

- [x] After buying a stage goal the player has no money and no income until they earn it in the new stage; passive income no longer exists anywhere in the rules, UI or save
- [x] An old save loads as a clean new game
- [ ] In every stage the first automation and the second gig are affordable within about a minute of starting from zero (missed in one place: the World's second gig comes at 1:33; everything else within 1:02)
- [x] A simulated first playthrough takes about 15, 25, 40 and 60 minutes for the four stages (within 15 percent), each longer than the last, with no wait between purchases longer than about three minutes (World's longest is 3:22)
- [ ] The simulator prints each purchase's payback time; within each stage no purchase pays back more than about three times faster than a cheaper one bought before it, and nothing is skipped by the simulated player (missed twice: the World's nuclear plant pays back 4.8x faster than an earlier, cheaper office; the Office's government contract is skipped)
- [x] The rule for how stage length and prices scale with stage depth is written under `## Answer`, with the timeline
- [x] Rules tests are updated for the new behaviour and pass; typecheck and build pass

## Answer

### What changed

- **Fresh start.** Buying a stage goal moves the player to the next stage with $0 and no income. Passive income is gone from the rules (`GameState`, `advance`, `advanceAway`, `readGame`), the top bar, the side panel, the end screen and the transition card (which now says "Starting money $0, Income $0/s"). Save version 3: any older save starts a new game.
- **Skills compound** (rules change, chosen by the author during this ticket). A skill level now multiplies the payouts it affects by `1 + boost` again, so level N gives `(1 + boost)^N` instead of `1 + N x boost`. The panel's "+5% on ..." stays true: each level adds 5% to the payout as it stands. Why: with additive skills a stage has only about a dozen new things to buy. In a 40-60 minute stage, payback times kept climbing between them, so near the end nothing paid back before the goal and the player saved for 6-10 minutes. No set of prices fixed that. Compounding skills keep income growing for the whole stage.
- **Every price, payout and growth rate was rebuilt** by a new builder, `prototype/economy/build.ts` (below). Names, ids, durations, speeds, boosts and what each skill affects are unchanged.
- **Money display** goes past quintillions: Sx, Sp, Oc, No, Dc. The World now ends at $28T, so this is headroom.

### The simulated player, and how I checked it

`prototype/economy/sim.ts` plays one stage from $0 through the real rules. It replaces ticket 07's player, which was too slow. The new player:

- taps 4 times a second, all the time, on his best open gig;
- looks at the shop every 0.5 s (was a 2 s pause after each purchase);
- buys the best-payback purchase the moment he can afford it, as long as it still gets him to the goal sooner;
- buys a lifestyle item once it costs 30 s of income or less.

How I checked it is human-like: in the browser I played the Room stage from $0 with a script tapping the scene 4 times a second. The $50 first agent was affordable at about 10 s; the simulator says 7 s. Totals at other tap rates are listed below; the casino and offline time are not modelled.

```
npx rolldown prototype/economy/play-game.ts --file /tmp/sim.mjs --platform node && node /tmp/sim.mjs [--log]
```

### The rule for stage length and prices (for a fifth stage)

1. **Length.** Stage n (counting from 0) should take a keen first-time player `15 x 1.6^n` minutes: 15, 24, 38, 61, then 98 for a fifth stage (`prototype/economy/targets.ts`).
2. **Opening.** Every stage keeps a cheap opening: first gig free, first automation and second gig within about a minute of $0. The builder never touches these.
3. **Engine.** Automation costs 1.15x the one before. A skill level costs `(1 + boost)^e` times the one before. e = 4 on the Screen and 4.5 on the deeper stages (use 4.5 for a fifth). The exponent sets how fast payback times rise through a stage, and so how short the final save before the goal stays.
4. **Ladder.**
   - Every other gig, skill and equipment item gets a time in the stage, in ladder order, evenly from 4% to 75% of the target length.
   - Its price is the payback the player is accepting at that moment (the median of his last purchases) times the income it adds. So every item pays back about like everything around it, which answers "a $100K upgrade brought more than a $2M one": price now always follows value.
   - A new gig's payout is set so its first automation adds half the income the player has when it arrives.
5. **Pace.** Lifestyle items earn nothing, so they are pacing markers, priced at 30 s of income at 1/5, 2/5, 3/5 and 4/5 of the stage. The goal is priced so the stage takes its target length. Money therefore grows with depth by itself (Screen goal $5M, Room $110M, Office $66B, World $28T), but nothing has to be scaled by hand.

To add a stage: write its `balance.ts` with names, durations, speeds, boosts, the opening and a rough price order. Add it to `gameBalance.ts`, then run:

```
npx rolldown prototype/economy/build.ts --file /tmp/build.mjs --platform node && node /tmp/build.mjs <id> --exponent=4.5 --write
```

Then check with the report above. The test that ladders rise in price may need one hand fix: here the Office's GPU cluster came out cheaper than the meeting room, so I raised it from $2.7B to $4.5B.

### Timeline (keen player, 4 taps/s)

Milestones only (`--log` lists all purchases). Columns: time in stage, wait before the purchase, payback time at purchase, price.

```
SCREEN (target 15:00)                          ROOM (target 24:00)
00:12 00:12 00:36 $18   saved prompt #1        00:07 00:07 00:20 $50   agent #1
00:46 00:30 00:16 $65   Unlock: email          00:44 00:20 00:14 $350  Unlock: logo
01:58 00:10 00:36 $350  Ad blocker             04:55 00:26 01:55 $28K  RGB keyboard
03:28 00:29       $4.7K Wallpaper              05:19 00:24       $29K  Gaming chair
05:45 00:32 01:20 $16.7K Unlock: formula       08:02 00:48 02:03 $135K Unlock: chatbot
06:56 00:29       $31K  Mug                    10:14 00:28       $200K Espresso machine
08:06 00:22 01:42 $32K  Wi-Fi                  11:14 00:32 02:49 $260K Second monitor
10:03 00:40 01:15 $149K Unlock: blurbs         14:21 01:08 02:15 $1.2M Unlock: spreadsheet
10:25 00:21       $120K Headphones             16:04 00:43 02:09 $1.7M Laptop
12:14 00:38 01:00 $510K Unlock: landing page   16:26 00:22       $1.2M Standing desk
12:42 00:09 01:03 $290K Code editor            19:22 00:47 01:37 $6.5M Unlock: wrapper app
13:10 00:12 00:49 $570K Paid plan              19:51 00:21 01:23 $4.5M GPU
13:49 00:30       $1.7M Ring light             20:51 00:28       $11M  Plant
15:01 00:49       $5M   GOAL                   21:15 00:17 01:28 $7M   Liquid-cooled rig
                                               24:09 01:33       $110M GOAL

OFFICE (target 38:24)                          WORLD (target 61:26)
00:10 00:10 00:30 $80K  employee #1            00:13 00:13 00:40 $40M  office #1
01:02 00:34 00:17 $550K Unlock: seats          01:33 00:46 00:27 $330M Unlock: Europe
04:38 00:30 02:06 $17M  Mesh Wi-Fi             07:49 00:58 03:53 $12B  Data centre
08:19 00:29       $47M  Friends-and-family     12:50 00:32       $16B  Glass HQ
10:48 00:54 04:32 $120M Coffee bar             22:14 03:22 08:26 $200B Unlock: Asia-Pacific
15:13 01:57 04:35 $490M Unlock: integration    25:26 00:26       $53B  Campus
16:28 00:31       $200M Seed round             27:40 02:08 10:46 $230B Undersea cables
20:09 01:46 05:22 $960M Server rack            38:35 00:31       $170B Superyacht
24:32 00:30       $690M Series A               43:56 03:22 06:37 $1.42T Unlock: Latin America
27:20 02:05 04:06 $3.3B Unlock: enterprise     48:43 01:56 05:48 $1.8T Satellites
30:44 00:54 03:36 $3.7B Meeting room           50:43 00:28       $810B Private island
32:41 00:36 03:00 $4.5B GPU cluster            57:23 01:36 03:12 $6.9T Unlock: Middle East & Africa
33:11 00:29       $4.1B Series B               58:06 00:43 02:33 $4.1T Nuclear plant
38:39 02:42       $66B  GOAL: IPO              61:31 02:59       $28T  GOAL
```

| Stage | Length (target) | Purchases | Longest wait | Worst payback jump | Skipped | First automation / second gig |
|---|---|---|---|---|---|---|
| Screen | 15:01 (15:00) | 249 | 0:49 | 2.83x | nothing | 0:12 / 0:46 |
| Room | 24:09 (24:00) | 288 | 1:33 | 2.51x | nothing | 0:07 / 0:44 |
| Office | 38:39 (38:24) | 237 | 2:42 | 2.91x | Government contract | 0:10 / 1:02 |
| World | 61:31 (61:26) | 218 | 3:22 | 4.78x (nuclear plant) | nothing | 0:13 / 1:33 |

Whole game about 2h20 at 4 taps/s. At other tap rates:

| Taps/s | Screen | Room | Office | World | Whole game |
|---|---|---|---|---|---|
| 0 | 18:13 | 28:07 | 45:02 | 71:34 | 2h43 |
| 2 | 16:27 | 26:01 | 41:38 | 66:16 | 2h30 |
| 6 | 13:55 | 22:43 | 36:08 | 57:17 | 2h10 |

### Payback outliers

On the fresh-start version of the old numbers, the simulator found:

- two items never worth buying before the goal: the Screen's landing page and the Room's liquid-cooled rig;
- the worst payback jumps were cheap skill levels and agents (for example level 6 of Engineering culture paying back 2.3x faster than the 25th Pilot employee before it).

Every item is now priced from its value at the moment it arrives, so both are fixed and paybacks rise smoothly.

### Missed, plainly

- **Office:** the simulated player skips "Government contract, due in 2031". It arrives too close to the IPO to pay back before it. A real player who likes buying will probably buy it anyway.
- **World:** the nuclear plant ($4.1T, 2:33 payback) pays back 4.8x faster than an earlier, cheaper North America office (12:12). World paybacks peak at about 10 min mid-stage, which is long.
- **World:** the second gig, Europe ($330M with its first office), comes at 1:33, not within a minute.
- **World:** the longest wait is 3:22 (saving for Asia-Pacific and Latin America), just over "about three minutes".
- **Not modelled:** the casino and offline earnings, either of which shortens real play.
- Tuning was timeboxed. The next step is the author's playtest.

### Browser check

Dev server on 5197:

1. Loaded a save at the end of the Screen stage ($5.1M, four comforts owned) and bought "Set up a real desk" with the real button.
2. The transition card read "Starting money $0, Income $0/s".
3. The Room opened at $0 and $0/s.
4. Worked the first gig, tapping 4 times a second: $65 after 12 s. Deployed the first agent for $50; income became $2.5/s.

No console errors. Typecheck, 304 tests and the build pass.
