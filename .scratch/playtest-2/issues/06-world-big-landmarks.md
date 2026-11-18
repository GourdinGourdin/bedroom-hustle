# 06: World: upgrades as big, unmistakable landmarks

**What to build:** At the globe's scale, the World stage's equipment and lifestyle upgrades (campus, world HQ, the Iceland data centre, the nuclear plant, the private yacht, the private island, and the rest) are too small to notice. Make each one a large, distinctive landmark on the globe, deliberately out of scale (like a theme-park map), with its own silhouette and colour, a short arrival animation when bought (a fade with reduced motion), and an optional small label. The world HQ must stand out clearly from ordinary office towers. Satellites are fine as they are. Keep improving the globe's look in general.

**Blocked by:** None (can start immediately)

**Status:** done

**Model:** Opus 5.5, high effort

Owner's words: "since the scale is very big we can't really see all the upgrades very well … the campus we don't really see it, the world HQ we almost do not differentiate it from other offices … the data center in Iceland we don't really see it. The nuclear plant is not so good visually … the private yacht, it's so tiny in the ocean, and the private island is also tiny … I want really big things that we can see".

- [x] Every World equipment and lifestyle upgrade is visible and recognisable at the default zoom, on desktop and phone
- [x] The world HQ is unmistakably different from office towers
- [x] Landmarks do not hide market lights, office towers or headline highlights; the globe stays readable when everything is bought
- [x] Checked nearly empty and fully bought, at 1280×800 and phone width, full and light quality
- [x] This ticket owns `src/stages/world/` only; prices are unchanged

## Comments

### Done (session p2-06, branch `claude/p2-06-world-landmarks-316264`)

- New `src/stages/world/landmarks.ts`: each World purchase that stands on the globe is its own big, out-of-scale landmark on a little earth "diorama" base, with its own silhouette and colour:
  - **World HQ** (Chihuahua desert, clear of the US office cities): a tall pale-glass spire with gold bands and gold corner edges, a lobby with a glowing waterfall wall and pool, and the company logo (green disc, dark "H", gold rim) on a mast that always turns its face to the viewer. Three times as tall as an office tower; nothing else on the globe looks like it.
  - **Campus** (Yukon): a white ring building on a round lawn with trees and bean bags, and a big pink spiral slide round a yellow tower in the courtyard.
  - **Data centre in Iceland**: a dark server hall with glowing cyan rack lights, three turning roof fans and a tall rack tower with blinking lights, on a snowy ice shelf.
  - **Nuclear plant** (Australian outback): two tall cooling towers with red rims puffing steam, a reactor drum with the yellow radiation sign on its roof, and the same sign on a mast facing the viewer.
  - **Superyacht** (Indian Ocean): a 2.7-unit white hull with three decks, a helipad with a red helicopter, and a wake.
  - **Private island** (South Pacific): sand island in a turquoise lagoon, four palms, a white glass villa with a pool, a jetty.
  - Cables are thicker with data pulses running along them and landing stations; satellites unchanged; "Too big to regulate" keeps its gold halo, thicker, with gold beads going round.
- Landmarks lean towards the top of the screen (up to ~30–36°) about their front edge, like pop-ups on a theme-park map, so one facing the camera shows its front instead of its roof; the lean fades out on the far side and at the bottom edge, and landmarks well behind the globe are hidden so tall ones never peek over the top.
- Arrival: a new purchase springs up with a gold ring spreading over its ground, and the globe turns to show it for 6 s (a drag cancels). With reduced motion it fades in and the globe turns at once.
- Labels: small gold-edged chips hanging just below each landmark's front edge (never over it or over a market chip). Hidden below 480 px view width (phones), where they crowded the market chips; the landmarks themselves stay big there.
- General look: the sea now has lighter shallows along every coast. North America's market chip is pinned a little east (`chip` in `geo.ts`) so the HQ's logo never sits under it. `PLACES` removed from `geo.ts` (the places now live in `landmarks.ts`).

**Checked** (screenshots in the browser, judged at default zoom): every landmark close up; fully bought (all markets, 14 offices each, all equipment, four landmarks, North America worked by hand) at 1280×800 in full and light quality; nearly empty (one market, data centre + HQ) at 1280×800 in light quality; fully bought at 375×812; arrival of the island (full motion: turn + arrival) and of the campus (reduced motion: fade, instant turn); no console errors. `tsc`, `vitest` (327) and `build` pass.

**Not checked**: the spring-up frame itself mid-animation (only its end state and the code path ran without error); "Too big to regulate" bought (it ends the stage); phone in full quality; a real device.
