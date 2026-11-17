import { Panel, ProgressBar } from "../../ui/kit";
import type { StageViewProps } from "../types";

/**
 * PLACEHOLDER view for the Universe stage, so the six-stage chain can be
 * played (ticket six-stages-3d/01). Ticket 08 replaces it with the 3D scene.
 * Shows the stage, the gig worked by hand and the automation owned; tapping
 * anywhere speeds up the gig worked by hand.
 */
export function UniverseView({ view, act }: StageViewProps) {
  const { labels } = view.stage;
  const automated = view.gigs.filter((gig) => gig.agentCount > 0);
  return (
    <div
      style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", padding: 16, overflow: "auto" }}
      onPointerDown={() => act({ type: "tap" })}
    >
      <Panel title={`${view.stage.name} (placeholder view)`}>
        <p>{view.stage.tagline}</p>
        {view.currentGig ? (
          <>
            <p>
              Working on: <strong>{view.currentGig.name}</strong>. Tap anywhere to work faster.
            </p>
            <ProgressBar value={view.currentGig.progress} label={`${view.currentGig.name} progress`} />
          </>
        ) : (
          <p>Pick a {labels.gig} in the {labels.gigs} tab to start.</p>
        )}
        <p>
          {labels.automation}: {automated.length === 0 ? "none yet" : automated.map((gig) => `${gig.name} ×${gig.agentCount}`).join(", ")}
        </p>
      </Panel>
    </div>
  );
}
