# 02: Rules for the five new signature mechanics

**What to build:** The rules of the five new signature mechanics, each active only in its own stage, with all numbers in the balance table. No stage view is changed here; each mechanic gets a minimal plain control in the side panel so it can be tried in the browser, and tickets 04–08 replace those with proper controls near the view.

- **Thread** (Room): posting doubles all income for 30 seconds, then a cooldown runs before the next post.
- **Performance review** (Rat Race): every 3 minutes of stage play time. The grade (Needs improvement, Meets expectations, Exceeds expectations) comes from projects finished by hand since the last review; the bonus is 30, 60 or 120 seconds of current income. A review waits to be acknowledged and never takes money away.
- **Funding round** (Office): an offer becomes available on an interval, stays for a limited time, and pays several minutes of current income when accepted. An ignored offer expires with no penalty.
- **Headline** (World): on an interval, one entered market gets a short boost or a short freeze, chosen from the game's seed. A freeze can be ended early by paying a price shown beforehand.
- **Anomaly** (Universe): on an interval, an anomaly is available for a short time; claiming it pays a large multiple of current income. A missed one vanishes with no penalty.

Time away: none of these progress while the game is closed. Windows, offers, headlines and anomalies are paused or cleared on return, and at most one review is pending.

Note on words: the Office stage's lifestyle ladder currently uses funding-round names. "Funding round" now means the signature mechanic (see `CONTEXT.md`); ticket 06 renames the ladder steps.

**Blocked by:** 01

**Status:** ready-for-agent

**Model:** Opus 5.5, medium effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 19–24, 32–34, 41–43, 45–47, 49–51, 54)

- [ ] Each mechanic is state plus actions in the rules module and does nothing outside its stage
- [ ] Every interval, duration, multiplier, threshold and price is in the balance table
- [ ] The stage contract lets a stage declare its signature mechanic, and a stage view receives the mechanic's state and a way to trigger it
- [ ] What the panels read includes: thread active and cooldown remaining; time to next review and the hand-finished count each grade needs; the current offer and its remaining time; the active headline, its market and the lobbying price; the current anomaly and its remaining time
- [ ] Chance comes only from the stored seed; a test shows the same seed and actions give the same headlines
- [ ] Offline time does not advance any mechanic; at most one review is pending on return
- [ ] Each mechanic is tested through the rules module's interface, including expiry, cooldown and the offline rule
- [ ] A minimal working control per mechanic exists in the side panel
- [ ] This ticket owns the rules module and the stage types. It does not touch stage view folders
