import { PixelScene } from "../../art";
import type { StageViewProps } from "../types";
import { SCENE_HEIGHT, SCENE_WIDTH, setupWorld } from "./scene";

/**
 * The World stage's view: a pixel-art world map. Markets light up when
 * opened, offices appear in their cities, and infrastructure and landmarks
 * appear on and around the map. Tapping it speeds up the market worked by
 * hand.
 */
export function WorldView({ view, act, reducedMotion }: StageViewProps) {
  return (
    <div style={{ position: "absolute", inset: 0 }} onPointerDown={() => act({ type: "tap" })}>
      <PixelScene
        width={SCENE_WIDTH}
        height={SCENE_HEIGHT}
        background="var(--c-blue1)"
        wholeSteps={false}
        data={{
          markets: view.gigs.map((gig) => ({
            unlocked: gig.unlocked,
            offices: gig.agentCount,
            working: gig.working,
            progress: gig.progress,
          })),
          owned: [...view.equipment, ...view.lifestyle].filter((item) => item.owned).map((item) => item.id),
          reducedMotion,
        }}
        setup={setupWorld}
      />
    </div>
  );
}
