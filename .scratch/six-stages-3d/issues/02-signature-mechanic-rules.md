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

**Status:** done

**Model:** Opus 5.5, medium effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 19–24, 32–34, 41–43, 45–47, 49–51, 54)

- [x] Each mechanic is state plus actions in the rules module and does nothing outside its stage
- [x] Every interval, duration, multiplier, threshold and price is in the balance table
- [x] The stage contract lets a stage declare its signature mechanic, and a stage view receives the mechanic's state and a way to trigger it
- [x] What the panels read includes: thread active and cooldown remaining; time to next review and the hand-finished count each grade needs; the current offer and its remaining time; the active headline, its market and the lobbying price; the current anomaly and its remaining time
- [x] Chance comes only from the stored seed; a test shows the same seed and actions give the same headlines
- [x] Offline time does not advance any mechanic; at most one review is pending on return
- [x] Each mechanic is tested through the rules module's interface, including expiry, cooldown and the offline rule
- [x] A minimal working control per mechanic exists in the side panel
- [x] This ticket owns the rules module and the stage types. It does not touch stage view folders

## Comments

**Done (v3-02 session).** Interface for the stage tickets (04–08):

- **Declaring it.** A stage declares its mechanic in its balance: `balance.signature`, a `SignatureBalance` whose `kind` is `"casino"` (Screen), `"thread"` (Room), `"review"` (Rat Race), `"funding"` (Office), `"headline"` (World) or `"anomaly"` (Universe). Every interval, duration, multiplier, threshold and price is a field there (see `src/rules/rules.ts`). Numbers are first-pass; ticket 10 tunes them.
- **What a view receives.** `StageViewProps` gains `signature: SignatureView | null` (same as `view.signature`) and `triggerSignature: () => void`. Narrow `signature` by `kind`. Every kind carries `trigger`: the action that triggers it now, or `null` when it cannot be triggered; `triggerSignature()` sends it, and does nothing when it is null.
  - `thread`: `{ active, activeRemainingSeconds, cooldownRemainingSeconds, canPost, durationSeconds, cooldownSeconds, incomeMultiplier }`; trigger posts (`postThread`).
  - `review`: `{ nextInSeconds, intervalSeconds, handGigs, grades: [{ name, handGigs, bonusSeconds, bonus }], pending: { grade, handGigs, bonus } | null }`; trigger acknowledges the pending review (`acknowledgeReview`). `grades[i].handGigs` is what each grade needs; `bonus` is what it would pay now. The clock stands still while a review is pending.
  - `funding`: `{ nextInSeconds | null, offer: { name, remainingSeconds, durationSeconds, payout } | null }`; trigger accepts (`acceptFunding`). Ignoring it lets it expire with no penalty.
  - `headline`: `{ nextInSeconds | null, active: { gigId, marketName, kind: "boost" | "freeze", remainingSeconds, durationSeconds, incomeMultiplier, lobbyingPrice, canLobby } | null }`; trigger lobbies away a freeze (`lobby`), null for a boost or when the price is not affordable. `gigId` is the market to highlight on the globe.
  - `anomaly`: `{ nextInSeconds | null, active: { remainingSeconds, durationSeconds, payout } | null }`; trigger claims (`claimAnomaly`).
  - `casino`: `{ trigger: null }`; the casino keeps sending `casinoResult` as before.
- **Effects already in the figures.** A live thread doubles every payout; a boost multiplies its market's payout; a freeze stops its market (by hand, automated and taps). `gig.payout`, `gig.agentIncomePerSecond` and `view.incomePerSecond` include them. Bonuses and prices are "seconds of current income": automation plus the gig worked by hand (taps not counted).
- **Chance**: headlines draw from `GameState.seed` and a count of headlines broken, so the same seed and actions give the same headlines (tested).
- **Time away**: `advanceAway` leaves every mechanic paused (nothing counts down, no review comes due, so at most the one already pending) and pays agents without any mechanic's effect.
- **Temporary controls**: `src/ui/SignatureControl.tsx`, one line plus a button at the top of the side panel. Delete it once each stage has its own control near the view.
- **Outside the rules/stage-types area**, changed: `src/ui/App.tsx` (passes `signature` and `triggerSignature` to the stage view), `src/ui/SidePanel.tsx` (renders the control), new `src/ui/SignatureControl.tsx`, `src/stages/stages.test.ts` (checks each stage's mechanic), and the `signature` block at the end of each stage's `balance.ts`. Saves stay at version 4: older saves load with fresh mechanic state.
- **Not done here**: the play simulator (`prototype/economy/`) runs the mechanics' timers but has no policy for them yet (ticket 10).

