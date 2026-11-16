import { Graphics } from "pixi.js";
import { createIso, paletteColor } from "../../art";
import type { SceneContext, SceneUpdate } from "../../art";

export const OFFICE_WIDTH = 240;
export const OFFICE_HEIGHT = 150;
const FLOOR = 8;
/** The most desks drawn for one gig; the panel still shows the full count. */
const DESKS_PER_GIG = 6;

export interface OfficeSceneData {
  /** Employees per gig, in gig order. */
  employees: number[];
  working: boolean;
  reducedMotion: boolean;
}

/**
 * Placeholder office from the foundation ticket: an isometric floor and two
 * walls, a desk for each employee (one row per gig) and the founder.
 */
export function setupOffice({ root }: SceneContext): SceneUpdate<OfficeSceneData> {
  const iso = createIso(24, { x: OFFICE_WIDTH / 2, y: 34 });
  const room = new Graphics();
  // Back walls.
  const wallTop = 34;
  const left = iso.toScreen(0, FLOOR);
  const corner = iso.toScreen(0, 0);
  const right = iso.toScreen(FLOOR, 0);
  room.poly([left.x, left.y, corner.x, corner.y, corner.x, corner.y - wallTop, left.x, left.y - wallTop]).fill(paletteColor("ink3"));
  room.poly([corner.x, corner.y, right.x, right.y, right.x, right.y - wallTop, corner.x, corner.y - wallTop]).fill(paletteColor("ink4"));
  for (let x = 0; x < FLOOR; x++) {
    for (let y = 0; y < FLOOR; y++) iso.tile(room, x, y, (x + y) % 2 === 0 ? "wood1" : "wood2");
  }
  root.addChild(room);

  const furniture = new Graphics();
  root.addChild(furniture);
  let drawn = "";

  return (data, frame) => {
    const bob = data.working && !data.reducedMotion ? Math.round(Math.abs(Math.sin(frame.seconds * 8))) : 0;
    const key = `${data.employees.join(",")}|${bob}`;
    if (key === drawn) return;
    drawn = key;
    furniture.clear();
    data.employees.forEach((count, row) => {
      for (let i = 0; i < Math.min(count, DESKS_PER_GIG); i++) {
        iso.box(furniture, { x: 1 + i, y: 0.6 + row * 1.2 }, { w: 0.8, d: 0.5, h: 7 }, { top: "wood3", left: "wood1", right: "wood2", outline: "ink0" });
        iso.box(furniture, { x: 1.25 + i, y: 1.15 + row * 1.2, z: 0 }, { w: 0.3, d: 0.3, h: 10 }, { top: "skin2", left: "blue1", right: "blue2" });
      }
    });
    // The founder, at the front.
    iso.box(furniture, { x: 6.2, y: 6.2 }, { w: 0.9, d: 0.6, h: 8 }, { top: "paper1", left: "ink5", right: "ink6", outline: "ink0" });
    iso.box(furniture, { x: 6.5, y: 6.9, z: 0 }, { w: 0.35, d: 0.35, h: 12 + bob }, { top: "skin2", left: "gold1", right: "gold2" });
  };
}
