import { GOAL_ICON } from "../../art";
import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { UniverseView } from "./View";

/**
 * The Universe stage: the star map, where fleets work colonies beyond Earth.
 * TEMPORARY: a placeholder view, generic icons and a shared emblem until
 * ticket 08 gives the stage its real content and 3D view.
 */
export const universeStage: StageDefinition = {
  id: balance.id,
  balance,
  View: UniverseView,
  icons: {},
  emblem: GOAL_ICON,
  accent: "violet2",
};
