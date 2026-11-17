import { useEffect, useState } from "react";
import { Button } from "../ui/kit";
import { SOUND_ENABLED, isMuted, onMutedChange, setMuted } from "./sound";

/** The top bar's sound switch, or nothing while sound is switched off. */
export function MuteButton() {
  return SOUND_ENABLED ? <MuteSwitch /> : null;
}

/** The switch itself. The choice is remembered apart from the save. */
function MuteSwitch() {
  const [muted, setShown] = useState(isMuted);
  useEffect(() => onMutedChange(setShown), []);
  const label = muted ? "Turn sound on" : "Mute sound";
  return (
    <div className="hud-menu hud-sound">
      <Button size="sm" aria-label={label} aria-pressed={muted} title={label} onClick={() => setMuted(!muted)}>
        <SpeakerGlyph muted={muted} />
      </Button>
    </div>
  );
}

function SpeakerGlyph({ muted }: { muted: boolean }) {
  return (
    <svg className="hud-sound-glyph" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="currentColor" />
      {muted ? (
        <path d="M13 7.5l4.5 5M17.5 7.5l-4.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      ) : (
        <path
          d="M13 7.2a4 4 0 0 1 0 5.6M15.2 5a7 7 0 0 1 0 10"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </svg>
  );
}
