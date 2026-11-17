import { useMemo } from "react";
import type { SignatureView } from "../../rules/rules";
import { Scene3D } from "../../scene3d";
import { formatMoney, formatPayout } from "../../ui/kit";
import type { StageViewProps } from "../types";
import { LAB_OPTIONS, setupLab } from "./lab3d";
import type { LabData } from "./lab3d";
import "./ratrace.css";

type Review = Extract<SignatureView, { kind: "review" }>;

/**
 * The Rat Race stage's view: OmniMind's open-plan lab in lit low-poly 3D.
 * Tapping anywhere in the lab speeds up the project worked by hand. Over the
 * scene: the countdown to the next performance review with what each grade
 * needs, and the review card when one is due.
 */
export function RatRaceView({ view, act, signature, triggerSignature, reducedMotion }: StageViewProps) {
  const ownedKey = [...view.equipment, ...view.lifestyle]
    .filter((item) => item.owned)
    .map((item) => item.id)
    .join(",");
  const gpusKey = view.gigs.map((gig) => gig.agentCount).join(",");
  const owned = useMemo(() => (ownedKey ? ownedKey.split(",") : []), [ownedKey]);
  const gpus = useMemo(() => gpusKey.split(",").map(Number), [gpusKey]);
  const gig = view.currentGig;
  const data: LabData = {
    owned,
    gpus,
    working: gig !== null,
    progress: gig?.progress ?? 0,
    prompt: gig?.name ?? "",
    payout: gig ? `+${formatPayout(gig.payout)}` : "",
  };
  const review = signature?.kind === "review" ? signature : null;
  return (
    <div className="stage-view rr-view" onPointerDown={() => act({ type: "tap" })}>
      <Scene3D data={data} options={LAB_OPTIONS} setup={setupLab} reducedMotion={reducedMotion}>
        {review && <ReviewClock review={review} />}
        {review?.pending && <ReviewCard review={review} pending={review.pending} onCollect={triggerSignature} />}
      </Scene3D>
    </div>
  );
}

/** Short grade names for the countdown's three columns; the card shows the full one. */
const SHORT = ["Needs work", "Meets", "Exceeds"];

/** Minutes and seconds, rounded up: 2:05. */
function clock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** The grade the hand-finished count reaches now. */
function gradeIndex(review: Review, handGigs: number): number {
  let reached = 0;
  review.grades.forEach((grade, i) => {
    if (handGigs >= grade.handGigs) reached = i;
  });
  return reached;
}

/**
 * The review's countdown, near the view: time to the next review, projects
 * finished by hand since the last one, and the count each grade needs.
 */
function ReviewClock({ review }: { review: Review }) {
  const reached = gradeIndex(review, review.handGigs);
  const top = review.grades.at(-1)?.handGigs ?? 1;
  const elapsed = 1 - review.nextInSeconds / review.intervalSeconds;
  const next = review.grades[reached + 1];
  return (
    <section className="rr-clock" aria-label="Performance review" onPointerDown={(e) => e.stopPropagation()}>
      <div className="rr-clock-head">
        <span className="rr-clock-title">
          <span className="rr-clock-word">Performance review</span>
          <span className="rr-clock-short">Review</span>
        </span>
        <span className="rr-clock-time" aria-label={`in ${clock(review.nextInSeconds)}`}>
          {review.pending ? "now" : `in ${clock(review.nextInSeconds)}`}
        </span>
      </div>
      <div className="rr-clock-timebar" aria-hidden="true">
        <span style={{ width: `${Math.min(100, Math.max(0, elapsed * 100))}%` }} />
      </div>
      <div className="rr-clock-row">
        <div className="rr-track" aria-hidden="true">
          <span className="rr-track-fill" style={{ width: `${Math.min(100, (review.handGigs / top) * 100)}%` }} />
          {review.grades.map((grade) => (
            <span key={grade.name} className="rr-track-mark" style={{ left: `${(grade.handGigs / top) * 100}%` }} />
          ))}
        </div>
        <span className="rr-clock-count">
          <strong>{review.handGigs}</strong> by hand
        </span>
      </div>
      {next && (
        <div className="rr-clock-next">
          {next.handGigs - review.handGigs} more for “{next.name}”
        </div>
      )}
      <ol className="rr-grades">
        {review.grades.map((grade, i) => (
          <li key={grade.name} title={grade.name} className={i === reached ? "rr-grade is-reached" : "rr-grade"} data-grade={i}>
            <span className="rr-grade-name">{SHORT[i] ?? grade.name}</span>
            <span className="rr-grade-need">
              {grade.handGigs}+<span className="rr-grade-unit"> by hand</span>
            </span>
            <span className="rr-grade-bonus">+{formatMoney(grade.bonus)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The review card: the grade and the bonus, dismissed (and the bonus collected) with one tap. */
function ReviewCard({ review, pending, onCollect }: { review: Review; pending: NonNullable<Review["pending"]>; onCollect: () => void }) {
  const index = Math.max(0, review.grades.findIndex((grade) => grade.name === pending.grade));
  const quips = [
    "Your manager believes in you. Mostly in your potential.",
    "Solid. Nobody noticed anything, which is the goal.",
    "Calibrated against a curve you will never see. Well done.",
  ];
  return (
    <div className="rr-card-backdrop" onPointerDown={(e) => e.stopPropagation()}>
      <button type="button" className="rr-card" data-grade={index} onClick={onCollect} autoFocus>
        <span className="rr-card-kicker">Performance review</span>
        <span className="rr-card-grade">{pending.grade}</span>
        <span className="rr-card-line">
          {pending.handGigs} project{pending.handGigs === 1 ? "" : "s"} finished by hand
        </span>
        <span className="rr-card-quip">{quips[index] ?? quips[0]}</span>
        <span className="rr-card-bonus">+{formatMoney(pending.bonus)}</span>
        <span className="rr-card-cta">Tap to collect your bonus</span>
      </button>
    </div>
  );
}
