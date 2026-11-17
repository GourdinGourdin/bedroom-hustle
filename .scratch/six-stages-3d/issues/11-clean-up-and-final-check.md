# 11: Clean-up and final check

**What to build:** The release is made whole. The old drawing library and the pixel-art module are removed now that no stage uses them, along with pixel fonts and any dead code and unused dependencies. Then the whole game is checked as a player would see it, and what is found is fixed: one consistent look across all six stages and every panel, readable text and tap targets at phone width, stage transitions, the end screen, the light quality mode on every 3D stage, reduced motion, and no console errors anywhere. The temporary side-panel controls from ticket 02 are gone wherever a stage has its own control.

**Blocked by:** 09, 10

**Status:** done

**Model:** Opus 5.5, high effort

Spec: `.scratch/six-stages-3d/spec.md` (stories 71–74, 80–83)

- [x] PixiJS, the pixel-art module and the pixel fonts are removed; typecheck, tests and build pass
- [x] Every stage is opened in the browser nearly empty and fully bought, at 1280×800 and phone width, in full and light modes; problems found are fixed or listed
- [x] Each signature mechanic is triggered once in the browser and works with its proper control
- [x] Each stage change and the end of a run are played through once in the browser
- [x] The built game's download size is reported, and anything unusually heavy is noted
- [x] The report lists what was checked, what was fixed and what remains

## Answer

Branch `claude/v3-11-final-check-b07a83`. Checked in Claude's browser pane by crafting saves (createGame + applyAction, `stageIndex`, saveGame, page save blocked), as a player would see it.

### Removed
- PixiJS (`pixi.js` dependency) and the whole pixel-art module `src/art` (palette, sprites, PixelIcon, PixelScene, iso helper, shell pixel icons). Pixel font packages were already gone; the leftover pixel-font CSS aliases (`--font-pixel`, `--font-num`, `--font-caps`, `--px`) are removed.
- The temporary signature control (`src/ui/SignatureControl.tsx`) from the side panel. Checked first that each stage's own control covers it: Room thread button (post, live countdown, cooldown), Rat Race review panel (clock, hand count, grades) and review card (collect), Office offer card (accept) and "Next investor in", World banner (boost/freeze, lobby button) and "next headline in", Universe anomaly button (payout, time left). The Universe had no "next anomaly" countdown, which the temporary control showed; added a small "Scanning deep space · next anomaly in m:ss" chip like the Office's.
- Dead code: the kit's unused `Panel` component and its CSS, unused `icon` props on `Button`/`Window`, `getQualitySetting`, the throwaway v1 economy prototype (`prototype/economy/balance.mjs`, `play.mjs`), the pixel-scene CSS.

### Icons
Every stage's icons were 16x16 pixel sprites from `src/art`. They are now clean line glyphs on a 24-unit grid in one shared set, `src/ui/icons/` (the Screen stage's desktop glyphs moved there and grew to ~80 glyphs). An icon is `{ glyph, tone }`; each stage's `icons.ts` is a short table. `<Icon>` draws a glyph bare or on a tinted rounded tile. Stage `accent` is now a token name (`var(--c-<accent>)`), no longer a palette key. Tests check every item of every stage has an icon with a known glyph.

### Checked
- Every stage nearly empty and fully bought, at 1280x800 and 375x812 (and 320 wide for the top bar), in full and light quality. Light mode drops shadows and keeps every scene readable; Auto picks light on a slow frame rate.
- Each signature mechanic triggered with its own control: casino (blackjack hand, money deducted), thread (pay doubled, "Thread is live"), review (Meets expectations card, bonus collected), funding (offer accepted, countdown restarted), headline (East Asia freeze, lobbyists paid, freeze lifted), anomaly (claimed, payout shown, countdown restarted).
- Every stage change bought from the panel: Screen to Room (pull-out from the monitor), Room to Rat Race, Rat Race to Office, Office to World, World to Universe; then the final goal, the end screen, and "Run the simulation again" (back to the Screen, "1 run done").
- Reduced motion (script side, by overriding matchMedia): no blinds, no pull-out, the next stage appears straight after the card. The stylesheets' global reduced-motion rule covers every CSS animation.
- No console errors from the game in any of the above.

### Fixed
- Phone width: the tab markers ("!") covered the end of the tab names ("Upgrade!", "Wonder!"); on narrow tabs they are now small dots in the corner.
- Phone width: a long money figure ran under the menu button (at 320 px "$241.5Oc" overflowed). The figure now scales with the screen and the coin hides below 380 px; at 320 px it ends 40 px before the menu.
- Phone width: the final goal's name was cut ("…in his bedroo…"); it now wraps.
- Phone width, Screen fully bought: the Claude window's list of five microtasks spilled up over the window's title bar. The list now starts at the top and scrolls inside the window when it does not fit (still centred when it does).
- `index.html` theme colour still used the old pixel palette's ink; now the current background.

### Remains (not fixed)
- Screen at 1280x800 fully bought: the desktop's decorative icons wrap into a second column, so "Side projects" and "Trash" sit behind the Claude window (their labels faintly show through the glass). They only highlight on click.
- World at phone width: a headline banner covers about half the globe while it is up (30 s).
- Big money abbreviations past trillions (Qa, Qi, Sx, Sp, Oc) are correct but not self-explanatory.
- Not checked: a real phone or a real slow device (only emulated sizes), and the CSS side of reduced motion in a browser (the tools cannot emulate that media query).
- The browser pane was hidden, so frames were driven by a temporary timer shim in `index.html` (not committed).

### Download size
Built game (`npm run build`): 1.3 MB on disk. A first visit downloads about 380 KB compressed: script 1,150 KB (322 KB gzip), stylesheet 90 KB (19 KB gzip), one Nunito font file 39 KB (the other four subsets load only for other alphabets). three.js is about 800 KB of the script (about 197 KB gzip): the heavy part, as expected for 3D. Possible later saving: load the 3D stages on demand so the Screen stage (no 3D) starts with a smaller script.
