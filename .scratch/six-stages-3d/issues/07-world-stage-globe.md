# 07: World stage as a globe, with headlines and seven markets

**What to build:** The World stage's view becomes a slowly rotating low-poly 3D globe. Markets the player has entered light up, offices appear as small towers on them, and the player can drag to spin the globe. The stage grows from five markets to seven. Headlines get a proper presentation: a news banner near the view, the affected market highlighted on the globe (one look for a boost, another for a freeze), the time left, and a "Pay lobbyists" button with its price during a freeze.

**Blocked by:** 02, 03

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 7, 49–52, 67–69, 74)

- [ ] The globe is a 3D scene with recognisable continents; it rotates slowly and can be dragged; reduced motion stops the automatic rotation
- [ ] Seven markets exist with labels, icons and jokes; entered markets light up; offices show as towers, tidy at large counts
- [ ] Equipment and lifestyle purchases visibly change the scene
- [ ] A headline shows as a banner with a joke text; its market is highlighted on the globe and the globe turns to face it
- [ ] During a freeze the lobbying price is shown before paying; paying ends the freeze
- [ ] Checked in the browser nearly empty and fully bought, at wide and phone widths, in full and light modes
- [ ] Only the World stage's folder is changed, apart from any small shared change listed in the report. Prices are first-pass; ticket 10 sets the final numbers
