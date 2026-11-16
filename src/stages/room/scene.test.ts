import { describe, expect, it } from "vitest";
import { balance } from "./balance";
import { Bitmap } from "./raster";
import { AGENT_CAP, agentsToDraw, drawRoom, RACK_FRONT, rackCell, ROOM_HEIGHT, ROOM_WIDTH } from "./scene";
import type { RoomSceneData } from "./scene";

const ITEMS = [...balance.equipment, ...balance.lifestyle].map((item) => item.id);

function render(data: Partial<RoomSceneData>): Bitmap {
  const bmp = new Bitmap(ROOM_WIDTH, ROOM_HEIGHT);
  drawRoom(bmp, { working: false, progress: 0, owned: [], agents: [0, 0, 0, 0, 0], reducedMotion: true, ...data }, 0);
  return bmp;
}

function changed(a: Bitmap, b: Bitmap): Set<number> {
  const result = new Set<number>();
  for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) result.add(i);
  return result;
}

describe("the bedroom", () => {
  it("draws every equipment and lifestyle item, still visible when everything is owned", () => {
    const empty = render({});
    const all = render({ owned: ITEMS });
    for (const id of ITEMS) {
      const alone = changed(empty, render({ owned: [id] }));
      // The item's own pixels: what it changes on its own, minus what still differs with everything else owned.
      const withoutIt = render({ owned: ITEMS.filter((other) => other !== id) });
      const visible = changed(withoutIt, all);
      expect(alone.size, `${id} drawn`).toBeGreaterThan(20);
      expect(visible.size, `${id} visible with everything owned`).toBeGreaterThan(20);
    }
  });

  it("shows the screen reacting to gig progress", () => {
    const early = render({ working: true, progress: 0.1 });
    const late = render({ working: true, progress: 0.9 });
    expect(changed(early, late).size).toBeGreaterThan(10);
  });

  it("draws agents as they are bought, up to the cap", () => {
    const none = render({});
    const one = render({ agents: [1, 0, 0, 0, 0] });
    const many = render({ agents: [50, 50, 50, 50, 50] });
    expect(changed(none, one).size).toBeGreaterThan(30);
    expect(changed(one, many).size).toBeGreaterThan(changed(none, one).size);
  });
});

describe("the agent rack", () => {
  it("gives every drawn agent its own cubby inside the rack, none overlapping", () => {
    const cells = Array.from({ length: AGENT_CAP }, (_, i) => rackCell(i));
    for (const [i, a] of cells.entries()) {
      expect(a.x).toBeGreaterThan(RACK_FRONT.left);
      expect(a.x + a.w).toBeLessThan(RACK_FRONT.right);
      expect(a.y).toBeGreaterThan(RACK_FRONT.top);
      expect(a.y + a.h).toBeLessThan(RACK_FRONT.bottom);
      for (const b of cells.slice(i + 1)) {
        const apart = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        expect(apart).toBe(true);
      }
    }
  });

  it("is never covered by furniture, whatever is owned", () => {
    const agents = [8, 7, 6, 5, 4];
    const bare = render({ agents });
    const full = render({ agents, owned: ITEMS, working: true, progress: 0.5 });
    for (let y = RACK_FRONT.top; y < RACK_FRONT.bottom; y++) {
      for (let x = RACK_FRONT.left; x < RACK_FRONT.right; x++) {
        expect(full.get(x, y), `pixel ${x},${y}`).toBe(bare.get(x, y));
      }
    }
  });

  it("counts every agent, even past the cap", () => {
    const capped = render({ agents: [8, 7, 6, 5, 4] });
    const more = render({ agents: [9, 7, 6, 5, 4] });
    expect(changed(capped, more).size).toBeGreaterThan(0);
  });
});

describe("agentsToDraw", () => {
  it("takes one from each gig in turn, up to the cap", () => {
    expect(agentsToDraw([2, 0, 1])).toEqual([0, 0, 2]);
    expect(agentsToDraw([100, 100, 100, 100, 100])).toHaveLength(AGENT_CAP);
    expect(new Set(agentsToDraw([100, 1, 1, 1, 1]))).toEqual(new Set([0, 1, 2, 3, 4]));
  });
});
