# 09: Sound effects and mute

**What to build:** The game has short sound effects generated in the browser (no audio files): a gig paying, a purchase, a milestone, a stage change, a casino win and loss, and a performance review result. A mute button sits in the top bar and the choice is remembered between visits, stored apart from the game save. No sound plays before the player's first tap or click. When many gigs finish close together, gig-paid sounds are limited so the late game is not a wall of noise.

**Blocked by:** 02, 03

**Status:** ready-for-agent

**Model:** Opus 5.5, medium effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 75–79)

- [ ] One sound module exposes named effects; all are generated with the Web Audio API
- [ ] Each event listed above plays its effect; effects are short, pleasant and clearly different from each other
- [ ] A mute button in the top bar silences everything; the setting survives a reload and a save reset
- [ ] Audio starts only after the first user gesture; no console warnings about blocked audio
- [ ] Gig-paid sounds are rate limited
- [ ] Checked by ear in the browser across at least the Screen and one 3D stage
- [ ] This ticket owns the sound module, the mute button and the places in the shell where effects are triggered. It does not touch stage view folders
