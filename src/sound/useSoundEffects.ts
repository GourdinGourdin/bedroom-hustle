import { useEffect, useRef } from "react";
import type { GameView } from "../rules/rules";
import { RateLimiter, soundEvents, soundSnapshot } from "./events";
import { installAudioUnlock, play } from "./sound";

/**
 * Plays the game's sound effects by watching the game view change: a gig
 * paying, a purchase, a milestone, a new stage, a casino result, a review.
 * Gig-paid sounds are rate limited, and gigs paid only by automation are
 * limited much harder, so late-game income is not a wall of noise.
 */
export function useSoundEffects(view: GameView): void {
  useEffect(() => installAudioUnlock(), []);

  const previous = useRef(soundSnapshot(view));
  const limits = useRef({
    /** Any gig paid: at most 4 blips in 1.2 seconds, 110 ms apart. */
    gig: new RateLimiter(4, 1200, 110),
    /** Gigs paid by automation alone: one blip every 2.5 seconds at most. */
    agentGig: new RateLimiter(1, 2500),
  });

  useEffect(() => {
    const now = soundSnapshot(view);
    const events = soundEvents(previous.current, now);
    previous.current = now;
    const time = performance.now();
    for (const event of events) {
      if (event === "agentGigPaid") {
        if (limits.current.agentGig.allow(time) && limits.current.gig.allow(time)) play("gigPaid");
      } else if (event === "gigPaid") {
        if (limits.current.gig.allow(time)) play("gigPaid");
      } else {
        play(event);
      }
    }
  });
}
