# 05: Office: wall items fully visible, a better hustl.ai logo, and polish

**What to build:** Same wall rule as the Rat Race: the hustl.ai sign, the DISRUPT neon, the whiteboard, certificates, screens and every other wall item are fully visible at every progress level, never cut by a pipe, a wall edge or another item, never overlapping. Redesign the startup's own logo (the in-game company "hustl.ai") into a better, more professional mark, and make the sign, the certificate and the DISRUPT neon clearly legible. Then keep improving the office's look.

**Blocked by:** 03 (shared people and wall-corner fixes)

**Status:** done

**Model:** Opus 5.5, high effort

Owner's words: "find a better logo for hustle ai and make sure the certificates, hustle ai logo on the wall, disrupt logo on the wall and everything is better seen". Screenshots: `office-wall-whiteboard-disrupt.png` (DISRUPT neon behind a pipe, whiteboard cut), `office-hustlai-sign.webp` (sign cut by a pipe and by the monitor) in `.scratch/playtest-2/screenshots/`.

- [x] The hustl.ai sign, DISRUPT neon, whiteboard and certificate are fully readable from the camera at every progress level; no pipe or object crosses them
- [x] The new hustl.ai logo is clearly different from the game's own "AI Hustle" logo (ticket 01) and looks like a real startup's brand
- [x] No two wall items overlap at any progress level, at 1280×800 and phone width
- [x] The scene is visibly more polished than before; nothing new clips or flickers
- [x] This ticket owns `src/stages/office/` only

## Comments

### Report (p2-05 session)

**Why things were cut.** The silver duct hung 2.6 off the wall at height 26 with a 1.5 radius, so from the camera it hid the wall above about 21.5: the top of the hustl.ai sign (top at 24) and the DISRUPT neon (top at 24). The sign's words were an SVG picture, which the browser draws in a system font (not the game's), so "hustl.ai" and its tagline ran off the board. The founder's monitor reached the sign's bottom edge. The meeting room's top glass beam crossed its TV, and the investor card sat over the brick wall.

**Wall plan** (`layout.ts`, `WALL`): every wall item has a reserved spot, kept free even before it is bought: logo (or the paper sheet before it), certificate, windows, three Wi-Fi pucks, meeting-room TV, DISRUPT neon, whiteboard. The duct now hangs high (centre 26.7), thin (radius 1.05) and close to the wall on straps from above. The monitor moved 0.8 back from the wall. DISRUPT moved over the GPU cluster's corner (it no longer shares the whiteboard's column); the whiteboard grew; the TV hangs high enough to be seen over the glass; the windows start a little further right to give the certificate room.

**Proof** (`wallPlan.ts`, `wallPlan.test.ts`): the test projects every wall item and a rough solid of every piece of furniture, person, duct and glass frame through the real camera (orthographic, 45° / 34°, at both ends of the sway), for all 1,024 combinations of the ten Office purchases (IPO included), with and without the investor, and checks that nothing stands within 3 cm of a wall item on screen and no two wall items come within 3 cm of each other. Another case checks that the old duct would have failed it. If furniture in `office3d.ts` moves, its solid in `wallPlan.ts` must move with it.

**New hustl.ai logo** (`art.ts`, `drawMark`, `drawWordmark`, `drawLogoSign`): a mint chat bubble with a command prompt in it (›_), next to "hustl" in white and ".ai" in mint, on a dark navy backlit panel with a mint LED strip under it. Nothing in common with the game's logo (white star and gold comet on a violet tile). The same mark is on the founder's screen header, the meeting-room slide and the certificate ("hustl.ai Inc."). Iterations: first a heavy "h" with a dot (read as "h hustl.ai", and the bloom blurred the white), then the bubble with dimmer white letters and no painted glow.

**Legibility.** All signs with words (logo, paper sheet, certificate, DISRUPT, whiteboard, slide) are now painted with Canvas 2D in the game's font, repainted once the font has loaded, and shrink their type to fit instead of running off. The certificate is landscape and larger (walnut frame, gold lip, seal, "Mum, first shareholder"). DISRUPT is pink neon tubes on a smoked acrylic panel on four steel standoffs.

**Polish.** Duct straps, a rolled blind under the window head, a rug in the brand's colours under the founder's desk, the investor card and the "Next investor" chip moved to the empty bottom-left corner of the view (at the top they covered DISRUPT on desktop and the rack and neon on phones).

**Checked** in the browser at 1280×800 after each purchase in price order (empty, Wi-Fi, coffee bar, certificate, logo, servers, ping-pong, meeting room, GPUs, neon), with close-ups of both walls at full progress and of the meeting room; at phone width (375) empty, mid and full, with and without an investor offer. tsc, vitest (368) and build pass; no console errors after a fresh load.

**Not checked:** a real investor offer arriving during play (the card was checked with an offer forced into the save); light quality (no shadows or bloom) was not looked at separately; tablet widths between 560 and 860 px. At phone width the bottom-left card covers a corner of the floor (front-left pod) while an offer is up.

**Files:** only `src/stages/office/` (`layout.ts`, `office3d.ts`, `art.ts`, `office.css`, new `wallPlan.ts` and `wallPlan.test.ts`) and this ticket.
