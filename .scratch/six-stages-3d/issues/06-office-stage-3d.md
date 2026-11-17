# 06: Office stage in 3D, with funding rounds

**What to build:** The Office stage's view is rebuilt as a lit low-poly 3D office from the shared kit. It starts nearly empty and fills as the player buys: each employee appears at a desk, and equipment and lifestyle purchases change the office. Funding rounds get a proper presentation: an investor's offer appears near the view with its amount and time left, carries a joke name (pre-seed, seed, Series A and onward), and is accepted with one tap. Because "Funding round" now names this mechanic, the lifestyle ladder's steps are renamed so the two do not collide (company milestones leading to "IPO").

**Blocked by:** 02, 03

**Status:** done

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 45–48, 60–66, 74)

- [x] The office is a 3D scene that reads as a startup's office, distinct from the bedroom and the lab
- [x] Each employee appears at a desk without overlap, grouped by gig, tidy at large counts with the count still shown
- [x] Equipment and lifestyle purchases visibly change the office; the founder is visible and works when a gig runs by hand
- [x] A funding offer shows its name, amount and time left near the view; accepting pays it; ignoring it costs nothing
- [x] No lifestyle item is called a funding round; the stage goal is still "IPO"
- [x] Checked in the browser nearly empty and fully bought, at wide and phone widths, in full and light modes
- [x] Only the Office stage's folder is changed, apart from any small shared change listed in the report

## Comments

**Done (v3-06 session).** What was built, all in `src/stages/office/`:

- `office3d.ts` (scene), `layout.ts` (where everything stands), `art.ts` (textures), `View.tsx`, `office.css`. The old PixiJS view (`scene.ts`, `sprites.ts`) is deleted; `icons.ts` stays (pixel icons, as for every stage).
- The office is a loft: polished concrete, a painted brick wall, black steel windows on a dusk skyline, a silver duct along the walls. The founder (same look as in the Room, gaming chair) sits at a wood desk on the back wall; his screen tracks the contract worked by hand, and he types while one runs.
- Employees: one pod per contract (two desks back to back, two seats a side, a divider, flag and floor zone in the team's colour, fixed places so nothing moves when someone is hired). Seats facing the camera fill first; empty seats show a pushed-in grey chair. Past four people a pod shows a counter chip ("Pilots · 37").
- Purchases: Wi-Fi swaps a floor router and cable mess for mesh pucks on the walls; the coffee bar replaces a water cooler; server rack and GPU cluster (with a losing desk fan) stand on the brick wall; the glass meeting room (always booked, a meeting inside) replaces two beanbags. Ladder: certificate on the wall, then a real logo (replacing a paper sign) plus plants, then a ping-pong table (replacing boxes labelled BEDROOM), then the DISRUPT neon.
- Funding round: a card over the view's top-left corner, "Investor on the line", round name, amount, a one-line joke term, a draining time bar with seconds, and "Take the money". Between offers a small chip counts down to the next. While an offer is up an investor in a suit waits by the founder's desk. On phones the card shrinks to two lines and a button.
- Ladder renamed (display names only; ids unchanged for tests and economy tools): "Incorporate (Mum is the first shareholder)", "A real logo on the wall", "Ping-pong table (culture!)", "Neon sign that says DISRUPT", "IPO". Tab title "Funding" became "Road to IPO". Two pixel icons redrawn to match (certificate, logo).
- Outside the owned folder: nothing. No kit change was needed (a light task chair and team floor zones are built in the stage).
- Note for ticket 11: the temporary side-panel control still shows the offer too; this card replaces it. `src/rules/rules.ts` has a comment giving "Funding" as an example tab title; harmless, left alone.
