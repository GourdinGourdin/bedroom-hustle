# 06: Office stage in 3D, with funding rounds

**What to build:** The Office stage's view is rebuilt as a lit low-poly 3D office from the shared kit. It starts nearly empty and fills as the player buys: each employee appears at a desk, and equipment and lifestyle purchases change the office. Funding rounds get a proper presentation: an investor's offer appears near the view with its amount and time left, carries a joke name (pre-seed, seed, Series A and onward), and is accepted with one tap. Because "Funding round" now names this mechanic, the lifestyle ladder's steps are renamed so the two do not collide (company milestones leading to "IPO").

**Blocked by:** 02, 03

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 45–48, 60–66, 74)

- [ ] The office is a 3D scene that reads as a startup's office, distinct from the bedroom and the lab
- [ ] Each employee appears at a desk without overlap, grouped by gig, tidy at large counts with the count still shown
- [ ] Equipment and lifestyle purchases visibly change the office; the founder is visible and works when a gig runs by hand
- [ ] A funding offer shows its name, amount and time left near the view; accepting pays it; ignoring it costs nothing
- [ ] No lifestyle item is called a funding round; the stage goal is still "IPO"
- [ ] Checked in the browser nearly empty and fully bought, at wide and phone widths, in full and light modes
- [ ] Only the Office stage's folder is changed, apart from any small shared change listed in the report
