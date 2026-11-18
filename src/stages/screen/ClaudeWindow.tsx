import type { Action, GigView } from "../../rules/rules";
import { ProgressBar, Window, formatPayout } from "../../ui/kit";
import { AppTile, Glyph } from "./glyphs";
import { chatFrame, exchangeFor } from "./scripts";

export interface ClaudeWindowProps {
  gig: GigView | null;
  /** The gigs that can be started, for the suggestions shown before the first one. */
  startable: GigView[];
  /** Completions by hand so far: picks which exchange the window shows. */
  handCompleted: number;
  /** "The paid plan" is owned: gold chrome and a PRO badge. */
  pro: boolean;
  /** "Wi-Fi that reaches the bed" is owned; until then the connection is shaky. */
  goodWifi: boolean;
  active: boolean;
  gigNoun: string;
  reducedMotion: boolean;
  act: (action: Action) => void;
  onFocus: () => void;
  /** Shrunk to a strip with the gig and its progress, so the desktop shows. */
  minimised: boolean;
  onToggleMinimised: () => void;
  /** For dragging the window around the desktop by its title bar. */
  itemRef?: (el: HTMLElement | null) => void;
  /** A press on the title bar: may become a drag; `tap` works the gig if it was a plain click. */
  onTitlePress?: (event: React.PointerEvent, tap?: () => void) => void;
}

/**
 * The Claude app: where microtasks are worked by hand. The prompt types
 * itself into the composer, is sent, Claude thinks for a beat, then the
 * answer fills in line by line as the gig progresses. Clicking anywhere in
 * the window works faster.
 */
export function ClaudeWindow({
  gig,
  startable,
  handCompleted,
  pro,
  goodWifi,
  active,
  gigNoun,
  reducedMotion,
  act,
  onFocus,
  minimised,
  onToggleMinimised,
  itemRef,
  onTitlePress,
}: ClaudeWindowProps) {
  const exchange = gig ? exchangeFor(gig.id, handCompleted) : null;
  const frame = gig && exchange ? chatFrame(exchange, gig.progress) : null;
  // While the next prompt is typed, the last delivered exchange stays on screen, dimmed.
  const previous = gig && frame?.phase === "typing" && handCompleted > 0 ? exchangeFor(gig.id, handCompleted - 1) : null;
  const caret = (
    <span className="screen-caret" data-still={reducedMotion || undefined} aria-hidden="true" />
  );

  return (
    <div
      ref={itemRef}
      className="screen-claude"
      data-pro={pro || undefined}
      data-working={gig ? true : undefined}
      data-min={minimised || undefined}
      onPointerDown={(event) => {
        onFocus();
        const tap = gig ? () => act({ type: "tap" }) : undefined;
        // The title bar drags the window; a plain click on it still works the gig, on release.
        if (onTitlePress && (event.target as Element).closest(".window-bar")) onTitlePress(event, tap);
        else tap?.();
      }}
    >
      <button
        type="button"
        className="screen-min-btn"
        aria-label={minimised ? "Restore Claude window" : "Minimise Claude window"}
        title={minimised ? "Restore" : "Minimise"}
        aria-expanded={!minimised}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={onToggleMinimised}
      >
        <span aria-hidden="true" data-icon={minimised ? "restore" : "min"} />
      </button>
      <Window
        title={
          <>
            <AppTile glyph="claude" tone="claude" size={20} />
            Claude{pro && <span className="screen-pro-badge">PRO</span>}
          </>
        }
        active={active}
      >
        {minimised ? (
          <div className="screen-strip">
            {gig ? (
              <>
                <span className="screen-strip-row">
                  <span className="screen-task-chip">{gig.name}</span>
                  <span className="screen-task-pay">{formatPayout(gig.payout)}</span>
                </span>
                <ProgressBar value={gig.progress} tone={pro ? "gold" : "green"} label={`${gig.name} progress`} />
              </>
            ) : (
              <span className="screen-strip-row">
                <span className="screen-hint">No {gigNoun} running. Restore the window to pick one.</span>
              </span>
            )}
          </div>
        ) : (
        <div className="screen-chat">
          {gig && exchange && frame ? (
            <>
              <div className="screen-chat-head">
                <span className="screen-task-chip">{gig.name}</span>
                <span className="screen-task-pay">{formatPayout(gig.payout)}</span>
              </div>
              <div className="screen-log" aria-live="off">
                {frame.phase !== "typing" && (
                  <div className="screen-msg screen-msg-user">
                    <p>{exchange.prompt}</p>
                  </div>
                )}
                {frame.phase !== "typing" && (
                  <div className="screen-msg screen-msg-ai">
                    <AppTile glyph="claude" tone="claude" size={26} className="screen-ai-avatar" />
                    <div className="screen-ai-text">
                      {frame.phase === "thinking" ? (
                        <p className="screen-thinking" data-still={reducedMotion || undefined}>
                          <span>.</span>
                          <span>.</span>
                          <span>.</span>
                        </p>
                      ) : (
                        frame.lines.map((line, i) => {
                          const code = line.startsWith("`");
                          const last = i === frame.lines.length - 1;
                          return (
                            <p key={i} className={code ? "screen-code" : undefined}>
                              {code ? line.slice(1) : line}
                              {last && caret}
                            </p>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
                {frame.phase === "typing" &&
                  (previous ? (
                    <>
                      <div className="screen-msg screen-msg-user" data-old>
                        <p>{previous.prompt}</p>
                      </div>
                      <div className="screen-msg screen-msg-ai" data-old>
                        <AppTile glyph="claude" tone="claude" size={26} className="screen-ai-avatar" />
                        <div className="screen-ai-text">
                          {previous.answer.map((line, i) => (
                            <p key={i} className={line.startsWith("`") ? "screen-code" : undefined}>
                              {line.startsWith("`") ? line.slice(1) : line}
                            </p>
                          ))}
                          <p className="screen-delivered">Delivered to client</p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="screen-log-empty">New chat</p>
                  ))}
              </div>
              <div className="screen-composer" data-typing={frame.phase === "typing" || undefined}>
                <span className="screen-composer-text">
                  {frame.phase === "typing" ? (
                    <>
                      {frame.typedPrompt}
                      {caret}
                    </>
                  ) : (
                    <span className="screen-placeholder">Reply to Claude...</span>
                  )}
                </span>
                <span className="screen-send" aria-hidden="true">
                  <Glyph name="send" size={16} />
                </span>
              </div>
              <div className="screen-claude-foot">
                <ProgressBar value={gig.progress} tone={pro ? "gold" : "green"} label={`${gig.name} progress`} />
                <span className="screen-foot-row">
                  <span className="screen-hint">Click the window to type faster</span>
                  {!goodWifi && <span className="screen-wifi-warn">Wi-Fi: 1 bar</span>}
                </span>
              </div>
            </>
          ) : (
            <div className="screen-welcome">
              <AppTile glyph="claude" tone="claude" size={56} className="screen-welcome-logo" />
              <p className="screen-welcome-title">What are we hustling on tonight?</p>
              <p className="screen-welcome-sub">Pick a {gigNoun} and Claude will help you do it.</p>
              <div className="screen-suggestions">
                {startable.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="screen-suggestion"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={() => act({ type: "startGig", gigId: g.id })}
                  >
                    {g.name}
                    <span className="screen-suggestion-pay">{formatPayout(g.payout)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        )}
      </Window>
    </div>
  );
}
