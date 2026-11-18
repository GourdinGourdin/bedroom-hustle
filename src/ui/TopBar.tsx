import { useEffect, useRef, useState } from "react";
import { COIN_ICON, GOAL_ICON, INCOME_ICON, Icon } from "./icons";
import type { GameView } from "../rules/rules";
import { allStages } from "../stages/registry";
import type { StageDefinition } from "../stages/types";
import { formatIncome, formatMoney } from "./formatMoney";
import { QualityControl } from "../scene3d";
import { MusicButton, MuteButton } from "../sound";
import { Logo, LogoMark, dismissSplash } from "./brand";
import { Button, ProgressBar } from "./kit";

/**
 * The HUD: the game's logo (on wide screens), the stage (and the runs finished, once there is one), money with
 * income per second, and the stage goal with how close the player is to
 * affording it, then the music switch and the menu. Always on screen.
 */
export function TopBar({
  view,
  stage,
  onReset,
  onRunAgain,
}: {
  view: GameView;
  stage: StageDefinition;
  onReset: () => void;
  onRunAgain: () => void;
}) {
  const stages = allStages();
  const { goal } = view;
  // The game is on screen: the loading splash can go.
  useEffect(() => dismissSplash(), []);
  return (
    <header className="topbar">
      <div className="hud-brand" role="img" aria-label="AI Hustle">
        <LogoMark size={34} />
        <span className="hud-brand-word" aria-hidden="true">
          <span className="logo-ai">AI</span>
          <span className="logo-hustle">Hustle</span>
        </span>
      </div>

      <div className="hud-stage">
        <span className="hud-emblem">
          <Icon icon={stage.emblem} size={26} />
        </span>
        <span className="hud-stage-text">
          <span className="hud-caption">
            Stage {view.stage.index + 1}/{view.stage.count}
            {view.runsCompleted > 0 && (
              <span className="hud-runs" title="Runs finished">
                {" "}
                · {view.runsCompleted} {view.runsCompleted === 1 ? "run" : "runs"} done
              </span>
            )}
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
        <Icon icon={COIN_ICON} size={30} className="hud-coin" />
        <span className="hud-money-text">
          <MoneyCounter amount={view.money} />
          <span className="hud-income" title={incomeTitle(view)}>
            <Icon icon={INCOME_ICON} size={16} />
            {formatIncome(view.incomePerSecond)}
          </span>
        </span>
      </div>

      <div className="hud-goal" data-ready={goal.canBuy || undefined}>
        <Icon icon={GOAL_ICON} size={30} className="hud-flag" />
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

      <MuteButton />
      <MusicButton />

      <GameMenu onReset={onReset} onRunAgain={view.gameComplete ? onRunAgain : undefined} />
    </header>
  );
}

function incomeTitle(view: GameView): string {
  return `${view.stage.labels.automation}: ${formatIncome(view.agentIncomePerSecond)}`;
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

/**
 * A small menu in the top bar: the graphics setting, wiping the save and,
 * once the run is complete and its end screen dismissed, starting the next run.
 */
function GameMenu({ onReset, onRunAgain }: { onReset: () => void; onRunAgain?: () => void }) {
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
          <Logo size={22} className="hud-menu-logo" />
          {!confirming ? (
            <>
              <QualityControl />
              <div className="hud-menu-sep" />
              <p className="hud-menu-note">Your game saves itself in this browser.</p>
              {onRunAgain && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    close();
                    onRunAgain();
                  }}
                >
                  Run the simulation again
                </Button>
              )}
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
