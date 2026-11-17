import type { Action, SignatureView } from "../rules/rules";
import { formatMoney } from "./formatMoney";
import { Button } from "./kit";

/** Whole seconds, rounded up, for a countdown. */
const secs = (seconds: number) => `${Math.ceil(seconds)}s`;

/**
 * TEMPORARY: a plain control for the stage's signature mechanic, so each one
 * can be tried. Tickets 04–08 replace it with a proper control near each
 * stage's view; delete this then. Shows nothing on stages without one, or
 * with the casino (which lives on the Screen's desktop).
 */
export function SignatureControl({ signature, act }: { signature: SignatureView | null; act: (action: Action) => void }) {
  const line = signature ? describe(signature) : null;
  if (!signature || !line) return null;
  const { trigger } = signature;
  return (
    <div className="side-note" data-signature={signature.kind} aria-live="polite">
      <span>{line.text}</span>{" "}
      {line.button && (
        <Button variant="buy" size="sm" disabled={!trigger} onClick={() => trigger && act(trigger)}>
          {line.button}
        </Button>
      )}
    </div>
  );
}

function describe(signature: SignatureView): { text: string; button?: string } | null {
  switch (signature.kind) {
    case "casino":
      return null;
    case "thread":
      if (signature.active) return { text: `Thread live: income x${signature.incomeMultiplier} for ${secs(signature.activeRemainingSeconds)}.`, button: "Post a thread" };
      if (!signature.canPost) return { text: `Next thread in ${secs(signature.cooldownRemainingSeconds)}.`, button: "Post a thread" };
      return { text: `Post a thread: income x${signature.incomeMultiplier} for ${secs(signature.durationSeconds)}.`, button: "Post a thread" };
    case "review": {
      if (signature.pending) {
        return {
          text: `Performance review: ${signature.pending.grade} (${signature.pending.handGigs} by hand). Bonus ${formatMoney(signature.pending.bonus)}.`,
          button: "Acknowledge",
        };
      }
      const needs = signature.grades.map((grade) => `${grade.name} ${grade.handGigs}+`).join(", ");
      return { text: `Next review in ${secs(signature.nextInSeconds)}. Finished by hand: ${signature.handGigs} (${needs}).` };
    }
    case "funding":
      if (signature.offer) {
        return {
          text: `${signature.offer.name} offer: ${formatMoney(signature.offer.payout)}, expires in ${secs(signature.offer.remainingSeconds)}.`,
          button: "Accept",
        };
      }
      return { text: `Next investor offer in ${secs(signature.nextInSeconds ?? 0)}.` };
    case "headline": {
      const active = signature.active;
      if (!active) return { text: `Next headline in ${secs(signature.nextInSeconds ?? 0)}.` };
      if (active.kind === "boost") {
        return { text: `Headline: ${active.marketName} boosted x${active.incomeMultiplier} for ${secs(active.remainingSeconds)}.` };
      }
      return {
        text: `Headline: ${active.marketName} frozen for ${secs(active.remainingSeconds)}.`,
        button: `Lobby ${formatMoney(active.lobbyingPrice)}`,
      };
    }
    case "anomaly":
      if (signature.active) {
        return {
          text: `Anomaly detected: worth ${formatMoney(signature.active.payout)}, gone in ${secs(signature.active.remainingSeconds)}.`,
          button: "Claim",
        };
      }
      return { text: `Next anomaly in ${secs(signature.nextInSeconds ?? 0)}.` };
  }
}
