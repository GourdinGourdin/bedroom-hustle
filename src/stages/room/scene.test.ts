import { describe, expect, it } from "vitest";
import { balance } from "./balance";
import { Bitmap } from "./raster";
import { AGENT_CAP, agentsToDraw, drawRoom, ROOM_HEIGHT, ROOM_WIDTH } from "./scene";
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

describe("agentsToDraw", () => {
  it("takes one from each gig in turn, up to the cap", () => {
    expect(agentsToDraw([2, 0, 1])).toEqual([0, 2, 0]);
    expect(agentsToDraw([100, 100, 100, 100, 100])).toHaveLength(AGENT_CAP);
    expect(new Set(agentsToDraw([100, 1, 1, 1, 1]))).toEqual(new Set([0, 1, 2, 3, 4]));
  });
});
