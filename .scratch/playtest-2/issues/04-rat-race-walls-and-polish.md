# 04: Rat Race: wall items fully visible, and graphics polish

**What to build:** Everything mounted on the lab's walls (signs, the OmniMind logo, posters, certificates, screens, whiteboards, and every wall item an upgrade or promotion adds) is fully visible from the game's camera at every progress level: never cut by the wall edge, hidden behind furniture or racks, overlapping another wall item, or sunk into the wall. Give wall items a planned layout with reserved spots so later purchases never collide with earlier ones. Then keep improving the lab's look: detail, lighting and readability, without clutter.

**Blocked by:** 03 (it fixes the shared people and wall-corner problems this stage also has)

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Owner's words: "the upgrades that are in the form of signs on the wall and logos on the wall and certificates on the wall … sometimes they are cut, we can't see the full words, we can't see the full picture of it because it's under some other things or it's mismatching with some other things".

- [ ] Every wall item is fully readable at empty, mid and fully promoted states, at 1280×800 and phone width
- [ ] No two wall items overlap; none is hidden by furniture, racks or people
- [ ] The scene is visibly more polished than before; nothing new clips or flickers
- [ ] This ticket owns `src/stages/ratrace/` only
