import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { emblem, icons } from "./icons";
import { WorldView } from "./View";

/** The World stage: the globe, where offices open in every market. */
export const worldStage: StageDefinition = {
  id: balance.id,
  balance,
  View: WorldView,
  icons,
  emblem,
  accent: "green3",
};
