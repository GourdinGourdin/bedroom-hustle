import { useEffect, useRef, useState } from "react";
import { COIN_ICON, GOAL_ICON, INCOME_ICON, PixelIcon } from "../art";
import type { GameView } from "../rules/rules";
import { allStages } from "../stages/registry";
import type { StageDefinition } from "../stages/types";
import { formatIncome, formatMoney } from "./formatMoney";
import { Button, ProgressBar } from "./kit";

/**
 * The HUD: the stage, money with income per second, and the stage goal with
 * how close the player is to affording it. Always on screen.
 */
export function TopBar({ view, stage, onReset }: { view: GameView; stage: StageDefinition; onReset: () => void }) {
  const stages = allStages();
  const { goal } = view;
  return (
    <header className="topbar">
      <div className="hud-stage">
        <span className="hud-emblem">
          <PixelIcon sprite={stage.emblem} scale={2} />
        </span>
        <span className="hud-stage-text">
          <span className="hud-caption">
            Stage {view.stage.index + 1}/{view.stage.count}
          </span>
          <strong className="hud-stage-name">{view.stage.name}</strong>
          <span className="hud-pips" aria-hidden="true">
            {stages.map((s, i) => (
              <span
                key={s.id}
                className="hud-pip"
                data-state={i < view.stage.index ? "done" : i === view.stage.index ? "current" : "todo"}
              />
            ))}
          </span>
        </span>
      </div>

      <div className="hud-money">
        <PixelIcon sprite={COIN_ICON} scale={2} className="hud-coin" />
        <span className="hud-money-text">
          <MoneyCounter amount={view.money} />
          <span className="hud-income" title={incomeTitle(view)}>
            <PixelIcon sprite={INCOME_ICON} scale={1} />
            {formatIncome(view.incomePerSecond)}
            {view.passiveIncomePerSecond > 0 && <span className="hud-passive">incl. {formatIncome(view.passiveIncomePerSecond)} passive</span>}
          </span>
        </span>
      </div>

      <div className="hud-goal" data-ready={goal.canBuy || undefined}>
        <PixelIcon sprite={GOAL_ICON} scale={2} className="hud-flag" />
        <span className="hud-goal-text">
          <span className="hud-caption">
            <span className="hud-goal-stage">{view.stage.name} · </span>
            <span className="hud-goal-label">{view.stage.last ? "Final goal" : "Stage goal"}</span>
            <span className="hud-goal-price">{formatMoney(goal.price)}</span>
          </span>
          <span className="hud-goal-name">{goal.name}</span>
          <ProgressBar value={goal.progress} tone="gold" segments={20} label={`Progress to ${goal.name}`} />
        </span>
      </div>

      <GameMenu onReset={onReset} />
    </header>
  );
}

function incomeTitle(view: GameView): string {
  const automation = `${view.stage.labels.automation}: ${formatIncome(view.agentIncomePerSecond)}`;
  return view.passiveIncomePerSecond > 0
    ? `${automation}\nFinished stages: ${formatIncome(view.passiveIncomePerSecond)}`
    : automation;
}

/** The money figure, which bumps briefly when it goes up and dips when it goes down. */
function MoneyCounter({ amount }: { amount: number }) {
  const text = formatMoney(amount);
  const previous = useRef({ text, amount });
  const [pulse, setPulse] = useState<"up" | "down" | null>(null);
  useEffect(() => {
    const before = previous.current;
    previous.current = { text, amount };
    if (before.text === text) return;
    setPulse(amount > before.amount ? "up" : "down");
    const timer = setTimeout(() => setPulse(null), 240);
    return () => clearTimeout(timer);
  }, [text, amount]);
  return (
    <span className="hud-money-amount" data-pulse={pulse ?? undefined} aria-live="off">
      {text}
    </span>
  );
}

/** A small menu in the top bar: for now, wiping the save. */
function GameMenu({ onReset }: { onReset: () => void }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const close = () => {
    setOpen(false);
    setConfirming(false);
  };
  return (
    <div className="hud-menu">
      <Button size="sm" aria-expanded={open} aria-label="Menu" onClick={() => (open ? close() : setOpen(true))}>
        <span className="hud-menu-glyph" aria-hidden="true">
          ≡
        </span>
      </Button>
      {open && (
        <div className="frame frame-raised hud-menu-pop" role="dialog" aria-label="Menu">
          {!confirming ? (
            <>
              <p className="hud-menu-note">Your game saves itself in this browser.</p>
              <Button variant="danger" size="sm" onClick={() => setConfirming(true)}>
                Reset my save
              </Button>
              <Button size="sm" onClick={close}>
                Close
              </Button>
            </>
          ) : (
            <>
              <p className="hud-menu-note">Wipe all progress and start a new game?</p>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  close();
                  onReset();
                }}
              >
                Yes, start over
              </Button>
              <Button size="sm" onClick={() => setConfirming(false)}>
                Cancel
              </Button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
