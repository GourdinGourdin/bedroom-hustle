import type { ThreadView } from "../../rules/rules";

/** A countdown as m:ss, rounded up so it never shows 0:00 while time is left. */
export function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function BubbleIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4H6.5A2.5 2.5 0 0 1 4 13.5z" />
      <path d="M8 7.5h8M8 11h5" />
    </svg>
  );
}

/**
 * "Post a thread", near the Room's view: a big button when a thread can be
 * posted, the time left while one is live (income multiplied), and the
 * cooldown until the next one.
 */
export function ThreadControl({ thread, onPost }: { thread: ThreadView; onPost: () => void }) {
  const state = thread.active ? "live" : thread.canPost ? "ready" : "cooldown";
  const share = thread.active
    ? thread.activeRemainingSeconds / thread.durationSeconds
    : state === "cooldown"
      ? 1 - thread.cooldownRemainingSeconds / thread.cooldownSeconds
      : 1;
  const multiplier = `×${thread.incomeMultiplier}`;
  return (
    <div className="room-thread" data-state={state} onPointerDown={(event) => event.stopPropagation()} aria-live="polite">
      <button type="button" className="room-thread-btn" disabled={!thread.canPost} onClick={onPost}>
        <span className="room-thread-icon">
          <BubbleIcon />
        </span>
        <span className="room-thread-text">
          {state === "live" ? (
            <>
              <span className="room-thread-title">
                <span className="room-thread-dot" aria-hidden="true" />
                Thread is live
              </span>
              <span className="room-thread-sub">
                Income {multiplier} · {clock(thread.activeRemainingSeconds)} left
              </span>
            </>
          ) : state === "ready" ? (
            <>
              <span className="room-thread-title">Post a thread</span>
              <span className="room-thread-sub">
                Income {multiplier} for {clock(thread.durationSeconds)}
              </span>
            </>
          ) : (
            <>
              <span className="room-thread-title">Post a thread</span>
              <span className="room-thread-sub">Ready in {clock(thread.cooldownRemainingSeconds)}</span>
            </>
          )}
        </span>
        {state === "live" && <span className="room-thread-mult">{multiplier}</span>}
      </button>
      {state !== "ready" && (
        <span className="room-thread-bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${Math.min(1, Math.max(0, share))})` }} />
        </span>
      )}
    </div>
  );
}
