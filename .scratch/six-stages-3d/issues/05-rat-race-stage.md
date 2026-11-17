# 05: Rat Race stage: a job at OmniMind

**What to build:** The Rat Race stage becomes real. The view is the lab in 3D, built from the shared kit: an open-plan floor at OmniMind ("Safely building the thing we warn you about", visible in the scene) with the character at his desk among colleagues. The stage gets its own content: five projects as gigs (run evals, fine-tune a model, write the safety paper, demo for the board, and one more), GPUs as automation shown as racks that fill up, skills and equipment that fit a lab job, and a lifestyle ladder of promotions (Junior, Senior, Staff, and up) ending in "Quit and found your startup". Each promotion visibly changes his place in the lab (a better desk, a corner seat, an office with a door). The performance review gets a proper presentation: a countdown to the next review, the hand-finished count each grade needs, and a review card with the grade and bonus.

OmniMind is fictional. Do not use any real lab's name, logo or look.

**Blocked by:** 02, 03

**Status:** done

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 11–24, 74)

- [x] The lab is a lit low-poly 3D scene that reads as a tech office, distinct from the bedroom and the startup office
- [x] The stage's balance table has five projects, GPUs, skills, an equipment ladder and a promotion ladder ending in the stage goal, all with labels, icons and jokes
- [x] GPUs appear as separate units in racks, tidy at large counts
- [x] Every equipment purchase and promotion visibly changes the scene
- [x] The review countdown and grade targets are visible near the view; the review card shows grade and bonus and is dismissed with one tap
- [x] Checked in the browser nearly empty and fully bought, at wide and phone widths, in full and light modes
- [x] Only the Rat Race stage's folder is changed, apart from any small shared change listed in the report. Prices are first-pass; ticket 10 sets the final numbers

## Comments

**Done (v3-05 session).**

- **Content** (`balance.ts`, `icons.ts`): five projects ("Rerun the evals until they pass", "Fine-tune a model to apologise more", "Write the safety paper (after launch)", "Demo for the board (pre-recorded)", "Top a benchmark you wrote"), GPUs, four skills, five pieces of equipment (headphones, second monitor, laptop with no admin rights, a whiteboard full of arrows, jumping the GPU queue) and five promotions (Senior, Staff, Principal Vibes Researcher, Fellow of Alignment, then "Quit and found your startup"). Every item has a 16x16 icon (checked by `icons.test.ts` in the stage folder). First-pass prices from `prototype/economy/build.ts` (38:26 against a 38:24 target; review bonuses not simulated); ticket 10 sets the final ones.
- **Scene** (`lab3d.ts`, `layout.ts`, `art.ts`): carpet tiles, pale walls with a lime and indigo stripe, windows on a city, the OmniMind sign and slogan on the back wall (an eye in a rounded hexagon; no real lab's mark), a pod of six desks, a glass office with a door, a printer, a water cooler with two colleagues. He sits at one of five seats by promotion: a hot desk by the printer, a desk in the pod ("reserved" until then), a window seat, the corner (with a rug and a gaming chair), the glass office (the door plate changes from "VP of Safety-ish" to his title). A lime "You · <title>" chip follows him. Equipment shows at his seat: headphones on his head, a second monitor with a loss curve, a laptop with the lab chat, a rolling whiteboard (a wall board in his office), and a GPU queue screen above the racks. GPUs: three racks of 20 slots, filled from the bottom, one unit per GPU with a project-coloured light strip; past 60, a "N GPUs / +M not shown" chip.
- **Review** (`View.tsx`, `ratrace.css`): a countdown card over the view (time to the next review, a time bar, the hand-finished count on a track with the grade marks, and each grade's need and bonus). In a small view (phone) it shrinks to three lines in the top-left. When a review is due, a card shows the grade, the count, a quip and the bonus; one tap collects it.
- **Outside the stage folder**: nothing.
- **Not done**: the temporary side-panel control is still there (ticket 11). The scene's tap handler sends a tap like the Room's; there is no review sound (ticket 09).
