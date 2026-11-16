import { PixelScene } from "../../art";
import type { StageViewProps } from "../types";
import { MAP_HEIGHT, MAP_WIDTH, setupWorld } from "./scene";

/**
 * The World stage's view. Placeholder from the foundation ticket: a map
 * whose markets light up when opened, with a marker per office. Tapping it
 * speeds up the market worked by hand.
 */
export function WorldView({ view, act, reducedMotion }: StageViewProps) {
  return (
    <div style={{ position: "absolute", inset: 0 }} onPointerDown={() => act({ type: "tap" })}>
      <PixelScene
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        background="var(--c-blue1)"
        data={{
          markets: view.gigs.map((gig) => ({ unlocked: gig.unlocked, offices: gig.agentCount, working: gig.working })),
          reducedMotion,
        }}
        setup={setupWorld}
      />
    </div>
  );
}
