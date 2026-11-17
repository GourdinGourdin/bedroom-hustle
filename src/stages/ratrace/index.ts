import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { emblem, icons } from "./icons";
import { RatRaceView } from "./View";

/** The Rat Race stage: a job at OmniMind, a fictional AI lab, where GPUs repeat projects for the character. */
export const ratraceStage: StageDefinition = {
  id: balance.id,
  balance,
  View: RatRaceView,
  icons,
  emblem,
  accent: "blue3",
};
