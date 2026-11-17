# 03: 3D kit, new interface look, and the Room in 3D

**What to build:** The game's new look, proven on one stage. A shared 3D kit (renderer set-up, fixed isometric camera with a light sway, lighting rig with soft shadows, named materials, reusable low-poly pieces such as desk, chair, monitor, shelf, plant and person, quality modes, pausing when the tab is hidden) and the Room stage rebuilt on it as a lit low-poly 3D bedroom. The interface drops the pixel look: rounded panels, soft shadows, one friendly rounded font bundled with the game, big clear numbers. The layout is unchanged.

Start from the 3D half of the art-style prototype on branch `claude/prototype-art-style-d789f8` (folder `prototype/art-style/`); the owner chose that look by eye, so match or beat it. The vector half is not used. ADR 0002 records the decision.

The other stage views keep working as they are until their own tickets; only the shared interface look changes around them.

**Blocked by:** None (can start immediately, in parallel with 01)

**Status:** done

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 60–66, 71–73, 80–83, 85)

- [x] A shared 3D kit exists and the Room view is built only from it
- [x] The Room shows the character at his desk with a clearly visible screen, the bed, and the shelf rack; every equipment and lifestyle purchase appears in the scene
- [x] Agents are separate objects that never overlap; large counts stay tidy, with a counter past a visual limit
- [x] Idle animation: typing while a gig runs by hand, blinking agent lights, gentle camera sway
- [x] Full and light quality modes; the game measures frame time early in a scene and drops to light when slow; a setting forces either mode
- [x] Reduced motion replaces camera movement with stillness or fades; the scene stops drawing while the tab is hidden
- [x] Design tokens and the kit components (panel, button, window, progress bar) have the new look, keeping their names and props; pixel fonts are no longer used by the shell
- [x] Checked in the browser: empty room, mid game and fully bought, at 1280×800 and at phone width, in full and light modes, with no console errors
- [x] A short hand-over note under `## Comments` lists the kit's pieces and how a stage scene uses them, for tickets 04–08
- [x] This ticket owns the shared interface files, the new 3D kit and the Room stage's view. It does not touch the rules module or the stage registry

## Comments

### Hand-over: the 3D kit (`src/scene3d/`), for tickets 04–08

Import everything from `src/scene3d` (index.ts). The Room (`src/stages/room/View.tsx`, `room3d.ts`) is the worked example.

**How a stage scene is built**
1. In the stage's `View.tsx`, render `<Scene3D data={...} options={OPTIONS} setup={setupX} reducedMotion={reducedMotion}>` inside `<div className="stage-view">`. Children of `Scene3D` are HTML drawn over the scene (signature-mechanic controls near the view go there).
2. `OPTIONS: SceneHostOptions` (module level): `camera.bounds` is the box in room units that must always fit (`min`/`max` as `[u, v, z]`); optional `elevation` (30°), `azimuth` (45°), `padding`, `sway` (1.2°). `lights` (`keyFrom`, `fillFrom`, hemisphere colours), `background`, `exposure`, `bloom`, `occlusion`.
3. `setupX(host)` (module level) builds the static room into `host.root` once and returns `(data, frame) => void`, called every frame with the latest data. Use `Rebuildable` for parts that change on a purchase: `const furniture = new Rebuildable(host); furniture.update(key, (b, onFrame) => {...})` rebuilds only when `key` changes, disposes the old build and its animations; call `furniture.frame(f)` from the update.
4. `host.label()` pins an HTML chip (`.scene3d-label`) to a point (`at(u, v, z)`) or an object (`follow`); use it for counters past a visual limit. `host.frameBounds(bounds)` re-frames the camera (Universe pull-back).

**Coordinates.** Room units are 10 cm; u along the right-hand back wall, v along the left-hand back wall, z up; back corner at u = v = 0; camera looks from +u +v. `W(u, v, z)` converts to Three's (x, y, z) = (u, z, v).

**Builder** (`core.ts`): `box` (rounded, by min corner and size), `cyl`, `sphere`, `limb` (movable rod), `tube`, `lathe`, `pic` (a flat picture on a wall "L"/"R" or the floor "T"), `place(group, u, v, z, yaw)`, `child()`. Materials: `mat(color, {rough, metal, emissive, ei, flat})` is shared and cached (never animate it); `glow(color, intensity)` for anything that blinks; `unlit(texture)` for screens; `printed(texture)` for posters. Textures: `LiveTexture` (Canvas 2D, redraw with `.draw(fn)`; screens, signs), `svgTexture`, `canvasTexture`, `plankTexture`, `wallTexture`. Colours: `COLORS`, `GIG_COLORS` (one per gig, seven).

**Pieces** (`pieces.ts`), each in its own group with its front facing +v; yaw π/2 turns it to face +u, π to face −v:
- `roomShell(b, {size, wall, planks|floorColor, wallLeft, wallRight, trim})`: floor slab and two back walls.
- `desk({width, depth, height, style: "wood"|"standing"|"office"})`: back edge at v = 0; returns `top`.
- `monitor({width, height, lift, px, glowColor})`: origin at the stand on the desk top; returns `screen` (a LiveTexture) and its glow light.
- `keyboard(rgb)`, `chair(gaming)`, `plant()`, `floorLamp()`.
- `person(look, "sit"|"stand")`: `setTyping(on)` and `frame(f)`; `HERO` is the main character's look, `lookFor(i)` gives repeatable varied looks for colleagues and employees. A seated person's origin is the seat centre, same as `chair`; hands reach 6.6 units forward at desk height 7.6.
- `rack({cols, rows, width, height, depth, color, inner, strip})`: open shelving; `cell(i)` gives one cubby per thing, so things never overlap.
- `bot(color, phase)`: an agent robot (blinking LED and eyes); a GPU or a fleet can follow the same pattern.
- `distribute(counts, cap)` / `hiddenCount(counts, cap)` (`slots.ts`, tested): which group each of at most `cap` slots shows, every owned group at least once, and how many are not drawn (for the counter label).

**Quality, motion, pausing** are handled by `SceneHost`; scenes do nothing special. Full: shadows, ambient occlusion, bloom, pixel ratio up to 2. Light: no shadows or post-processing, point and spot lights off (mark one with `keepInLight(light)` to keep it), pixel ratio ≤ 1.25. With the setting on Auto, the host measures frame time from the 1st to the ~4th second of a scene and drops to light for the visit if the median frame is over ~31 ms. The setting (`QualityControl`, in the top bar menu) is stored under `ai-game.quality`. Reduced motion: no camera sway; scenes get `frame.reducedMotion` and should keep things still (the kit's pieces do). The loop stops while the tab is hidden.

**Interface.** Tokens in `src/ui/tokens.css`: roles (`--surface`, `--raised`, `--well`, `--text*`, `--money`, `--income`, `--accent`), `--r-sm…xl` corners, `--shadow-sm/md/lg`, `--font-ui` (Nunito, bundled; the old `--font-num/pixel/caps` now point to it), `--scene-bg`. Kit components (Panel, Button, Window, ProgressBar) kept their names and props. Stage icons are still the pixel sprites from `src/art` (they are icons, not fonts); replacing them is not part of this ticket.

**Notes for later tickets.** The phone on the nightstand is named `room-phone` (and `room-phone-screen`) for ticket 04's thread reaction. In development, the mounted scene's host is on `window.__scene3d`; with the browser pane hidden no animation frames run, so step frames by hand (`h.t += 1/30; h.drawFrame(1/30)`). The Office and World views still use PixiJS; `src/art` and pixi.js stay until ticket 11.
