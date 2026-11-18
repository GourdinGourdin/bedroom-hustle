# AI Hustle launch ad

Scripts that make the 60–90 s launch ad from real gameplay of the deployed game
(ticket `.scratch/playtest-2/issues/08-launch-ad-video.md`). Nothing here is
part of the game build. Everything runs locally and free: no accounts, no keys.

Output (not committed): `out/ai-hustle-ad-16x9.mp4` and `out/ai-hustle-ad-9x16.mp4`.

## Files

- `ad/voice.json`: the voice-over lines, the Kokoro voice and speed, the words shown in gold.
- `ad/edit.json`: the timeline, shot by shot (clip, in-point, length, framing, voice line, headline, stage tag), the music settings and the closing card's text.
- `ad/overlay.html`: how captions, headlines, tags, the logo and the closing card look (game font and colours).
- `ad/build.mjs`: cuts the shots, frames them for 16:9 and 9:16, lays the overlays, mixes and normalises the sound, writes `out/`.
- `capture/build-saves.mjs`: builds the crafted saves with the game's own rules (needs the dev server).
- `capture/record.mjs`: plays each shot in the deployed game from its save and records it (`capture/recorder.mjs`).
- `audio/render-music.mjs`: renders the game's own music to a WAV (needs the dev server).
- `audio/voice.py`: speaks the voice-over with Kokoro-82M and saves each word's timing.
- `capture/peek.mjs`, `capture/sheet.sh`: a screenshot of a save, a contact sheet of a clip.

## Remake it

One-time setup (into ignored folders inside `marketing/`):

```bash
cd marketing && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
```

```bash
cd marketing && python3 -m venv .tools/bootstrap && .tools/bootstrap/bin/pip install uv && UV_PYTHON_INSTALL_DIR=.tools/python .tools/bootstrap/bin/uv python install 3.12 && UV_PYTHON_INSTALL_DIR=.tools/python .tools/bootstrap/bin/uv venv --python 3.12 .tools/kokoro-venv && .tools/bootstrap/bin/uv pip install --python .tools/kokoro-venv/bin/python "kokoro>=0.9.4" soundfile numpy "en_core_web_sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"
```

Playwright uses the Chromium already in `~/Library/Caches/ms-playwright` (build 1248, Playwright 1.64.1). Kokoro downloads its weights (about 330 MB) to `.tools/hf` on first use. espeak-ng is not needed for these lines.

Then, with the game's dev server running (`npm run dev` at the repo root; pass its URL):

```bash
cd marketing && node capture/build-saves.mjs http://localhost:5208 && node audio/render-music.mjs http://localhost:5208 0 40
```

```bash
cd marketing && HF_HOME=.tools/hf .tools/kokoro-venv/bin/python audio/voice.py
```

```bash
cd marketing && node capture/record.mjs && node ad/build.mjs
```

`record.mjs` records the deployed game by default; set `GAME_URL` to record another build. To change a line, edit `ad/voice.json`, rerun `voice.py`, adjust the shot lengths in `ad/edit.json` if needed, and rerun `build.mjs` (`node ad/build.mjs audio` remakes only the sound; `h` or `v` one format).
