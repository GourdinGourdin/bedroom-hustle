# 01: AI Hustle: the name, a logo, and chill music

**What to build:** The game is called **AI Hustle** everywhere a player sees a name: the browser tab title, a favicon, the loading or first screen, the top bar, the end screen, and the share/preview metadata. It gets a real logo authored in code (SVG): a mark plus wordmark that reads well from 16 px (favicon) to a large splash, in the game's clean modern style, distinct from the in-game startup "hustl.ai" sign in the Office stage. Calm background music plays across all six stages (one loop for now), generated in the browser with the Web Audio API (no audio files): a relaxed lo-fi feel, soft, low in the mix, never tiring over a multi-hour session. A music on/off control sits at the top right, in or next to the existing settings menu; the choice is remembered between visits, apart from the game save. Music starts only after the player's first tap or click. Sound effects stay switched off (the owner cut them; `SOUND_ENABLED` stays `false`).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Model:** Opus 5.5, high effort

Owner's words: "add some chill music, same for all the stages for the moment, the button to turn it on or off should be on the top right where the settings are already"; "rename the game AI Hustle, and create a logo for it". Screenshot: `.scratch/playtest-2/screenshots/browser-tab-title.png` (the tab still says "AI Game" with a generic icon).

- [ ] The tab title is "AI Hustle" and the tab shows the new favicon; no player-visible "AI Game" or "Bedroom Hustle" remains
- [ ] The logo exists as SVG, looks right at favicon size and large, and is used on the first screen, the top bar (or menu) and the end screen
- [ ] Share/preview metadata (title, description, image) uses the new name and logo
- [ ] Music plays after the first gesture, loops seamlessly, and is calm and quiet; it pauses while the tab is hidden
- [ ] The music toggle is at the top right, works instantly, and survives a reload and a save reset
- [ ] Sound effects remain off
- [ ] You cannot hear: compose by sound-design reasoning (slow chord progression, soft filtered pads, gentle beat or none, low volume), verify in the browser that audio nodes start and stop as expected, and say plainly the owner must listen
- [ ] This ticket owns `index.html`, public assets, the top bar and menu, the end screen's branding, and `src/sound/`. It does not touch stage folders
