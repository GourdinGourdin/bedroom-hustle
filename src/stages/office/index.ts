import type { StageDefinition } from "../types";
import { balance } from "./balance";
import { emblem, icons } from "./icons";
import { OfficeView } from "./View";

/** The Office stage: the startup's office, where employees do the work. */
export const officeStage: StageDefinition = {
  id: balance.id,
  balance,
  View: OfficeView,
  icons,
  emblem,
  accent: "gold3",
};
