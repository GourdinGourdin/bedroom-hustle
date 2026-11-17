import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { COIN_ICON, INCOME_ICON, PixelIcon } from "../art";
import type { GameView } from "../rules/rules";
import { stageDefinition } from "../stages/registry";
import { formatIncome, formatMoney, formatSignedMoney } from "./formatMoney";
import { formatPlayTime } from "./formatPlayTime";
import { Button } from "./kit";
import { STAGE_ARRIVAL_EVENT } from "./stageArrival";
import type { StageArrivalDetail } from "./stageArrival";
import type { AwaySummary } from "./useGame";

export interface Transition {
  /** The stage just reached. */
  stageId: string;
  index: number;
  count: number;
  name: string;
  tagline: string;
  /** The name of the goal that was just bought. */
  goalName: string;
}

/** Watches for the player reaching a new stage and describes the moment for the transition. */
export function useStageTransition(view: GameView): { transition: Transition | null; dismissTransition: () => void } {
  const [transition, setTransition] = useState<Transition | null>(null);
  const previous = useRef({ index: view.stage.index, goalName: view.goal.name });
  useEffect(() => {
    const before = previous.current;
    previous.current = { index: view.stage.index, goalName: view.goal.name };
    if (view.stage.index <= before.index) return;
    setTransition({
      stageId: view.stage.id,
      index: view.stage.index,
      count: view.stage.count,
      name: view.stage.name,
      tagline: view.stage.tagline,
      goalName: before.goalName,
    });
  }, [view.stage.index, view.stage.id, view.stage.count, view.stage.name, view.stage.tagline, view.goal.name]);
  const dismissTransition = useCallback(() => setTransition(null), []);
  return { transition, dismissTransition };
}

const BLINDS = 10;

function announceArrival(stageId: string, phase: "card" | "go", reducedMotion: boolean): StageArrivalDetail {
  const detail: StageArrivalDetail = { stageId, phase, reducedMotion, seeThrough: false };
  window.dispatchEvent(new CustomEvent(STAGE_ARRIVAL_EVENT, { detail }));
  return detail;
}

/**
 * Between stages: pixel blinds close over the old stage, the new stage's
 * title card says the player starts again from nothing, and the blinds open
 * on the new view.
 */
export function StageTransition({
  transition,
  onDone,
  reducedMotion,
}: {
  transition: Transition;
  onDone: () => void;
  reducedMotion: boolean;
}) {
  const stage = stageDefinition(transition.stageId);
  const [leaving, setLeaving] = useState(false);
  const [seeThrough, setSeeThrough] = useState(false);
  useLayoutEffect(() => {
    setSeeThrough(announceArrival(transition.stageId, "card", reducedMotion).seeThrough);
    // Announced once, when the card appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const finish = useCallback(() => {
    announceArrival(transition.stageId, "go", reducedMotion);
    if (reducedMotion) return onDone();
    setLeaving(true);
    setTimeout(onDone, 420);
  }, [onDone, reducedMotion, transition.stageId]);

  return (
    <div
      className="transition"
      data-leaving={leaving || undefined}
      data-see-through={seeThrough || undefined}
      data-reduced={reducedMotion || undefined}
      role="dialog"
      aria-modal="true"
      aria-labelledby="transition-title"
    >
      <div className="transition-blinds" aria-hidden="true">
        {Array.from({ length: BLINDS }, (_, i) => (
          <span key={i} className="transition-blind" style={{ animationDelay: `${i * 35}ms` }} />
        ))}
      </div>
      <div className="frame frame-raised transition-card">
        <p className="transition-kicker">You bought: {transition.goalName}</p>
        <div className="transition-emblem">
          <PixelIcon sprite={stage.emblem} scale={5} />
        </div>
        <p className="transition-stage">
          Stage {transition.index + 1} of {transition.count}
        </p>
        <h2 id="transition-title" className="transition-title">
          {transition.name}
        </h2>
        <p className="transition-tagline">{transition.tagline}</p>
        <dl className="transition-carry">
          <div>
            <dt>
              <PixelIcon sprite={COIN_ICON} scale={1} /> Starting money
            </dt>
            <dd className="money-text">{formatMoney(0)}</dd>
          </div>
          <div>
            <dt>
              <PixelIcon sprite={INCOME_ICON} scale={1} /> Income
            </dt>
            <dd className="income-text">{formatIncome(0)}</dd>
          </div>
        </dl>
        <Button variant="primary" size="lg" onClick={finish} autoFocus>
          Start the {transition.name} stage
        </Button>
      </div>
    </div>
  );
}

/**
 * Shown once, when the last stage's goal is bought: the run's stats. Running
 * the simulation again starts a new run from nothing (only the run counter
 * is kept); dismissing it keeps everything and stays on the last stage.
 */
export function EndScreen({ view, onDismiss, onRunAgain }: { view: GameView; onDismiss: () => void; onRunAgain: () => void }) {
  const { stats } = view;
  return (
    <div className="modal-backdrop">
      <div className="frame frame-gold modal end" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <p className="transition-kicker">Run {view.runsCompleted + 1} complete</p>
        <h2 id="end-title" className="modal-title">
          {view.goal.name}
        </h2>
        <p className="modal-text">
          From a laptop on the bed to colonies around other stars, and now a simulation of a guy learning AI in his bedroom.
          Wait.
        </p>
        <dl className="stats">
          <Stat label="Time played" value={formatPlayTime(stats.playedSeconds)} />
          <Stat label="Money earned" value={formatMoney(stats.moneyEarned)} />
          <Stat label="Gigs completed" value={stats.gigsCompleted.toLocaleString("en-US")} />
          <Stat label="Stages finished" value={`${stats.stagesCompleted}/${view.stage.count}`} />
          <Stat label="Casino net" value={formatSignedMoney(stats.casinoNet)} />
        </dl>
        <Button variant="primary" size="lg" onClick={onRunAgain} autoFocus>
          Run the simulation again
        </Button>
        <Button size="sm" onClick={onDismiss}>
          Keep playing this run
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** What automation earned while the player was away. */
export function AwayDialog({
  away,
  offlineCapSeconds,
  onDismiss,
}: {
  away: AwaySummary;
  offlineCapSeconds: number;
  onDismiss: () => void;
}) {
  return (
    <div className="modal-backdrop" onClick={onDismiss}>
      <div
        className="frame frame-raised modal away"
        role="dialog"
        aria-modal="true"
        aria-labelledby="away-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="away-title" className="modal-title">
          While you were away
        </h2>
        <p className="modal-text">You were gone {formatPlayTime(away.seconds)}.</p>
        <p className="away-earned">
          <PixelIcon sprite={COIN_ICON} scale={2} />
          <span className="money-text">+{formatMoney(away.moneyEarned)}</span>
        </p>
        {away.capped && <p className="modal-note">Only the first {formatPlayTime(offlineCapSeconds)} away pay out.</p>}
        <Button variant="primary" size="lg" autoFocus onClick={onDismiss}>
          Back to work
        </Button>
      </div>
    </div>
  );
}
