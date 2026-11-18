"""Voice-over for the ad, spoken by Kokoro-82M (open weights, run locally).

Reads ad/voice.json and writes, for each line, work/audio/vo/<id>.wav (24 kHz
mono) and <id>.json (its length and each word's start and end, for the
captions).

    .tools/kokoro-venv/bin/python audio/voice.py
"""
import json
import pathlib

import numpy as np
import soundfile as sf
from kokoro import KPipeline

root = pathlib.Path(__file__).resolve().parent.parent
spec = json.loads((root / "ad" / "voice.json").read_text())
out = root / "work" / "audio" / "vo"
out.mkdir(parents=True, exist_ok=True)

pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
RATE = 24000
for line in spec["lines"]:
    chunks, words, offset = [], [], 0.0
    for result in pipeline(line["text"], voice=line.get("voice", spec["voice"]), speed=line.get("speed", spec["speed"])):
        audio = result.audio.numpy()
        for token in result.tokens or []:
            if token.start_ts is None or not any(c.isalnum() for c in token.text):
                continue
            words.append({"text": token.text, "start": round(offset + token.start_ts, 3), "end": round(offset + token.end_ts, 3)})
        chunks.append(audio)
        offset += len(audio) / RATE
    audio = np.concatenate(chunks)
    # Trim the silence Kokoro leaves at both ends, keeping a short breath.
    loud = np.nonzero(np.abs(audio) > 0.01)[0]
    start = max(0, loud[0] - int(0.04 * RATE))
    end = min(len(audio), loud[-1] + int(0.12 * RATE))
    audio = audio[start:end]
    shift = start / RATE
    for w in words:
        w["start"] = round(max(0.0, w["start"] - shift), 3)
        w["end"] = round(max(0.0, w["end"] - shift), 3)
    sf.write(out / f"{line['id']}.wav", audio, RATE)
    (out / f"{line['id']}.json").write_text(json.dumps({"text": line["text"], "seconds": round(len(audio) / RATE, 3), "words": words}))
    print(f"{line['id']:10s} {len(audio) / RATE:5.2f}s  {line['text']}")
