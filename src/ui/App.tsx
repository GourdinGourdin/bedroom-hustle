import { PALETTE } from "../art";
import { stageDefinition } from "../stages/registry";
import { useSoundEffects } from "../sound";
import { GainLayer, useGainFloats } from "./feedback";
import { useReducedMotion } from "./kit";
import { AwayDialog, EndScreen, StageTransition, useStageTransition } from "./overlays";
import { SidePanel } from "./SidePanel";
import { TopBar } from "./TopBar";
import { newSeed, useGame } from "./useGame";

/**
 * The shell: a HUD top bar, the current stage's view, and the tabbed side
 * panel of things to buy (beside the view on wide screens, below it on
 * narrow ones). Everything stage-specific comes from the stage registry.
 */
export function App() {
  const { view, act, reset, away, dismissAway, offlineCapSeconds } = useGame();
  const reducedMotion = useReducedMotion();
  const stage = stageDefinition(view.stage.id);
  const { transition, dismissTransition } = useStageTransition(view);
  const { gains, recordPointer } = useGainFloats(view);
  useSoundEffects(view);
  const StageView = stage.View;
  const runAgain = () => act({ type: "runAgain", seed: newSeed() });
  const triggerSignature = () => {
    if (view.signature?.trigger) act(view.signature.trigger);
  };

  return (
    <div
      className="shell"
      data-stage={stage.id}
      style={{ ["--stage-accent" as string]: PALETTE[stage.accent] }}
      onPointerDownCapture={recordPointer}
    >
      <TopBar view={view} stage={stage} onReset={reset} onRunAgain={runAgain} />
      <main className="stage-area" aria-label={`${view.stage.name} stage`}>
        <StageView
          key={stage.id}
          view={view}
          act={act}
          reducedMotion={reducedMotion}
          signature={view.signature}
          triggerSignature={triggerSignature}
        />
      </main>
      <SidePanel key={stage.id} view={view} stage={stage} act={act} />

      <GainLayer gains={gains} reducedMotion={reducedMotion} />
      {transition && <StageTransition transition={transition} onDone={dismissTransition} reducedMotion={reducedMotion} />}
      {view.showEndScreen && !transition && (
        <EndScreen view={view} onDismiss={() => act({ type: "dismissEndScreen" })} onRunAgain={runAgain} />
      )}
      {away && !transition && <AwayDialog away={away} offlineCapSeconds={offlineCapSeconds} onDismiss={dismissAway} />}
    </div>
  );
}
