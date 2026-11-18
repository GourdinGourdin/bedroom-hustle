# 03: 3D kit fixes (people, headphones, wall corners) and Room polish

**What to build:** Fix the shared 3D pieces every room stage uses, then polish the Room.
- **People**: something sticks out behind their necks; find and remove it. People with headphones wear them upside down or on the forehead; the band must go over the top of the head with the ear cups on the ears.
- **Wall corners**: where a back wall meets the floor slab at the left and right outer corners, the dark wall edge and the brown floor edge flicker against each other (both drawn in the same place). Make the edges meet cleanly with no flicker from any frame of the camera sway. This shows in the Room, Rat Race and Office; fix it in the shared room shell so all three are fixed.
- **Room polish**: the owner is happy with the Room. Look for anything still clipped, overlapping, flickering or unclear at empty, mid and full progress, and fix it.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Owner's words: "the corners like the left and the right corners of the room are kind of buggy because from the top left it's dark and from the bottom left it's brown so when they meet they kind of visually bug one millisecond it's brown one millisecond it's dark"; "the employees … they've got something behind their necks … the people who have headphones … it's on their forehead, it's the wrong way round". Screenshots: `room-corner-flicker.png`, `office-people-neck-headphones.webp` in `.scratch/playtest-2/screenshots/`.

- [ ] No object behind any person's neck, seated or standing, in any of the three room stages
- [ ] Headphones sit correctly on every person who wears them, seen from the game's camera
- [ ] Wall/floor corners show no flicker in the Room, Rat Race and Office, in full and light quality
- [ ] The Room is checked empty, mid and full at 1280×800 and phone width; anything found is fixed
- [ ] This ticket owns `src/scene3d/` and `src/stages/room/`. Tickets 04 and 05 work the Rat Race and Office folders after this one merges
