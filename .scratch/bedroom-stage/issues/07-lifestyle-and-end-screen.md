# 07: Lifestyle and end screen

**What to build:** The player buys about five lifestyle items in order, each changing the room. The last is "Rent a co-working desk": buying it marks the stage complete and shows an end screen saying the next stage is coming soon, with stats (time played, money earned, gigs completed, agents owned). The player can dismiss it and keep playing with everything intact.

**Blocked by:** 04

**Status:** ready-for-agent

Spec: `.scratch/bedroom-stage/spec.md`

- [ ] Lifestyle items can only be bought in order, and each owned item is visible in the scene
- [ ] Buying the last item shows the end screen once
- [ ] The end screen shows time played, total money earned, gigs completed and agents owned
- [ ] Dismissing the end screen returns to the game with nothing lost
- [ ] Tests cover lifestyle order, stage completion and the stats through the rules module
