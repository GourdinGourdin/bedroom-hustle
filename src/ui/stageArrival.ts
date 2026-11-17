/**
 * Sent on `window` when a stage transition's card appears (`phase: "card"`)
 * and when the player starts the new stage (`phase: "go"`), so the new
 * stage's view can stage its own arrival (the Room pulls the camera out of
 * the computer screen). A listener that sets `seeThrough` on the "card"
 * event keeps the blinds off, so its view shows dimmed behind the card.
 */
export const STAGE_ARRIVAL_EVENT = "stage-arrival";
export interface StageArrivalDetail {
  stageId: string;
  phase: "card" | "go";
  reducedMotion: boolean;
  seeThrough: boolean;
}
