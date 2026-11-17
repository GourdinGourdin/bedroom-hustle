# 04: Screen restyle, the pull-out into the Room, and threads

**What to build:** The Screen stage stays a flat computer desktop but is redrawn in the clean modern look: desktop, icons, the Claude window, the casino (blackjack and roulette) and the spam pop-up. Behaviour is unchanged. When the player buys the Screen's stage goal, the camera pulls out of the computer screen into the 3D bedroom; with reduced motion this is a simple fade. In the Room, "Post a thread" gets a proper control near the view with its cooldown shown, and the room reacts while a thread is live (phone buzzing, notifications, a glow on the screen).

**Blocked by:** 02, 03

**Status:** done

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 8, 9, 41–44, 53, 70, 74)

- [x] The Screen stage uses the new tokens throughout; nothing pixel-styled remains in it
- [x] Claude window (including minimise), casino games and the one-time spam pop-up behave exactly as before
- [x] Buying "Set up a real desk" plays the pull-out transition into the 3D Room; reduced motion gets a fade
- [x] The Room has a "Post a thread" control near the view showing the active time and the cooldown
- [x] The room visibly reacts while a thread is live
- [x] Checked in the browser at 1280×800 and phone width; the casino window fits
- [x] This ticket owns the Screen stage's folder, the casino folder and the Room's thread control and reaction

## Comments

**Done (v3-04 session).**

- **Screen** (`src/stages/screen/`): every pixel sprite and the PixiJS wallpaper are gone from the view. New `glyphs.tsx` (line icons and gradient app tiles), `wallpaper.tsx` (one SVG: soft indigo waves by default, a city at dusk once the wallpaper is bought). `screen.css` rewritten on the tokens: frosted widgets, floating taskbar, glass dock of saved prompts, chat bubbles, a loud gradient spam pop-up. `sprites.ts` and `wallpaper.ts` deleted. `icons.ts` (the stage's icons for the side panel and top bar) is unchanged: they are the shell's stage icons, like every stage's.
- **Casino** (`src/casino/`): cards are HTML (rank, suit, court panel), chips are CSS, the wheel is drawn smooth on a canvas at screen resolution (same pose maths, same tests). `sprites.ts` replaced by `cards.ts` (names, rank letters, chip colours). `CasinoWindow` props unchanged. On phones the casino window takes the whole desktop width and scrolls inside it.
- **Thread** (`src/stages/room/ThreadControl.tsx`, `room.css`): a button in the view's bottom-left corner; while live it shows "Thread is live", ×2 and the time left with a draining bar; then "Ready in m:ss" with a filling bar. A compact pill on phones.
- **Room reaction** (`room3d.ts`): while a thread is live the phone buzzes in bursts with its screen flashing, a pink light glows over it, notifications ("♥ 412 likes", "+38 followers", ...) rise above it, and the monitor turns pink with a "Your thread is going viral" banner.
- **Pull-out** (`src/stages/room/arrival.ts`): after buying "Set up a real desk" the Room holds the camera inside the monitor (drawn as the laptop's desktop) behind the stage card, dimmed instead of the blinds; "Start the Room stage" pulls the camera out over the character's shoulder to the usual framing in 2.8 s. Reduced motion: the usual blinds, then the room fades in.

Outside the owned area (small, additive):
- `src/scene3d/host.ts` + `index.ts`: `CameraShot` and `SceneHost.setShot(shot, mix)` (blend from the base framing to a close shot, with zoom and an optional near cut). Nothing changes for scenes that do not call it.
- `src/ui/stageArrival.ts` (new): the `stage-arrival` window event contract.
- `src/ui/overlays.tsx`: `StageTransition` sends the event when its card appears and when the player starts; a listener can ask for `seeThrough`.
- `src/ui/styles.css`: `.transition[data-see-through]` (no blinds, a light dim, a fade out).
