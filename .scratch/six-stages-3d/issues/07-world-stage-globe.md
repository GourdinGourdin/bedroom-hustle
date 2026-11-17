# 07: World stage as a globe, with headlines and seven markets

**What to build:** The World stage's view becomes a slowly rotating low-poly 3D globe. Markets the player has entered light up, offices appear as small towers on them, and the player can drag to spin the globe. The stage grows from five markets to seven. Headlines get a proper presentation: a news banner near the view, the affected market highlighted on the globe (one look for a boost, another for a freeze), the time left, and a "Pay lobbyists" button with its price during a freeze.

**Blocked by:** 02, 03

**Status:** done

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 7, 49–52, 67–69, 74)

- [x] The globe is a 3D scene with recognisable continents; it rotates slowly and can be dragged; reduced motion stops the automatic rotation
- [x] Seven markets exist with labels, icons and jokes; entered markets light up; offices show as towers, tidy at large counts
- [x] Equipment and lifestyle purchases visibly change the scene
- [x] A headline shows as a banner with a joke text; its market is highlighted on the globe and the globe turns to face it
- [x] During a freeze the lobbying price is shown before paying; paying ends the freeze
- [x] Checked in the browser nearly empty and fully bought, at wide and phone widths, in full and light modes
- [x] Only the World stage's folder is changed, apart from any small shared change listed in the report. Prices are first-pass; ticket 10 sets the final numbers

## Comments

**Done (v3-07 session).** The World view is a lit low-poly globe built on the kit's `SceneHost` (`src/stages/world/`):

- `geo.ts`: continent outlines drawn by hand as lon/lat polygons (37 land shapes; Baltic, Black Sea and Caspian cut out; Antarctica as a coast-latitude table), mountain ridges, deserts, the seven markets (short name, hub, 12 office cities, anchor points that assign land to a market) and where purchases stand. No map data file.
- `globe3d.ts`: a faceted icosphere whose land points rise above a smooth water sphere (the coast is where they meet), coloured by biome; markets not entered are greyed, entered ones show full colour and city lights. Offices are towers in the market's cities (at most 12 per market; past that they grow taller, and the market chip shows the exact count). Purchases: data centre in Iceland, glowing undersea cables, orbiting satellites, a reactor with steam in Australia, a glass HQ in Silicon Valley, a ring campus with a slide in Texas, a yacht in the Indian Ocean, a private island in the Pacific, a gold ring for "Too big to regulate". A ring at the hub of the market worked by hand fills with the deal.
- Rotation: about one turn per 90 s; drag (mouse or touch) spins and tilts it, with a short fling; it resumes turning 3 s after a drag. Reduced motion stops the automatic turn and animations (dragging still works; facing a headline snaps).
- Headlines: the globe turns to face the market (placed a little below centre so the banner does not cover it), tints it gold (boost) or ice blue (freeze) with ripples spreading from its hub, and its chip reads "Boost · X" / "Frozen · X". The banner (child of `Scene3D`) shows a joke line (`headlines.ts`, two per market and kind), the effect, time left with a bar, and during a freeze "Pay lobbyists · $price" (disabled with "Not enough money yet" when unaffordable). Between headlines a small ticker shows the time to the next one.
- Tapping the globe without dragging (under 8 px of movement) still speeds up the market worked by hand.
- Seven markets: North America, Europe, East Asia (id kept as `asia-pacific` so saves keep their offices), South Asia (new), Latin America, Middle East & Africa, Oceania (new). Names carry the jokes; new pixel icons for the two new markets. South Asia and Oceania prices are first-pass (ticket 10).
- Deleted the stage's PixiJS files (`map.ts`, `scene.ts`, `sprites.ts`). `src/art` and pixi.js are untouched.
- Nothing outside `src/stages/world/` changed (apart from this ticket file).
