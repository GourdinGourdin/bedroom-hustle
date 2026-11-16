import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { emblem, icons } from "./icons";
import { RoomView } from "./View";

/** The Room stage: the bedroom, where agents start doing the work. */
export const roomStage: StageDefinition = {
  id: balance.id,
  balance,
  View: RoomView,
  icons,
  emblem,
  accent: "violet2",
};
