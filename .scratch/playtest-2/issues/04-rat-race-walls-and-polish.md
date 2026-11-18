# 04: Rat Race: wall items fully visible, and graphics polish

**What to build:** Everything mounted on the lab's walls (signs, the OmniMind logo, posters, certificates, screens, whiteboards, and every wall item an upgrade or promotion adds) is fully visible from the game's camera at every progress level: never cut by the wall edge, hidden behind furniture or racks, overlapping another wall item, or sunk into the wall. Give wall items a planned layout with reserved spots so later purchases never collide with earlier ones. Then keep improving the lab's look: detail, lighting and readability, without clutter.

**Blocked by:** 03 (it fixes the shared people and wall-corner problems this stage also has)

**Status:** done

**Model:** Opus 5.5, high effort

Owner's words: "the upgrades that are in the form of signs on the wall and logos on the wall and certificates on the wall … sometimes they are cut, we can't see the full words, we can't see the full picture of it because it's under some other things or it's mismatching with some other things".

- [x] Every wall item is fully readable at empty, mid and fully promoted states, at 1280×800 and phone width
- [x] No two wall items overlap; none is hidden by furniture, racks or people
- [x] The scene is visibly more polished than before; nothing new clips or flickers
- [x] This ticket owns `src/stages/ratrace/` only

## Comments

### Report (p2-04 session)

**What was wrong** (checked from the game's camera at every purchase step, 1280×800 and 390 px wide):
- The sign on the office door was cut ("VP of Saf…") and too small to read.
- The Fellow's whiteboard hung on the office's left wall, almost all of it behind the office door.
- The GPU queue screen overlapped the right end of the OmniMind sign on screen (it hangs 6 units in front of the wall, so it shows that much further left). Its text was about 4 px tall.
- A plant between the sign and the racks was half behind the racks.
- With more than 60 GPUs, the "N GPUs / +N not shown" chip covered the top-left corner of the queue screen (desktop) and the "Mind" of the sign (phone).
- On a phone, the review countdown covered the window tops, the door sign and the office.
- In the office, the "You · Fellow" chip covered the door sign.

**What changed** (all in `src/stages/ratrace/`):
- `layout.ts` now plans the right-hand back wall in reserved spots (comment at the top of the wall constants): office u 0–17, sign u 19.5–45, one certificate frame per promotion under the brand stripe (u 19.5–45, z 5–10.4), racks u 50.5–74 with the compute sign on their top edge, replaced by the queue screen, which now starts past the sign's end plus its own depth. The office's whiteboard spot is on its back wall, high enough to clear the line where the office's top rail crosses the wall on screen. Every spot was checked for what stands between it and the camera.
- New: framed promotion certificates (SENIOR, STAFF, PRINCIPAL, FELLOW), one per promotion, in their own spots, so a later promotion never lands on an earlier one.
- Door sign: a larger sign hung over the office door from the glass wall's top rail, in big type that shrinks to fit, never cut ("VP of Safety-ish"; "Fellow of Alignment / that's you" once it is his office). In the office his chip says just "You".
- Queue screen: redrawn in big type with three rows, slightly wider, moved clear of the sign.
- Compute sign: "COMPUTE ZONE / please do not hug the GPUs", taller and readable.
- The OmniMind sign has a soft indigo halo on the wall behind it. The plant behind the racks is gone. The "You" chip sits a little lower (just over his head), so it covers less of his screens.
- GPU chip: on desktop it sits above the queue screen's highest corner; on a narrow view it is smaller and sits on the racks, over GPUs.
- Phone (views narrower than 560 px): the camera leaves a dark band above the walls, and the countdown is two lines (time and count, then the three grades) that fit in it, left of the office whiteboard and above the door sign and windows. Measured: it ends 5 px left of the whiteboard and 11 px above the door sign and window tops.

**Checked:** every step in buying order (start, headphones, Senior, second monitor, Staff, laptop, Principal, whiteboard, GPU queue, Fellow), plus 6, 60 and 90 GPUs, at 1280×800 (full and light quality) and 390×844, using full-resolution crops of the canvas with the HTML chips drawn on top. No item is cut, overlapped or hidden. A 60-frame sway probe gives one colour per frame on flat parts of the new items (no flicker). No console errors.

**Limits:** at 390 px the whole 7×6 m lab is about 370 px wide. Every wall item is whole and uncovered, and "OmniMind" reads, but small print (certificate titles, the slogan, the queue rows, the door sign) is only a few pixels tall at that size. Making it readable on a phone would need a closer camera or a zoom, which this ticket does not add. At 1280×800 everything reads at native size; the certificates' small second line ("Engineer") is decoration.

**Not checked:** a real phone (only the emulated 390×844 view); the arrival transition from the Room stage after the narrow-view framing change; Safari.

