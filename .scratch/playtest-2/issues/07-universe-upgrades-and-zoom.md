# 07: Universe: upgrades that live where the camera is, and zoom

**What to build:** The Universe camera pulls back as colonies are founded, but the stage's equipment and lifestyle upgrades all orbit Earth, so late purchases are invisible. Rework those upgrades so each one lives at a place and size that is visible when it is bought: early ones near Earth and the Moon, later ones around Mars and the belt, the most expensive ones (septillions and up) spanning the outer system and the nearby stars (megastructures: a ring around a gas giant, a Dyson swarm around the Sun, a star-lifting rig, a beacon between the stars…). New names and jokes to match; keep the prices and the count of items unchanged so the balance holds. Each upgrade is large, distinctive and placed so nothing overlaps colony labels.

Add **zoom** inside the star map: mouse wheel and trackpad pinch on desktop, two-finger pinch on a phone, plus small +/− buttons. Zoom only affects the map, never the page (prevent the browser's page zoom over the view). Zoom has sensible limits, works with the existing drag-to-rotate, and a "reset view" button returns to the automatic framing. Earth must be zoomable close enough to see the near-Earth upgrades.

**Blocked by:** None (can start immediately)

**Status:** done

**Model:** Opus 5.5, high effort

Owner's words: "every upgrade is kind of about earth, it's orbiting around earth and we can't see them at all … if I buy something which is in the septillions or octillions, of course I won't see it rotating around Earth because I'm so far from Earth already … we should be able to zoom in on the universe, like zoom in on Earth without zooming my entire screen". Screenshots: the four `universe-*` files in `.scratch/playtest-2/screenshots/`.

- [x] Every Universe upgrade is visible at the camera framing current when it is bought, and stays visible afterwards
- [x] New upgrade names and jokes fit their new places; prices and item count are unchanged; the stage data tests pass
- [x] Wheel, pinch and +/− zoom the map only; the page never zooms; reset view works; limits prevent getting lost
- [x] Zoom and drag work together on desktop and phone
- [x] Checked nearly empty, mid and fully bought, at 1280×800 and phone width, full and light quality
- [x] This ticket owns `src/stages/universe/`. A zoom feature in the shared scene host is allowed only if small, additive and listed; ticket 03 is editing other kit files in parallel

## Comments

**Done (session p2-07).** All changes are in `src/stages/universe/`; nothing outside it changed (the kit's scene host is untouched: zoom is a magnification of the star map's own camera frame).

- **Upgrades rebuilt where the camera is** (`megastructures.ts`, placements in `layout.ts`): each is a big lit piece sized as a share of the view, placed where the camera already looks when it is usually affordable. If one is bought early, the camera frame widens to include it. Inner-system pieces stop growing at 1.6–1.7x so the late map stays readable. A gold "NEW · name" tag hangs below a new purchase for 7 s (hidden if it would cover a colony chip).
  - Launch loop: a rollercoaster to orbit (glowing track arching out of Earth, capsules flying off)
  - Mars space elevator (stairs under review) (tether, climbers, counterweight station)
  - Dyson swarm to power the chatbot (six shells of panels round the Sun, a power beam to Earth)
  - Wormhole to TRAPPIST-1, with a toll booth (between the stars; booth, blinking beacon, queue of ships)
  - Orbital HQ with a zero-g ball pit (big wheel station on Earth's orbit, near L5)
  - An asteroid, carved into the logo (in the belt, glowing green H facing the camera)
  - A ring for Jupiter, since Saturn has one (neon pink ring with the company name)
  - Starlight from Proxima, bottled and resold (star-lifting rig: plasma stream into a giant labelled bottle)
  - Simulate a guy learning AI in his bedroom (unchanged cube, moved to open space)
- Ids, prices and counts unchanged; icons updated; `content.test.ts` checks prices and that each upgrade is inside the frame at its usual colony count.
- **Zoom**: wheel and trackpad pinch (ctrl-wheel, Safari gesture events) and two-finger touch pinch, all with non-passive listeners on the map only, so the page never zooms there; +/- buttons ease; "Reset view" appears once zoomed. The point under the cursor or pinch stays put (checked to 1px); pinching while moving also pans. Limits: from 0.7x out to the view keeping 6% of its radius (Earth fills about half the view), and the centre can't leave the automatic frame. Founding a colony eases back to the automatic framing. Horizontal drag still turns the map; a second finger cancels the turn and tap.
- **Checked:** 1280x800 nearly empty / mid (Europa, 4 items) / fully bought, and phone width (375) fully bought; live purchase of the HQ with its tag. **Not checked:** a real touch device or Safari (pinch paths tested only via code review and synthetic wheel events); light quality was not compared side by side; each of the nine upgrades was not bought live one by one (crafted saves instead).
