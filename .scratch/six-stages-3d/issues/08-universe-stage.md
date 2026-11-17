# 08: Universe stage: colonies, fleets and anomalies

**What to build:** The Universe stage becomes real. The view is a 3D star map that starts on Earth and pulls the camera back each time a colony is founded: Moon, Mars, the asteroid belt, Jupiter's moons, and outward to nearby stars, seven colonies in all. Each colony is a gig; fleets are the automation and show as small moving lights between Earth and their colony. The player can drag to rotate the map. The stage has its own skills, equipment and a lifestyle ladder ending in "Simulate a guy learning AI in his bedroom". Anomalies appear as a signal on the star map with a time ring; clicking one in time pays out. The end screen that follows the last goal is given its final look, with the run's stats and "Run the simulation again".

**Blocked by:** 02, 03

**Status:** done

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 7, 25–40, 74)

- [x] The star map is a 3D scene; the camera pulls back as colonies are founded (a fade with reduced motion); the map can be dragged
- [x] Seven colonies, fleets, skills, an equipment ladder and a lifestyle ladder ending in the stage goal, all with labels, icons and jokes
- [x] Fleets appear as moving lights on routes, tidy at large counts
- [x] Equipment and lifestyle purchases visibly change the scene
- [x] An anomaly is clearly visible on the map with its time left; clicking it pays; missing it costs nothing
- [x] The end screen has its final look and works: stats, dismiss, run again
- [x] Checked in the browser nearly empty and fully bought, at wide and phone widths, in full and light modes
- [x] Only the Universe stage's folder and the end screen are changed, apart from any small shared change listed in the report. Prices are first-pass; ticket 10 sets the final numbers

## Comments

**Done (v3-08 session).**

- **Content** (`src/stages/universe/balance.ts`, `icons.ts`): seven colonies (Moon base, open-plan · Mars, a gated community · Asteroid mining, gig economy · Europa data centre, free cooling · Titan, offshore and tax-free · Proxima b, first-contact sales · TRAPPIST-1, seven planets, one EULA), four research skills, four infrastructure items (launch pad in the founder's backyard, space elevator, Dyson swarm to power the chatbot, wormhole with a toll booth), five wonders ending in "Simulate a guy learning AI in his bedroom". A 16x16 icon for every item and an emblem; `icons.test.ts` checks them. First-pass prices: in the play simulator every colony gets founded and the stage takes about 36 minutes (target 157); ticket 10 sets the final numbers.
- **Star map** (`layout.ts` positions and camera frames, `space.ts` pieces, `starmap.ts` scene, `View.tsx`): the camera frames Earth and the Moon, then pulls back (2.8 s ease, a fade with reduced motion) to the smallest circle holding every founded colony, ending on the Sun, Saturn and two nearby stars. Bodies keep a minimum on-screen size as the camera pulls back. Dragging sideways turns the map (with a little coast); a tap without a drag speeds up the hand-worked colony. Founded colonies show lit domes and a halo; fleets are lights looping on arcs between Earth and their colony (at most 12 per route; the chip gives the count); the hand-worked colony has one white ship flying out as its work progresses. Chips never overlap each other or the anomaly and stay inside the view. Purchases on the map: launch tower and rockets, space elevator, orbital HQ, Dyson swarm, wormhole and toll booth, logo on the Moon, pink rebranded Saturn rings, "Your Star™", and the goal as a glass cube with a tiny bedroom in it.
- **Anomaly**: a pulsing signal off the plane with a beam down to it, and a button with a countdown ring, payout and seconds left (turns gold under 5 s). Clicking pays and shows the amount; a missed one fades out. The temporary side-panel control is untouched.
- **End screen** (`src/ui/overlays.tsx` `EndScreen` only, new `src/ui/endScreen.css`): opaque space backdrop, a "next simulation booting" terminal line, six stat tiles, "Run the simulation again" and "Keep playing this run".
- **Kit**: unchanged. Rotation is done by turning the scene content round the middle of the view, so no host change was needed.
- **Checked** in the browser at 1440x860, 1280x800, a portrait pane and 375x812; full and light quality; reduced motion (forced on the host, as the OS setting cannot be toggled in the pane). Not watched live: an anomaly expiring by itself (the background pane does not run the game clock); the rules tests cover expiry with no penalty.
