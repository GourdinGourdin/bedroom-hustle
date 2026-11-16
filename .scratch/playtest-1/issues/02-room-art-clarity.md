# 02: Room stage: a clearer, less blocky bedroom

**What to build:** The author's verdict on the bedroom: too pixelated, objects cannot be told apart, the agents pile onto each other and onto the bed and look bugged, and the computer screen cannot be seen at all. Redraw the view at a finer grain: at least double the art resolution (smaller on-screen pixels, more of them per object) so shapes have real outlines, shading and detail, and give the room more floor so furniture is spaced out with clear gaps. The desk and its monitors must face the viewer enough that the screen and what is on it are plainly visible and react to gig progress. Agents get their own clear area (for example a shelf of terminals or a row along a wall), laid out on a grid that never overlaps furniture or each other, with a cap and a count beyond it. Keep the retro pixel-art character, but legibility wins over chunkiness.

**Blocked by:** None (can start immediately)

**Status:** done

Source: the author's playtest of version two, 2026-11-16. Background: `.scratch/four-stages/spec.md`.

- [x] Every object in the room can be named at a glance by someone who has not seen the item list
- [x] The monitor's screen is clearly visible and shows gig progress
- [x] No sprite overlaps another in a way that hides or clips it, with nothing owned and with everything owned and 30 agents
- [x] Agents sit in their own area on a regular layout, with a visible count when capped
- [x] The character is clearly visible, with an idle and a working look
- [x] The room fills its view well at 1280x800 and at 375 wide
- [x] Before and after screenshots are compared by the session, and the after is clearly more legible

## Comments

### Done (branch `claude/p1-02-room-art-405a00`)

- The bedroom is redrawn at twice the art resolution: the scene is 408x324 art pixels (was 184x144), one unit of floor is 4 art pixels across (was 2), so each object has a 1-pixel outline with shading and detail. At 1280x800 it is drawn at a whole 2x; at 375 wide it shrinks to fit.
- The room is bigger (48x48 units, was 40x40) and brighter (violet walls a step lighter, lit floorboards), and the furniture has gaps between pieces.
- Agents live in an **agent rack**: an open shelf across the back corner, facing the viewer. It has 15 cubbies (5x3), one agent each, grouped by gig, with a counter on top that shows every agent deployed (for example "x30"). Tests check that the cubbies never overlap and that no furniture draws over the rack.
- The monitors are turned to face the room. The main one shows the Claude chat filling in, a progress bar and the percentage as the gig is worked. When no gig is running, it shows a screensaver. The second monitor shows dashboards, and the laptop faces the room with code scrolling.
- The character is larger, seen side-on at the end of the desk, so he never hides the screens. He has two looks: typing (hand tapping) and idle (slumped over a glowing phone).
- The liquid-cooled rig is now a glass tower beside the desk. The GPU sits on its milk crate on the floor, and the plant is by the rug.
- Shared files: none changed. The room's local rasteriser (`raster.ts`) got a scale factor `k` (default 1).
