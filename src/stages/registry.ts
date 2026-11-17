import { EQUIPMENT_ICON, GIG_ICON, LIFESTYLE_ICON, SKILL_ICON } from "../art";
import type { PixelSprite } from "../art";
import { gameBalance } from "./gameBalance";
import { officeStage } from "./office";
import { ratraceStage } from "./ratrace";
import { roomStage } from "./room";
import { screenStage } from "./screen";
import type { StageDefinition } from "./types";
import { universeStage } from "./universe";
import { worldStage } from "./world";

/** Every stage, by id. Each one lives in its own folder under `src/stages/`. */
const STAGES: Record<string, StageDefinition> = Object.fromEntries(
  [screenStage, roomStage, ratraceStage, officeStage, worldStage, universeStage].map((stage) => [stage.id, stage]),
);

// The registry and the game balance must list the same stages.
for (const stage of gameBalance.stages) {
  if (!STAGES[stage.id]) throw new Error(`Stage ${stage.id} is in the game balance but not in the registry`);
}

/** The stage definition for a stage id from the game view. */
export function stageDefinition(id: string): StageDefinition {
  const stage = STAGES[id];
  if (!stage) throw new Error(`Unknown stage: ${id}`);
  return stage;
}

/** The stages in play order, for the shell's stage pips. */
export function allStages(): StageDefinition[] {
  return gameBalance.stages.map((stage) => stageDefinition(stage.id));
}

export type ItemKind = "gig" | "skill" | "equipment" | "lifestyle";

const FALLBACK_ICONS: Record<ItemKind, PixelSprite> = {
  gig: GIG_ICON,
  skill: SKILL_ICON,
  equipment: EQUIPMENT_ICON,
  lifestyle: LIFESTYLE_ICON,
};

/** A stage item's icon, or the generic icon for its kind when the stage has none. */
export function itemIcon(stage: StageDefinition, kind: ItemKind, id: string): PixelSprite {
  return stage.icons[id] ?? FALLBACK_ICONS[kind];
}
