# 01: AI Hustle: the name, a logo, and chill music

**What to build:** The game is called **AI Hustle** everywhere a player sees a name: the browser tab title, a favicon, the loading or first screen, the top bar, the end screen, and the share/preview metadata. It gets a real logo authored in code (SVG): a mark plus wordmark that reads well from 16 px (favicon) to a large splash, in the game's clean modern style, distinct from the in-game startup "hustl.ai" sign in the Office stage. Calm background music plays across all six stages (one loop for now), generated in the browser with the Web Audio API (no audio files): a relaxed lo-fi feel, soft, low in the mix, never tiring over a multi-hour session. A music on/off control sits at the top right, in or next to the existing settings menu; the choice is remembered between visits, apart from the game save. Music starts only after the player's first tap or click. Sound effects stay switched off (the owner cut them; `SOUND_ENABLED` stays `false`).

**Blocked by:** None (can start immediately)

**Status:** done

**Model:** Opus 5.5, high effort

Owner's words: "add some chill music, same for all the stages for the moment, the button to turn it on or off should be on the top right where the settings are already"; "rename the game AI Hustle, and create a logo for it". Screenshot: `.scratch/playtest-2/screenshots/browser-tab-title.png` (the tab still says "AI Game" with a generic icon).

- [x] The tab title is "AI Hustle" and the tab shows the new favicon; no player-visible "AI Game" or "Bedroom Hustle" remains
- [x] The logo exists as SVG, looks right at favicon size and large, and is used on the first screen, the top bar (or menu) and the end screen
- [x] Share/preview metadata (title, description, image) uses the new name and logo
- [x] Music plays after the first gesture, loops seamlessly, and is calm and quiet; it pauses while the tab is hidden
- [x] The music toggle is at the top right, works instantly, and survives a reload and a save reset
- [x] Sound effects remain off
- [x] You cannot hear: compose by sound-design reasoning (slow chord progression, soft filtered pads, gentle beat or none, low volume), verify in the browser that audio nodes start and stop as expected, and say plainly the owner must listen
- [x] This ticket owns `index.html`, public assets, the top bar and menu, the end screen's branding, and `src/sound/`. It does not touch stage folders

## Answer

Branch `claude/p2-01-brand-music-3735d4`.

**Name.** The tab title, the share previews (Open Graph and Twitter card: title, description, 1200×630 image) and the page description all say AI Hustle. Nothing player-visible says "AI Game" or "Bedroom Hustle". The site address is still `bedroom-hustle.vercel.app` (the share tags point there); renaming the Vercel project is the owner's call.

**Logo.** A white AI sparkle rising on a gold comet tail, on a violet tile; the wordmark is "AI" in money gold and "Hustle" in white, in the game font. It is deliberately unlike the Office's green "H" hustl.ai sign. The mark is drawn once in `src/ui/brand/mark.ts`; `public/favicon.svg` is generated from it (a test keeps them identical) and the splash in `index.html` uses the same shapes (also tested). PNGs: `favicon-32.png`, `apple-touch-icon.png` (full-bleed, iOS rounds it), `og-image.png`. Iterated three times, looking at real 16 px and 32 px rasters on dark and light tab colours: a stock-chart arrow (generic, mushy at 16 px), then the comet-sparkle (reads at 16 px), then a fix to the tail, whose square end poked out beside the star at large sizes and now tapers in under it.

Where it shows: a loading splash (logo while the game loads, fading out once it is on screen, held at least 1.3 s); the top bar's left end (mark and name on wide screens, mark alone below 1240 px, hidden below 860 px where space is tight); the head of the menu on every screen size; the top of the end screen.

**Music.** `src/sound/musicScore.ts` (what plays, pure and tested), `musicSynth.ts` (the instruments), `music.ts` (the player). A slow lo-fi loop at 72 BPM in F major: eight seventh chords stepping down (Fmaj9, Em7, Dm9, Cmaj9, Bbmaj9, Am7, Gm9, C9sus), a dark filtered pad, a soft electric piano with a slight strum, a round bass, a brushed kick/snare/hat beat muffled at 3.8 kHz, and a sparse pentatonic melody with an echo, all in a soft room reverb. An 8-bar intro without drums, then a 24-bar cycle forever: two grooves and a drumless breakdown; the melody and comping are seeded per bar so they vary from cycle to cycle. It is one continuous scheduled stream, so the "loop" has no seam.

Measured, not heard: rendered offline, two minutes come out at −26 dBFS RMS (background level), peaks −9.7 dBFS (no clipping), never quieter than −34.5 dBFS in any quarter second through the cycle and its wrap-around (no gaps), sections within ~1 dB of each other. Checked live in the browser: no audio context exists before the first tap or click; after it the context runs and bars schedule; the switch stops it within ~0.15 s and suspends the audio; turning it on restarts from the intro; a hidden tab fades out and suspends (the music clock stops), a visible one resumes and fades back in; "off" survives a reload (no audio is even created) and a save reset.

**Switch.** A music-note button beside the menu at the top right (struck through and dimmed when off), stored under `ai-hustle.music`, apart from the save. Music is on by default and starts at the first tap, click or key. Sound effects stay off (`SOUND_ENABLED` is still `false`).

**Not checked.** Nobody has heard the music: the owner must listen, ideally for ten minutes or more, on laptop speakers and headphones. The tab's favicon was checked by its served file and link, not seen in a real tab strip. The splash and end-screen animations were checked by their end state (the test browser was in the background, which pauses CSS animation).
