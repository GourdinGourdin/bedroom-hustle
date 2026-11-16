# 06: World stage: the world map and markets

**What to build:** The World stage becomes real. The view is a pixel-art world map with recognisable continents. The stage's gigs are five markets, each a region of the map that lights up when opened; its automation is offices bought per market, drawn as markers on that region as they are bought. Skills are global programmes and equipment is infrastructure such as data centres, shown on or around the map. The lifestyle ladder is the landmarks of a global company, ending in the final stage goal, which shows the end screen. Everything has a pixel icon and labels.

**Blocked by:** 01

**Status:** done

Spec: `.scratch/four-stages/spec.md`

- [x] The map is pixel art in the game's palette with continents a player would recognise
- [x] An unopened market is dim; opening it lights up its region
- [x] Offices bought in a market appear as markers on its region, up to a sensible visual cap with the count still shown
- [x] The market being worked by hand shows activity on the map
- [x] Equipment and lifestyle purchases are visible on or around the map
- [x] The stage's balance table has five markets, offices, skills, an equipment ladder and a lifestyle ladder ending in the final stage goal, all with labels and icons
- [x] Buying the final stage goal shows the end screen with stats, including casino net
- [x] The view is checked in the browser with nothing opened and everything bought, at wide and narrow widths
- [x] Only the World stage's folder is changed, apart from any small shared change listed in the report

## Comments

### World stage hand-over

- Files: `map.ts` (the land mask as pixel data, one letter per market, Miller projection, 176 columns, 80°N to 56°S, plus `project`/`unproject` and terrain rules), `sprites.ts` (map sprites and a 3x5 digit font), `scene.ts` (the PixiJS scene), `icons.ts`, `balance.ts`, `View.tsx`.
- Markets (gig order): North America, Europe, Asia-Pacific, Latin America, Middle East & Africa. A closed market is drawn in night inks with a lock; opening one spreads light from its hub city. Offices appear in real cities (up to 10 markers per market) with a count badge at sea. The market worked by hand gets a plane from headquarters (San Francisco) whose position is the deal's progress, plus a pulse at the hub.
- Equipment: data centre in Iceland, undersea cables with moving packets, satellites, a reactor in the Australian outback. Landmarks: glass tower at San Francisco, campus with a slide in Austin, superyacht in the Indian Ocean, private island in the South Pacific, and the final goal "Too big to regulate" (a crown over the Arctic and gilded coastlines).
- No shared files changed. Numbers keep the foundation's scale; the balance ticket tunes them.
