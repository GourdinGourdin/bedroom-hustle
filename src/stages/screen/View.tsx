import { useState } from "react";
import { CARDS_ICON, PixelIcon, PixelScene } from "../../art";
import { CasinoWindow } from "../../casino";
import { ProgressBar, Window } from "../../ui/kit";
import type { StageViewProps } from "../types";
import { claudeAppIcon } from "./icons";
import "./screen.css";
import { setupWallpaper, WALLPAPER_HEIGHT, WALLPAPER_WIDTH } from "./wallpaper";

const ANSWER =
  "Sure! Here is a concise, professional version that keeps your key points, removes the filler, and sounds like you have done this many times before.";

/**
 * The Screen stage's view: the character's desktop. Placeholder from the
 * foundation ticket: a wallpaper, desktop icons, the Claude window where the
 * gig worked by hand runs (click it to work faster), and the casino.
 */
export function ScreenView({ view, act, reducedMotion }: StageViewProps) {
  const [casinoOpen, setCasinoOpen] = useState(false);
  const gig = view.currentGig;
  const typed = gig ? ANSWER.slice(0, Math.floor(ANSWER.length * gig.progress)) : "";

  return (
    <div className="screen-view">
      <PixelScene width={WALLPAPER_WIDTH} height={WALLPAPER_HEIGHT} fit="cover" data={null} setup={setupWallpaper} />

      <div className="screen-icons">
        <button type="button" className="screen-icon" onClick={() => setCasinoOpen(false)}>
          <PixelIcon sprite={claudeAppIcon} scale={3} />
          <span>Claude</span>
        </button>
        <button type="button" className="screen-icon" onClick={() => setCasinoOpen((open) => !open)}>
          <PixelIcon sprite={CARDS_ICON} scale={3} />
          <span>Casino</span>
        </button>
      </div>

      <div className="screen-windows">
        <div className="screen-claude" onPointerDown={() => act({ type: "tap" })}>
          <Window title="Claude" icon={claudeAppIcon} active={!casinoOpen}>
            {gig ? (
              <div className="screen-chat">
                <p className="screen-prompt">&gt; {gig.name}</p>
                <p className="screen-answer">
                  {typed}
                  <span className="screen-caret" data-still={reducedMotion || undefined}>
                    ▌
                  </span>
                </p>
                <ProgressBar value={gig.progress} label={`${gig.name} progress`} />
                <p className="screen-hint">Click the window to work faster</p>
              </div>
            ) : (
              <p className="screen-empty">Pick a {view.stage.labels.gig} in the panel to start.</p>
            )}
          </Window>
        </div>
        {casinoOpen && (
          <div className="screen-casino">
            <CasinoWindow
              money={view.money}
              onResult={(amount) => act({ type: "casinoResult", amount })}
              onClose={() => setCasinoOpen(false)}
              reducedMotion={reducedMotion}
            />
          </div>
        )}
      </div>

      <div className="screen-taskbar">
        <span className="screen-start">Start</span>
        <span className="screen-clock">{view.stage.name.toUpperCase()} OS</span>
      </div>
    </div>
  );
}
