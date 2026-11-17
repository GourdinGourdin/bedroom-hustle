# 09: Sound effects and mute

**What to build:** The game has short sound effects generated in the browser (no audio files): a gig paying, a purchase, a milestone, a stage change, a casino win and loss, and a performance review result. A mute button sits in the top bar and the choice is remembered between visits, stored apart from the game save. No sound plays before the player's first tap or click. When many gigs finish close together, gig-paid sounds are limited so the late game is not a wall of noise.

**Blocked by:** 02, 03

**Status:** done, sound switched off (the owner found the effects unpleasant while test sessions ran; `SOUND_ENABLED` in `src/sound/sound.ts` is `false`, which plays nothing and hides the mute button; set it to `true` to bring sound back)

**Model:** Opus 5.5, medium effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 75–79)

- [x] One sound module exposes named effects; all are generated with the Web Audio API
- [x] Each event listed above plays its effect; effects are short, pleasant and clearly different from each other
- [x] A mute button in the top bar silences everything; the setting survives a reload and a save reset
- [x] Audio starts only after the first user gesture; no console warnings about blocked audio
- [x] Gig-paid sounds are rate limited
- [ ] Checked by ear in the browser across at least the Screen and one 3D stage (not done: the building session cannot hear; each event was checked to create and start its audio nodes on the Screen, Room and Rat Race stages)
- [x] This ticket owns the sound module, the mute button and the places in the shell where effects are triggered. It does not touch stage view folders

## Notes

- Built in `src/sound/`: `sound.ts` (the named effects, mute, first-gesture unlock), `events.ts` (what changed between two game views, and the rate limiter, unit tested), `useSoundEffects.ts` (the shell hook), `MuteButton.tsx`.
- Effects are triggered from the shell (`src/ui/App.tsx`) by watching the game view; no stage view folder or `src/casino/` was touched. The mute button sits in `src/ui/TopBar.tsx`, left of the menu.
- The mute choice is stored under `ai-game.muted`, apart from the save (`ai-game.save`).
- Rate limits: any gig paid plays at most 4 blips per 1.2 s, 110 ms apart; gigs paid only by automation play at most one blip every 2.5 s.
- A purchase that reaches a milestone plays the milestone only; the last lifestyle item plays the stage change only; a review plays one of three verdicts by grade (top, middle, lowest). A reset plays nothing.
- Tuning by ear: volumes and notes are all in `EFFECTS` in `src/sound/sound.ts`; overall loudness is `MASTER_VOLUME`.
