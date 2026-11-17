import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { emblem, icons } from "./icons";
import { UniverseView } from "./View";

/** The Universe stage: the star map, where fleets work colonies beyond Earth. */
export const universeStage: StageDefinition = {
  id: balance.id,
  balance,
  View: UniverseView,
  icons,
  emblem,
  accent: "violet2",
};
