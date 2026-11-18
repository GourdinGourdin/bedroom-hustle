import { useEffect, useState } from "react";
import { Button } from "../ui/kit";
import { installMusic, isMusicOn, onMusicChange, setMusicOn } from "./music";

/**
 * The top bar's music switch, beside the menu. Mounting it also starts
 * listening for the first gesture (when music may begin) and for the tab
 * being hidden. The choice is remembered apart from the save.
 */
export function MusicButton() {
  const [on, setShown] = useState(isMusicOn);
  useEffect(() => installMusic(), []);
  useEffect(() => onMusicChange(setShown), []);
  const label = on ? "Turn music off" : "Turn music on";
  return (
    <div className="hud-menu hud-music">
      <Button size="sm" aria-label={label} aria-pressed={on} title={label} data-on={on || undefined} onClick={() => setMusicOn(!on)}>
        <MusicGlyph on={on} />
      </Button>
    </div>
  );
}

/** Two beamed notes; struck through when the music is off. */
function MusicGlyph({ on }: { on: boolean }) {
  return (
    <svg className="hud-music-glyph" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 17V6.5l10-2.5V15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="6.5" cy="17.5" rx="2.8" ry="2.3" fill="currentColor" />
      <ellipse cx="16.5" cy="15.5" rx="2.8" ry="2.3" fill="currentColor" />
      {!on && <path d="M3.5 3.5l17 17" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}
