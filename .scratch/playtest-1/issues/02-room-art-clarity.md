# 02: Room stage: a clearer, less blocky bedroom

**What to build:** The author's verdict on the bedroom: too pixelated, objects cannot be told apart, the agents pile onto each other and onto the bed and look bugged, and the computer screen cannot be seen at all. Redraw the view at a finer grain: at least double the art resolution (smaller on-screen pixels, more of them per object) so shapes have real outlines, shading and detail, and give the room more floor so furniture is spaced out with clear gaps. The desk and its monitors must face the viewer enough that the screen and what is on it are plainly visible and react to gig progress. Agents get their own clear area (for example a shelf of terminals or a row along a wall), laid out on a grid that never overlaps furniture or each other, with a cap and a count beyond it. Keep the retro pixel-art character, but legibility wins over chunkiness.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

Source: the author's playtest of version two, 2026-11-16. Background: `.scratch/four-stages/spec.md`.

- [ ] Every object in the room can be named at a glance by someone who has not seen the item list
- [ ] The monitor's screen is clearly visible and shows gig progress
- [ ] No sprite overlaps another in a way that hides or clips it, with nothing owned and with everything owned and 30 agents
- [ ] Agents sit in their own area on a regular layout, with a visible count when capped
- [ ] The character is clearly visible, with an idle and a working look
- [ ] The room fills its view well at 1280x800 and at 375 wide
- [ ] Before and after screenshots are compared by the session, and the after is clearly more legible
