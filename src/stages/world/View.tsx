import { useMemo, useRef } from "react";
import { Scene3D } from "../../scene3d";
import { Button, formatMoney } from "../../ui/kit";
import type { StageViewProps } from "../types";
import { MARKETS } from "./geo";
import { GLOBE_OPTIONS, setupGlobe } from "./globe3d";
import type { GlobeData } from "./globe3d";
import { headlineText } from "./headlines";
import "./world.css";

/** Whole seconds, rounded up, as m:ss or s. */
function countdown(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` : `${s}s`;
}

/** Moving less than this many pixels between press and release counts as a tap, not a drag. */
const TAP_SLOP = 8;

/**
 * The World stage's view: a low-poly globe that turns slowly and can be
 * dragged. Entered markets light up, offices stand as towers, and purchases
 * appear on and around it. A headline shows as a news banner over the view,
 * with its market lit on the globe and, during a freeze, the lobbyists'
 * price. Tapping (without dragging) speeds up the market worked by hand.
 */
export function WorldView({ view, act, reducedMotion, signature, triggerSignature }: StageViewProps) {
  const ownedKey = [...view.equipment, ...view.lifestyle]
    .filter((item) => item.owned)
    .map((item) => item.id)
    .join(",");
  const owned = useMemo(() => (ownedKey ? ownedKey.split(",") : []), [ownedKey]);

  const headline = signature?.kind === "headline" ? signature : null;
  const active = headline?.active ?? null;
  const marketIndex = active ? MARKETS.findIndex((m) => m.id === active.gigId) : -1;

  // A new headline gets the next joke of its market and kind.
  const seen = useRef<{ key: string; n: number }>({ key: "", n: -1 });
  const headlineKey = active ? `${active.gigId}:${active.kind}:${active.durationSeconds}` : "";
  if (active && headlineKey !== seen.current.key) seen.current = { key: headlineKey, n: seen.current.n + 1 };
  if (!active && seen.current.key) seen.current = { key: "", n: seen.current.n };

  const data: GlobeData = {
    markets: view.gigs.map((gig) => ({
      unlocked: gig.unlocked,
      offices: gig.agentCount,
      working: gig.working,
      progress: gig.progress,
    })),
    owned,
    headline: active && marketIndex >= 0 ? { market: marketIndex, kind: active.kind, left: active.remainingSeconds / active.durationSeconds } : null,
  };

  const press = useRef<{ x: number; y: number } | null>(null);
  const short = marketIndex >= 0 ? MARKETS[marketIndex]!.short : active?.marketName;

  return (
    <div
      className="stage-view"
      onPointerDown={(e) => (press.current = { x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        const p = press.current;
        press.current = null;
        if (p && Math.abs(e.clientX - p.x) + Math.abs(e.clientY - p.y) < TAP_SLOP) act({ type: "tap" });
      }}
    >
      <Scene3D data={data} options={GLOBE_OPTIONS} setup={setupGlobe} reducedMotion={reducedMotion}>
        {headline && (
          <div className="world-news" aria-live="polite" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            {active ? (
              <div className={`world-banner is-${active.kind}`}>
                <div className="world-banner-top">
                  <span className="world-banner-tag">{active.kind === "boost" ? "Breaking" : "Breaking · Freeze"}</span>
                  <span className="world-banner-market">{short}</span>
                  <span className="world-banner-time">{countdown(active.remainingSeconds)}</span>
                </div>
                <p className="world-banner-text">{headlineText(active.gigId, active.kind, seen.current.n)}</p>
                <div className="world-banner-effect">
                  {active.kind === "boost"
                    ? `Income from ${short} ×${active.incomeMultiplier}`
                    : `${short} is frozen: no income until it thaws`}
                </div>
                <div className="world-banner-bar" aria-hidden>
                  <span style={{ width: `${Math.max(0, Math.min(1, active.remainingSeconds / active.durationSeconds)) * 100}%` }} />
                </div>
                {active.kind === "freeze" && (
                  <div className="world-banner-actions">
                    <Button variant="buy" size="sm" disabled={!headline.trigger} onClick={triggerSignature}>
                      Pay lobbyists · {formatMoney(active.lobbyingPrice)}
                    </Button>
                    {!active.canLobby && <span className="world-banner-need">Not enough money yet</span>}
                  </div>
                )}
              </div>
            ) : (
              headline.nextInSeconds !== null && (
                <div className="world-ticker">
                  <span className="world-ticker-dot" aria-hidden />
                  Newsroom quiet · next headline in {countdown(headline.nextInSeconds)}
                </div>
              )
            )}
          </div>
        )}
      </Scene3D>
    </div>
  );
}
