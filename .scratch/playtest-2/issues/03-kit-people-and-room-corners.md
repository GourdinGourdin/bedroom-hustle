# 03: 3D kit fixes (people, headphones, wall corners) and Room polish

**What to build:** Fix the shared 3D pieces every room stage uses, then polish the Room.
- **People**: something sticks out behind their necks; find and remove it. People with headphones wear them upside down or on the forehead; the band must go over the top of the head with the ear cups on the ears.
- **Wall corners**: where a back wall meets the floor slab at the left and right outer corners, the dark wall edge and the brown floor edge flicker against each other (both drawn in the same place). Make the edges meet cleanly with no flicker from any frame of the camera sway. This shows in the Room, Rat Race and Office; fix it in the shared room shell so all three are fixed.
- **Room polish**: the owner is happy with the Room. Look for anything still clipped, overlapping, flickering or unclear at empty, mid and full progress, and fix it.

**Blocked by:** None (can start immediately)

**Status:** needs-info

**Model:** Opus 5.5, high effort

Owner's words: "the corners like the left and the right corners of the room are kind of buggy because from the top left it's dark and from the bottom left it's brown so when they meet they kind of visually bug one millisecond it's brown one millisecond it's dark"; "the employees … they've got something behind their necks … the people who have headphones … it's on their forehead, it's the wrong way round". Screenshots: `room-corner-flicker.png`, `office-people-neck-headphones.webp` in `.scratch/playtest-2/screenshots/`.

- [x] No object behind any person's neck, seated or standing, in any of the three room stages
- [x] Headphones sit correctly on every person who wears them, seen from the game's camera
- [ ] Wall/floor corners show no flicker in the Room, Rat Race and Office, in full and light quality
- [x] The Room is checked empty, mid and full at 1280×800 and phone width; anything found is fixed
- [x] This ticket owns `src/scene3d/` and `src/stages/room/`. Tickets 04 and 05 work the Rat Race and Office folders after this one merges

## Comments

### Report (p2-03 session)

**People** (`src/scene3d/pieces.ts`, `person`): the thing behind the neck was a dark rod across the back of the shoulders (meant as a collar, it stuck out behind the neck like a hood). Removed, seated and standing. The headphone band was turned a quarter turn, so it ran from the forehead over the top to the back of the head. It now runs ear to ear over the crown, leaning slightly back, sized to clear the hair; the ear cups sit on the ears. Resting forearms were 1 cm into a 7.6 desk top; they now rest just above it. Checked in close-up from the game's camera in the Room (hero), Rat Race (hero with headphones, seated and standing colleagues) and Office (workers facing towards and away from the camera, meeting room, standing people).

**Wall corners** (`roomShell`): the cause was two faces in the same plane. Each back wall was a box running from the slab's bottom (z = -1.4) to the top, and the floor slab ran under it, so the wall's end face and the slab's edge face both covered the same patch at the two outer corners; which one won changed from frame to frame with the camera sway. The walls now stand on the slab (z = 0 up). Below the floor line there is only the slab's brown edge and above it only the wall's end, meeting on one line. Checked by sampling the pixels at the old overlap over 60 sway frames: one colour every frame in full and light quality in the Room and the Office. With the old geometry put back in the page, the same probe flips between dark and brown.

**Rat Race corners: needs a stage change (ticket 04).** The Rat Race does not use `roomShell`: `buildShell` in `src/stages/ratrace/lab3d.ts` has its own copy of the old geometry, so it still flickers (measured: its corner pixels flip between the slab and wall colours). Shortening its walls the same way in the page fixed it (one colour over 60 frames). The change for ticket 04: replace the floor and wall boxes and the two skirting boxes in `buildShell` with

```ts
roomShell(b, {
  size: [N, M],
  wall: H,
  floorTop: new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 }),
  slab: ["#4a5168", "#3a4054"],
  wallMaterials: [mat("#d5dae5", { rough: 0.9 }), mat("#dde1ea", { rough: 0.9 })],
  trim: "#f7f8fb",
  skirt: "#c9cfdb",
  skirtHeight: 1,
});
```

keeping the carpet texture and the two brand stripes as they are. `roomShell` now takes these options for that purpose: `floorTop` (any floor material), `slab` (edge and underside colours), `wallMaterials` (plain wall materials instead of the painted texture), `skirt` and `skirtHeight`.

**Office (ticket 05):** uses `roomShell`, so it is fixed with no Office change. Nothing else found for ticket 05 from this ticket.

**Room polish** (`src/stages/room/`), found by close-ups at empty, mid and full, 1280×800 and phone width:
- The window sill poked out through the bed's headboard (a white strip across it); it now stops behind the headboard.
- The "HUSTLE" neon sign overlapped the rocket poster's right edge; moved right, clear of both posters.
- The floor lamp's shade cut into the agent rack; the lamp moved 0.8 to the right.
- The bedside lamp's shade touched the curtain; moved 0.5 away from the wall.
- The "Post a thread" pill covered the front-left of the floor (on phones, the floor in front of the bed; on desktop, the slab edge). The camera now frames a box reaching a little below the floor, so the room sits above the pill: a little on wide views, more on views narrower than 560 px. Checked with the pill idle and with a live thread.

**Not checked:** the arrival pull-out from the Screen stage after the framing change (the shot is computed from the camera each frame, so it should follow); the Room after buying the goal (moving boxes and chart poster; the neon now ends at u 24.6 and the chart poster starts at 25).
