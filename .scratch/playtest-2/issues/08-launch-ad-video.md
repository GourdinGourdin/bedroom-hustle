# 08: Launch ad video (1:00–1:30)

**What to build:** A 60–90 second marketing video for AI Hustle made from real gameplay of the deployed game, with a voice-over and the game's music, cut like a modern mobile-game ad: a hook in the first 3 seconds, fast cuts, big on-screen text, money counters ticking up, each stage shown (early stages lightly bought, later ones nearly complete, the Universe fully built), and a closing card with the logo and the URL. Decisions from the owner:
- **Voice-over: a free, open model run locally**, Kokoro (open weights, no account, no paid service). No paid AI voice. Pick the most natural-sounding English voice it offers, energetic but not shouty.
- **Background music: chill and quiet**, sitting well under the voice (ducked while the voice speaks). Use the game's own generated music (ticket 01), rendered to audio, so there is no licensing question; or another track only if its licence clearly allows commercial use, recorded in the ticket.
- **Study real game ads first.** Before writing the script, research how successful mobile and idle/tycoon game ads are structured (hook in the first seconds, pacing, captions for sound-off viewing, progression and "number go up" moments, call to action, aspect ratios per platform) from reputable sources, and write a short summary of the findings and the choices they led to into this ticket.

Tools: record real gameplay of the deployed game with a scripted browser (crafted saves to reach each stage's state), edit with ffmpeg, captions burned in. Deliver a 16:9 master plus a 9:16 vertical cut for TikTok, Reels and Shorts.

**Blocked by:** 01–07 merged and deployed

**Status:** ready-for-agent (starts once 01–07 are merged and deployed)

**Model:** Opus 5.5, high effort

Owner's words: "create a video of approximately 1min to 1min30, using the best tools you can find (voice, video generation), to be the marketing ad for the game, displaying each stage … using real gameplay video for the game and dynamic advertising strategies".

- [ ] Research summary of what makes game ads work, with sources, and the choices it led to
- [ ] Script and storyboard written in this ticket before recording
- [ ] Every stage appears, from real gameplay of the deployed game
- [ ] Voice-over by Kokoro (local); background music chill and quiet, never covering the voice
- [ ] Captions readable with sound off; logo and URL on the closing card
- [ ] 16:9 master and 9:16 vertical cut, 60–90 s, saved in the repo's `marketing/` folder

## Comments

### Research: what makes game ads work (done before the script)

Sources, most authoritative first:
- TikTok, *Creative best practices for performance ads* (official help centre): put the hook early and state what the ad is about in the first 3 seconds; vertical 9:16, at least 720p; keep key content inside the UI safe zone; on-screen text at 5–10 words per second; use sound or music; end on a clear call to action. https://ads.tiktok.com/help/article/creative-best-practices
- Google / YouTube, *ABCD* framework (Attract, Brand, Connect, Direct), from a Google–Kantar study of 5,000+ ads: grab attention from the first frame, show the brand early and often, connect with emotion or story, and say clearly what to do. https://support.google.com/google-ads/answer/14783551 and https://business.google.com/us/think/future-of-marketing/creative-best-practices-youtube-ads/
- Microsoft Advertising, *Key creative recommendations for mobile game advertising* (200+ game campaigns, 2019–2023): brand at start and end with a persistent logo lifts recall; design for sound off (captions lift recall and favourability); vertical beat horizontal by 4 points on upper-funnel metrics; end cards help; 15–30 s worked best mid-funnel. https://about.ads.microsoft.com/en/blog/post/september-2023/key-creative-recommendations-mobile-game-advertising
- Game UA practitioners (directional, vendor-written): real gameplay beats other content; idle/tycoon ads sell visible progression ("get rich quick", upgrades changing the scene); hooks that demand resolution beat polished brand shots. RocketShip HQ https://www.rocketshiphq.com/?p=2388, CrazyLabs sub-genre cheat sheet https://www.crazylabs.com/?p=15891, Segwise idle case study https://segwise.ai/blog/idle-weapon-shop-playable-ads-strategy
- Loudness: the safe common target for YouTube, TikTok and Instagram is about −14 LUFS integrated with a −1 dBTP true-peak ceiling (none of the three publishes a binding figure for uploads). https://www.forasoft.com/learn/audio-for-video/articles-audio/lufs-targets-per-platform-2026

Choices it led to:
- **Hook in 0–5 s:** open on the finished Universe with a giant "$310 OCTILLION" and "This guy owns space.", then hard-cut to the laptop at $0: "He started in his bedroom, with zero dollars." The $0 → everything contrast is the "number go up" promise.
- **Brand by second 5** (logo over the bedroom, "This is AI Hustle"), the logo in the game's own HUD on every gameplay shot, and again on the closing card.
- **Only real gameplay**, recorded from the deployed game, with real clicks: tapping gigs, saving prompts, an all-in roulette spin, each stage's signature mechanic and each stage goal.
- **Cuts of 2–5 s**, faster at the end (seven 0.4 s cuts of the money counter, Screen to Universe).
- **Captions for sound-off viewers**: every voice line burned in, 2–4 words at a time, key words in gold; a stage tag on each stage.
- **Call to action** on a closing card: logo, URL, "Free · plays in your browser · no sign-up", spoken too.
- **Length:** the owner asked for 60–90 s, longer than the 15–30 s the studies favour, so the first 15 s are built to stand alone (hook, brand, first stage) and could be trimmed into a short cut later.
- **Formats:** 16:9 master for YouTube and the web; a 9:16 reframe for TikTok, Reels and Shorts (gameplay in the middle, HUD above, captions below it, the bottom fifth and the right edge kept clear for the platforms' buttons).
- **Loudness:** −14 LUFS integrated, −1.5 dBTP.

### Script and storyboard (written before the edit; `marketing/ad/edit.json` and `marketing/ad/voice.json` are the same thing as data)

Voice: Kokoro-82M, voice `af_heart` (the only voice graded A in Kokoro's own VOICES.md; the best male voices are C+), speed 1.08: bright and quick but not shouted. Tone: deadpan satire, the game's own jokes.
Music: the game's own generated lo-fi loop (ticket 01), rendered offline from `src/sound`, started at bar 8 where the groove begins, about 11–16 dB under the voice, rising in the gaps, fading out over the last 2.5 s.

Stage states (crafted saves built with the game's own rules, `marketing/capture/build-saves.mjs`):
Screen from $0 (one gig) and lightly bought ($46K, 3 gigs, a few prompts, one comfort); Room, Rat Race, Office and World with everything bought but the stage goal, and the goal affordable so it is bought on camera; Universe with everything but the last wonder (bought on camera, end screen), and Universe fully built for the hook and the zoom.

| Time (s) | Shot | Gameplay | Voice-over | On screen |
|---|---|---|---|---|
| 0.0–2.2 | Hook | Universe fully built, zooming out | "This guy owns space." | $310 OCTILLION |
| 2.2–5.1 | Hook | Screen at $0, tapping the first gig | "He started in his bedroom, with zero dollars." | $0 |
| 5.1–10.1 | Brand | Room, agents earning | "This is AI Hustle. The idle game where AI does the work, and you take the credit." | Logo |
| 10.1–14.0 | Screen | Tapping microtasks, money ticking up | "Tap through microtasks. Summarise a PDF nobody read." | Tag 1 · The Screen |
| 14.0–16.8 | Screen | Saving prompts (automation) | "Save a prompt, and it works for you. Forever." | |
| 16.8–19.4 | Screen | Casino: roulette, red, all in, spin | "Feeling lucky? Bet it all at the casino." | |
| 19.4–22.0 | Screen | The ball lands: "Winner +$47K. You are basically a quant now." | — | |
| 22.0–23.9 | Screen | Buying "Set up a real desk": stage card | "Then buy a real desk, and level up." | |
| 23.9–26.7 | Room | Camera pulls out of the screen into the bedroom | — | Tag 2 · The Room |
| 26.7–31.1 | Room | Tapping, "Post a thread" (income ×2) | "Hire AI agents. Post a thread. Double your income while you sleep." | |
| 31.1–35.3 | Rat Race | OmniMind lab; performance review "Exceeds expectations" collected | "Get hired by OmniMind. Rerun the evals until they pass." | Tag 3 · The Rat Race |
| 35.3–39.2 | Office | hustl.ai office; Series B investor offer accepted | "Quit. Found your own startup. Investors? Take the money." | Tag 4 · The Office |
| 39.2–43.6 | World | Globe turned by hand; a regulation headline freezes Europe | "Go public. Take every market on Earth. Become too big to regulate." | Tag 5 · The World |
| 43.6–45.9 | World | Buying "Too big to regulate": Universe card ("Fortunately, there is up.") | "And when Earth runs out, go up." | |
| 45.9–47.7 | Universe | Earth and Moon alone in space | — | Tag 6 · The Universe |
| 47.7–50.1 | Universe | Anomaly appears and is claimed | — | |
| 50.1–55.7 | Universe | Buying "Simulate a guy learning AI in his bedroom": the end screen | "The final purchase? A simulation of a guy, learning AI, in his bedroom." | |
| 55.7–58.5 | Montage | Seven 0.4 s cuts of the money counter, $0 → $310Oc | — | NUMBER GO UP |
| 58.5–64.7 | Closing card | Logo, line, URL over the blurred star map | "AI Hustle. Free to play, right in your browser. Start your hustle now." | Logo · "Learn AI. Automate everything. Own space." · bedroom-hustle.vercel.app · "Free · plays in your browser · no sign-up" |

Music cues: groove from the first frame; dips under each line; comes up for the roulette result, the stage cards, the anomaly and the montage; fades under the closing line.
