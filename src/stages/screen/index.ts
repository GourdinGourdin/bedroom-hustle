import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { emblem, icons } from "./icons";
import { ScreenView } from "./View";

/** The Screen stage: the character's computer desktop, where it all starts. */
export const screenStage: StageDefinition = {
  id: balance.id,
  balance,
  View: ScreenView,
  icons,
  emblem,
  accent: "blue2",
};
