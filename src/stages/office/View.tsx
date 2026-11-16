import { PixelScene } from "../../art";
import type { StageViewProps } from "../types";
import { OFFICE_HEIGHT, OFFICE_WIDTH, setupOffice } from "./scene";

/**
 * The Office stage's view. Placeholder from the foundation ticket: an
 * isometric office whose desks fill up as employees are hired. Tapping it
 * speeds up the contract worked by hand.
 */
export function OfficeView({ view, act, reducedMotion }: StageViewProps) {
  return (
    <div style={{ position: "absolute", inset: 0 }} onPointerDown={() => act({ type: "tap" })}>
      <PixelScene
        width={OFFICE_WIDTH}
        height={OFFICE_HEIGHT}
        background="var(--c-ink1)"
        data={{ employees: view.gigs.map((gig) => gig.agentCount), working: view.currentGig !== null, reducedMotion }}
        setup={setupOffice}
      />
    </div>
  );
}
