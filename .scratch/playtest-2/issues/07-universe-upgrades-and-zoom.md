# 07: Universe: upgrades that live where the camera is, and zoom

**What to build:** The Universe camera pulls back as colonies are founded, but the stage's equipment and lifestyle upgrades all orbit Earth, so late purchases are invisible. Rework those upgrades so each one lives at a place and size that is visible when it is bought: early ones near Earth and the Moon, later ones around Mars and the belt, the most expensive ones (septillions and up) spanning the outer system and the nearby stars (megastructures: a ring around a gas giant, a Dyson swarm around the Sun, a star-lifting rig, a beacon between the stars…). New names and jokes to match; keep the prices and the count of items unchanged so the balance holds. Each upgrade is large, distinctive and placed so nothing overlaps colony labels.

Add **zoom** inside the star map: mouse wheel and trackpad pinch on desktop, two-finger pinch on a phone, plus small +/− buttons. Zoom only affects the map, never the page (prevent the browser's page zoom over the view). Zoom has sensible limits, works with the existing drag-to-rotate, and a "reset view" button returns to the automatic framing. Earth must be zoomable close enough to see the near-Earth upgrades.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Owner's words: "every upgrade is kind of about earth, it's orbiting around earth and we can't see them at all … if I buy something which is in the septillions or octillions, of course I won't see it rotating around Earth because I'm so far from Earth already … we should be able to zoom in on the universe, like zoom in on Earth without zooming my entire screen". Screenshots: the four `universe-*` files in `.scratch/playtest-2/screenshots/`.

- [ ] Every Universe upgrade is visible at the camera framing current when it is bought, and stays visible afterwards
- [ ] New upgrade names and jokes fit their new places; prices and item count are unchanged; the stage data tests pass
- [ ] Wheel, pinch and +/− zoom the map only; the page never zooms; reset view works; limits prevent getting lost
- [ ] Zoom and drag work together on desktop and phone
- [ ] Checked nearly empty, mid and fully bought, at 1280×800 and phone width, full and light quality
- [ ] This ticket owns `src/stages/universe/`. A zoom feature in the shared scene host is allowed only if small, additive and listed; ticket 03 is editing other kit files in parallel
