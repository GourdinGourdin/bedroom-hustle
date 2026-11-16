import { useCallback, useEffect, useRef, useState } from "react";
import { COIN_ICON, INCOME_ICON, PixelIcon } from "../art";
import type { GameView } from "../rules/rules";
import { stageDefinition } from "../stages/registry";
import { formatIncome, formatMoney, formatSignedMoney } from "./formatMoney";
import { formatPlayTime } from "./formatPlayTime";
import { Button } from "./kit";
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
  moneyCarried: number;
  passiveGained: number;
  passiveTotal: number;
}

/** Watches for the player reaching a new stage and describes the moment for the transition. */
export function useStageTransition(view: GameView): { transition: Transition | null; dismissTransition: () => void } {
  const [transition, setTransition] = useState<Transition | null>(null);
  const previous = useRef({ index: view.stage.index, passive: view.passiveIncomePerSecond, goalName: view.goal.name });
  useEffect(() => {
    const before = previous.current;
    previous.current = { index: view.stage.index, passive: view.passiveIncomePerSecond, goalName: view.goal.name };
    if (view.stage.index <= before.index) return;
    setTransition({
      stageId: view.stage.id,
      index: view.stage.index,
      count: view.stage.count,
      name: view.stage.name,
      tagline: view.stage.tagline,
      goalName: before.goalName,
      moneyCarried: view.money,
      passiveGained: view.passiveIncomePerSecond - before.passive,
      passiveTotal: view.passiveIncomePerSecond,
    });
  }, [view.stage.index, view.stage.id, view.stage.count, view.stage.name, view.stage.tagline, view.money, view.passiveIncomePerSecond, view.goal.name]);
  const dismissTransition = useCallback(() => setTransition(null), []);
  return { transition, dismissTransition };
}

const BLINDS = 10;

/**
 * Between stages: pixel blinds close over the old stage, the new stage's
 * title card shows what came along, and the blinds open on the new view.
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
  const finish = useCallback(() => {
    if (reducedMotion) return onDone();
    setLeaving(true);
    setTimeout(onDone, 420);
  }, [onDone, reducedMotion]);

  return (
    <div
      className="transition"
      data-leaving={leaving || undefined}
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
              <PixelIcon sprite={COIN_ICON} scale={1} /> Money carried
            </dt>
            <dd className="money-text">{formatMoney(transition.moneyCarried)}</dd>
          </div>
          <div>
            <dt>
              <PixelIcon sprite={INCOME_ICON} scale={1} /> Passive income
            </dt>
            <dd className="income-text">
              +{formatIncome(transition.passiveGained)}
              {transition.passiveTotal > transition.passiveGained && <small> ({formatIncome(transition.passiveTotal)} total)</small>}
            </dd>
          </div>
        </dl>
        <Button variant="primary" size="lg" onClick={finish} autoFocus>
          Start the {transition.name} stage
        </Button>
      </div>
    </div>
  );
}

/** Shown once, when the last stage's goal is bought. Dismissing it keeps everything. */
export function EndScreen({ view, onDismiss }: { view: GameView; onDismiss: () => void }) {
  const { stats } = view;
  return (
    <div className="modal-backdrop">
      <div className="frame frame-gold modal end" role="dialog" aria-modal="true" aria-labelledby="end-title">
        <p className="transition-kicker">The end (for now)</p>
        <h2 id="end-title" className="modal-title">
          {view.goal.name}
        </h2>
        <p className="modal-text">From a laptop on the bed to a company on every map. Not bad for someone who asked an AI to do it.</p>
        <dl className="stats">
          <Stat label="Time played" value={formatPlayTime(stats.playedSeconds)} />
          <Stat label="Money earned" value={formatMoney(stats.moneyEarned)} />
          <Stat label="Gigs completed" value={stats.gigsCompleted.toLocaleString("en-US")} />
          <Stat label="Stages finished" value={`${stats.stagesCompleted}/${view.stage.count}`} />
          <Stat label="Passive income" value={formatIncome(view.passiveIncomePerSecond)} />
          <Stat label="Casino net" value={formatSignedMoney(stats.casinoNet)} />
        </dl>
        <Button variant="primary" size="lg" onClick={onDismiss} autoFocus>
          Keep playing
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

/** What automation and passive income earned while the player was away. */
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
