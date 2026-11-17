import { AGENT_ICON } from "../../art";
import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { RatRaceView } from "./View";

/**
 * The Rat Race stage: the lab, OmniMind, where GPUs repeat projects for the character.
 * TEMPORARY: a placeholder view, generic icons and a shared emblem until
 * ticket 05 gives the stage its real content and 3D view.
 */
export const ratraceStage: StageDefinition = {
  id: balance.id,
  balance,
  View: RatRaceView,
  icons: {},
  emblem: AGENT_ICON,
  accent: "blue3",
};
