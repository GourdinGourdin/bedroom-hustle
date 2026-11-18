import { describe, expect, it } from "vitest";
import { balance } from "./balance";
import { ROOM, WALL } from "./layout";
import type { WallItemId } from "./layout";
import { MAY_BE_COVERED, cameraAngles, gap, hull, project, solids, spotFace, spotSolid, wallItems } from "./wallPlan";

/** Clear space kept around every wall item on screen, in room units (10 cm). */
const CLEAR = 0.3;

/** Every combination of the office's purchases (equipment and the company ladder). */
function everyState(): Set<string>[] {
  const ids = [...balance.equipment.map((e) => e.id), ...balance.lifestyle.map((l) => l.id)];
  const out: Set<string>[] = [];
  for (let mask = 0; mask < 1 << ids.length; mask++) out.push(new Set(ids.filter((_, i) => mask & (1 << i))));
  return out;
}

describe("the office's wall plan", () => {
  it("keeps every wall item on its wall, under the ducts and above the skirting", () => {
    for (const [id, w] of Object.entries(WALL)) {
      const length = w.wall === "L" ? ROOM.u : ROOM.v;
      expect(w.a0, id).toBeGreaterThanOrEqual(0.5);
      expect(w.a1, id).toBeLessThanOrEqual(length - 0.5);
      expect(w.z0, id).toBeGreaterThanOrEqual(1.5);
      expect(w.z1, id).toBeLessThan(ROOM.wall - 2);
    }
  });

  it("never lets two wall items overlap, from any camera angle", () => {
    const ids = Object.keys(WALL) as WallItemId[];
    // The paper sign is replaced by the logo, never shown with it.
    const together = (a: WallItemId, b: WallItemId) => !([a, b].includes("paperSign") && [a, b].includes("logo"));
    for (const { azimuth, elevation } of cameraAngles()) {
      for (let i = 0; i < ids.length; i++) {
        for (let j = i + 1; j < ids.length; j++) {
          const a = ids[i]!;
          const b = ids[j]!;
          if (!together(a, b)) continue;
          const g = gap(hull(project(spotSolid(a).points, azimuth, elevation)), hull(project(spotSolid(b).points, azimuth, elevation)));
          expect(g, `${a} and ${b}`).toBeGreaterThan(CLEAR);
        }
      }
    }
  });

  it("never stands anything between the camera and a wall item, at any progress level", () => {
    const problems = new Set<string>();
    for (const owned of everyState()) {
      for (const investor of [false, true]) {
        const room = solids({ owned, investor });
        for (const id of wallItems(owned)) {
          if (MAY_BE_COVERED.has(id)) continue;
          for (const { azimuth, elevation } of cameraAngles()) {
            const face = hull(project(spotFace(id).points, azimuth, elevation));
            for (const solid of room) {
              if (gap(face, hull(project(solid.points, azimuth, elevation))) <= CLEAR) problems.add(`${solid.name} covers ${id}`);
            }
          }
        }
      }
    }
    expect([...problems]).toEqual([]);
  });

  it("finds a covered item (the check itself works)", () => {
    // A duct hung where the old one was, low and far from the wall, cut the sign.
    const face = hull(project(spotFace("logo").points, 45, 34));
    const pts: [number, number, number][] = [];
    for (let k = 0; k < 16; k++) for (const u of [0, 92]) pts.push([u, 2.6 + 1.5 * Math.cos(k), 26 + 1.5 * Math.sin(k)]);
    expect(gap(face, hull(project(pts, 45, 34)))).toBeLessThan(0);
  });
});
