import { PixelScene } from "../../art";
import type { StageViewProps } from "../types";
import { OFFICE_HEIGHT, OFFICE_WIDTH, setupOffice } from "./scene";
import type { OfficeSceneData } from "./scene";

/**
 * The Office stage's view: an isometric startup office that fills up as
 * employees are hired, infrastructure is installed and funding rounds close.
 * Tapping it speeds up the contract the founder works by hand.
 */
export function OfficeView({ view, act, reducedMotion }: StageViewProps) {
  const data: OfficeSceneData = {
    teams: view.gigs.map((gig) => ({ count: gig.agentCount, progress: gig.agentProgress })),
    working: view.currentGig !== null,
    progress: view.currentGig?.progress ?? 0,
    equipment: view.equipment.filter((item) => item.owned).map((item) => item.id),
    lifestyle: view.lifestyle.filter((item) => item.owned).map((item) => item.id),
    reducedMotion,
  };
  return (
    <div style={{ position: "absolute", inset: 0 }} onPointerDown={() => act({ type: "tap" })}>
      <PixelScene width={OFFICE_WIDTH} height={OFFICE_HEIGHT} background="var(--c-ink1)" data={data} setup={setupOffice} />
    </div>
  );
}
