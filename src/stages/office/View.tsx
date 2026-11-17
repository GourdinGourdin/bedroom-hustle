import { useMemo } from "react";
import type { PointerEvent } from "react";
import type { FundingView } from "../../rules/rules";
import { Scene3D } from "../../scene3d";
import { formatMoney } from "../../ui/formatMoney";
import { Button, formatPayout } from "../../ui/kit";
import type { StageViewProps } from "../types";
import { OFFICE_OPTIONS, setupOffice } from "./office3d";
import type { OfficeData } from "./office3d";
import "./office.css";

/** Each contract's team, as its counter in the office names it. */
const TEAM_NAMES: Readonly<Record<string, string>> = {
  pilot: "Pilots",
  seats: "Seat sales",
  integration: "Integrations",
  enterprise: "Enterprise",
  government: "Government",
};

/**
 * The Office stage's view: the startup's office in lit low-poly 3D, filling
 * up as employees are hired, with the investor's offer pinned over it.
 * Tapping the office speeds up the contract the founder works by hand.
 */
export function OfficeView({ view, act, signature, triggerSignature, reducedMotion }: StageViewProps) {
  const ownedKey = [...view.equipment, ...view.lifestyle]
    .filter((item) => item.owned)
    .map((item) => item.id)
    .join(",");
  const teamsKey = view.gigs.map((gig) => gig.agentCount).join(",");
  const owned = useMemo(() => (ownedKey ? ownedKey.split(",") : []), [ownedKey]);
  const teams = useMemo(() => teamsKey.split(",").map(Number), [teamsKey]);
  const namesKey = view.gigs.map((gig) => gig.id).join(",");
  const teamNames = useMemo(() => namesKey.split(",").map((id) => TEAM_NAMES[id] ?? id), [namesKey]);
  const funding = signature?.kind === "funding" ? signature : null;
  const gig = view.currentGig;
  const data: OfficeData = {
    owned,
    teams,
    teamNames,
    working: gig !== null,
    progress: gig?.progress ?? 0,
    contract: gig?.name ?? "",
    payout: gig ? `+${formatPayout(gig.payout)}` : "",
    investor: funding?.offer != null,
  };
  return (
    <div className="stage-view" onPointerDown={() => act({ type: "tap" })}>
      <Scene3D data={data} options={OFFICE_OPTIONS} setup={setupOffice} reducedMotion={reducedMotion}>
        {funding && <FundingOffer funding={funding} accept={triggerSignature} />}
      </Scene3D>
    </div>
  );
}

/** What each investor wants in return, picked by the round's name. */
const TERMS = [
  "for 20% and a board seat",
  "if you say “agentic” twice",
  "on a term sheet drawn on a napkin",
  "after one look at the logo",
  "valuation: vibes",
  "they skimmed slide one",
  "if the deck has a hockey stick",
  "for a seat at the ping-pong table",
];

function termsFor(name: string): string {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TERMS[h % TERMS.length]!;
}

function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * The funding round, near the view: an investor's offer with its name,
 * amount and time left, accepted with one tap; between offers, a small
 * countdown to the next one.
 */
function FundingOffer({ funding, accept }: { funding: FundingView; accept: () => void }) {
  const { offer } = funding;
  // Taps on the card are not taps on the office.
  const stop = (event: PointerEvent) => event.stopPropagation();
  if (!offer) {
    return (
      <div className="office-offer-wait" onPointerDown={stop} aria-live="polite">
        <span className="office-offer-dot" aria-hidden="true" />
        Next investor in {clock(funding.nextInSeconds ?? 0)}
      </div>
    );
  }
  const left = offer.durationSeconds > 0 ? offer.remainingSeconds / offer.durationSeconds : 0;
  return (
    <section className="office-offer" onPointerDown={stop} aria-live="polite" aria-label={`${offer.name} offer`}>
      <div className="office-offer-kicker">Investor on the line</div>
      <div className="office-offer-head">
        <div className="office-offer-name">{offer.name}</div>
        <div className="office-offer-amount">{formatMoney(offer.payout)}</div>
      </div>
      <div className="office-offer-terms">{termsFor(offer.name)}</div>
      <div className="office-offer-time">
        <div className="office-offer-bar" aria-hidden="true">
          <div className="office-offer-fill" style={{ transform: `scaleX(${Math.max(0, Math.min(1, left))})` }} />
        </div>
        <span>{Math.ceil(offer.remainingSeconds)}s</span>
      </div>
      <Button variant="primary" size="sm" className="office-offer-accept" disabled={!funding.trigger} onClick={accept}>
        Take the money
      </Button>
    </section>
  );
}
