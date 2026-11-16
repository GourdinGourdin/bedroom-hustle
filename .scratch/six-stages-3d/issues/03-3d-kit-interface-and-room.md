# 03: 3D kit, new interface look, and the Room in 3D

**What to build:** The game's new look, proven on one stage. A shared 3D kit (renderer set-up, fixed isometric camera with a light sway, lighting rig with soft shadows, named materials, reusable low-poly pieces such as desk, chair, monitor, shelf, plant and person, quality modes, pausing when the tab is hidden) and the Room stage rebuilt on it as a lit low-poly 3D bedroom. The interface drops the pixel look: rounded panels, soft shadows, one friendly rounded font bundled with the game, big clear numbers. The layout is unchanged.

Start from the 3D half of the art-style prototype on branch `claude/prototype-art-style-d789f8` (folder `prototype/art-style/`); the owner chose that look by eye, so match or beat it. The vector half is not used. ADR 0002 records the decision.

The other stage views keep working as they are until their own tickets; only the shared interface look changes around them.

**Blocked by:** None (can start immediately, in parallel with 01)

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 60–66, 71–73, 80–83, 85)

- [ ] A shared 3D kit exists and the Room view is built only from it
- [ ] The Room shows the character at his desk with a clearly visible screen, the bed, and the shelf rack; every equipment and lifestyle purchase appears in the scene
- [ ] Agents are separate objects that never overlap; large counts stay tidy, with a counter past a visual limit
- [ ] Idle animation: typing while a gig runs by hand, blinking agent lights, gentle camera sway
- [ ] Full and light quality modes; the game measures frame time early in a scene and drops to light when slow; a setting forces either mode
- [ ] Reduced motion replaces camera movement with stillness or fades; the scene stops drawing while the tab is hidden
- [ ] Design tokens and the kit components (panel, button, window, progress bar) have the new look, keeping their names and props; pixel fonts are no longer used by the shell
- [ ] Checked in the browser: empty room, mid game and fully bought, at 1280×800 and at phone width, in full and light modes, with no console errors
- [ ] A short hand-over note under `## Comments` lists the kit's pieces and how a stage scene uses them, for tickets 04–08
- [ ] This ticket owns the shared interface files, the new 3D kit and the Room stage's view. It does not touch the rules module or the stage registry
