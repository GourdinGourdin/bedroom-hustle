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
