import { BufferImageSource, Sprite, Texture } from "pixi.js";
import type { PaletteKey } from "../../art";
import type { SceneContext, SceneUpdate } from "../../art";
import { Bitmap, blit, drawBox, drawOnWall, forEachPixel, hash, material, projection } from "./raster";
import type { Box, Ink, Material, Point } from "./raster";
import {
  AGENT,
  AGENT_HEIGHT,
  AGENT_WIDTH,
  CHAIR_BASIC,
  CHAIR_GAMING,
  CHARACTER_IDLE,
  CHARACTER_WORK,
  CHART_POSTER,
  COIN,
  drawText,
  LAMP,
  MUG,
  NEON_SIGN,
  PLANT,
  ROCKET_POSTER,
  SEAT_COLUMN,
  SEAT_ROW,
  STEAM,
  textWidth,
} from "./sprites";

/** The bedroom's size in art pixels. One unit of floor is 4 art pixels across. */
export const ROOM_WIDTH = 408;
export const ROOM_HEIGHT = 324;
/** Animation steps per second. */
const STEPS_PER_SECOND = 6;

export interface RoomSceneData {
  /** A gig is being worked by hand. */
  working: boolean;
  /** How far the hand gig is, 0 to 1. */
  progress: number;
  /** Ids of the equipment and lifestyle items owned. */
  owned: readonly string[];
  /** Agents owned per gig, in gig order. */
  agents: readonly number[];
  reducedMotion: boolean;
}

/** Room size in units (10 to a metre) and wall height. */
const SIZE = 48;
const WALL = 52;
const P = projection(204, 118, 2);

/**
 * The agent rack: an open shelving unit set across the back corner, its
 * front facing the viewer square on. Agents live in its cubbies, one each,
 * so they never overlap anything.
 */
const RACK_DEPTH = 14;
const RACK_HEIGHT = 46;
export const RACK_COLUMNS = 5;
export const RACK_ROWS = 3;
/** The most agents drawn in the room; the rack's counter shows them all. */
export const AGENT_CAP = RACK_COLUMNS * RACK_ROWS;
const CELL_W = 19;
const CELL_H = 23;
const CELL_GAP = 2;

/** The rack's front, in art pixels. */
export const RACK_FRONT = (() => {
  const left = P.at(0, RACK_DEPTH).x;
  const right = P.at(RACK_DEPTH, 0).x;
  const bottom = P.at(RACK_DEPTH, 0).y;
  const top = P.at(RACK_DEPTH, 0, RACK_HEIGHT).y;
  return { left, right, top, bottom };
})();

/** The cubby for the `i`th agent drawn: its top-left corner and size, in art pixels. */
export function rackCell(i: number): { x: number; y: number; w: number; h: number } {
  const col = i % RACK_COLUMNS;
  const row = Math.floor(i / RACK_COLUMNS);
  return {
    x: RACK_FRONT.left + 4 + col * (CELL_W + CELL_GAP),
    y: RACK_FRONT.top + 15 + row * (CELL_H + CELL_GAP),
    w: CELL_W,
    h: CELL_H,
  };
}

/** Screen colours for agents, by the gig they work (bright, dark). */
const AGENT_COLORS: readonly (readonly [PaletteKey, PaletteKey])[] = [
  ["green3", "green1"],
  ["gold3", "gold1"],
  ["blue3", "blue1"],
  ["pink3", "pink2"],
  ["violet2", "violet1"],
];

/**
 * Which gig each drawn agent works, up to the cap: one from each gig in turn,
 * so every gig with an agent shows at least one while there is room.
 */
export function agentsToDraw(counts: readonly number[], cap = AGENT_CAP): number[] {
  const left = [...counts];
  const result: number[] = [];
  while (result.length < cap && left.some((n) => n > 0)) {
    for (let gig = 0; gig < left.length && result.length < cap; gig++) {
      if (left[gig]! > 0) {
        left[gig]!--;
        result.push(gig);
      }
    }
  }
  // Grouped by gig, so each shelf reads as teams.
  return result.sort((a, b) => a - b);
}

const box = (bmp: Bitmap, b: Box, m: Material) => drawBox(bmp, P, b, m);
const WOOD = material("wood2", "wood1", "wood0", { rim: "wood3" });
const LIGHT_WOOD = material("wood3", "wood2", "wood1", { rim: "gold4" });
const METAL = material("ink6", "ink5", "ink4");
const DARK = material("ink3", "ink2", "ink1", { rim: "ink5" });
const PAPER = material("paper2", "paper1", "paper0");

/** Paints the whole bedroom for one moment. Pure: same input, same pixels. */
export function drawRoom(bmp: Bitmap, data: RoomSceneData, step: number): void {
  const owned = new Set(data.owned);
  bmp.clear();
  drawWalls(bmp, step);
  drawFloor(bmp);
  drawRug(bmp);
  drawRack(bmp, data.agents, step);
  if (owned.has("standing-desk")) drawStandingDesk(bmp);
  drawNightstand(bmp);
  drawBed(bmp);
  drawDesk(bmp, data, owned, step);
  if (owned.has("rig")) drawRig(bmp, step);
  drawChairAndCharacter(bmp, data, owned.has("chair"), step);
  if (owned.has("gpu")) drawGpu(bmp, step);
  if (owned.has("plant")) {
    const at = P.at(40, 32);
    blit(bmp, PLANT[Math.floor(step / 4) % 2]!, at.x - 13, at.y - 37);
  }
  if (owned.has("office")) drawMovingBoxes(bmp);
}

// ---------------------------------------------------------------- walls

function drawWalls(bmp: Bitmap, step: number): void {
  // Left-hand wall (its inside face looks down-right), with the window.
  box(bmp, { u: -2, v: -2, z: -4, w: 2, d: SIZE + 2, h: WALL + 4 }, {
    ...material("ink6", "ink2", "ink4", { rim: "paper0" }),
    leftFill: (_a, z) => (z < 4 ? "ink1" : undefined),
    rightFill: (b, z) => leftWall(b - 2, z - 4, step),
  });
  // Right-hand wall (its inside face looks down-left).
  box(bmp, { u: 0, v: -2, z: -4, w: SIZE, d: 2, h: WALL + 4 }, {
    ...material("ink6", "ink5", "ink2", { rim: "paper0" }),
    leftFill: (a, z) => rightWall(a, z - 4),
    rightFill: (_b, z) => (z < 4 ? "ink1" : undefined),
  });
  drawOnWall(bmp, P, "u", 0, 16, 45, ROCKET_POSTER);
  const lit = step % 37 !== 0 && step % 37 !== 2;
  drawOnWall(bmp, P, "u", 0, 24, 47, lit ? NEON_SIGN : { ...NEON_SIGN, legend: { N: "pink2" } });
  drawOnWall(bmp, P, "u", 0, 33, 44, CHART_POSTER);
}

function wallBase(z: number): Ink {
  if (z < 2.5) return "wood2";
  if (z < 3) return "wood3";
  return undefined;
}

/** The right-hand wall, lit by the lamp: striped wallpaper and a baseboard. */
function rightWall(u: number, z: number): Ink {
  const base = wallBase(z);
  if (base) return base;
  if (z >= WALL - 1) return "ink6";
  return Math.floor(u * 2) % 12 === 0 ? "ink6" : "ink5";
}

/** The left-hand wall, a step darker: wallpaper, the window and its curtains. */
function leftWall(v: number, z: number, step: number): Ink {
  const base = wallBase(z);
  if (base) return base;
  if (z >= WALL - 1) return "ink5";
  // Curtain rod and curtains either side of the window.
  if (v >= 18 && v < 40 && z >= 43 && z < 44) return "gold2";
  if ((v >= 19 && v < 22.5) || (v >= 35.5 && v < 39)) {
    if (z >= 18 && z < 43) {
      const fold = Math.floor(v * 4) % 4;
      return z < 18.5 ? "red0" : fold === 0 ? "red0" : fold === 3 ? "red3" : fold === 1 ? "red1" : "red2";
    }
  }
  if (v >= 22.5 && v < 35.5 && z >= 22 && z < 42) return windowPane(v - 22.5, z - 22, step);
  return Math.floor(v * 2) % 12 === 0 ? "ink5" : "ink4";
}

/** The window at night: sky, moon, stars and a city skyline with lit windows. */
function windowPane(v: number, z: number, step: number): Ink {
  // Frame, cross bars and sill.
  if (v < 0.5 || v >= 12.5 || z < 1 || z >= 19.5) return "paper1";
  if (v >= 6.25 && v < 6.75) return "paper1";
  if (z >= 10 && z < 10.5) return "paper1";
  const col = Math.floor(v * 4);
  // Skyline: buildings of random heights across the bottom pane.
  const height = 2 + Math.floor(hash(col >> 2, 7) * 6);
  if (z < 1 + height) {
    const row = Math.floor(z * 2);
    const lit = col % 2 === 0 && row % 2 === 0 && hash(col, row) < 0.4;
    const flicker = hash(col, row + Math.floor(step / 30)) < 0.9;
    return lit && flicker ? "gold3" : "ink2";
  }
  // Moon.
  const dx = (v - 9.5) * 2;
  const dz = (z - 15.5) * 1;
  if (dx * dx + dz * dz < 6.5) return dx * dx + dz * dz < 2.5 && dx > -1 ? "gold4" : "paper2";
  // Stars.
  if (z > 11 && hash(col, Math.floor(z * 2) * 3) < 0.04) return (step + col) % 12 === 0 ? "blue3" : "paper2";
  if (z < 6) return "violet1";
  if (z < 13) return "blue1";
  return "blue0";
}

function drawFloor(bmp: Bitmap): void {
  box(bmp, { u: 0, v: 0, z: -4, w: SIZE, d: SIZE, h: 4 }, {
    ...material("wood2", "ink2", "ink1"),
    topFill: (u, v) => floorPlank(u, v),
    leftFill: (_a, z) => (z >= 3 ? "wood0" : undefined),
    rightFill: (_b, z) => (z >= 3 ? "wood0" : undefined),
  });
}

/** Floorboards running along u, with staggered ends. */
function floorPlank(u: number, v: number): Ink {
  const band = Math.floor(v / 3);
  if (v - band * 3 < 0.5) return "wood1";
  const shifted = u + band * 11;
  if (shifted % 16 < 0.5) return "wood1";
  const plank = Math.floor(shifted / 16);
  const tone = hash(band, plank);
  if (hash(Math.floor(u * 4), Math.floor(v * 2)) < 0.03) return "wood1";
  if (v - band * 3 < 1) return tone < 0.4 ? "wood3" : "wood2";
  return tone < 0.4 ? "wood2" : tone < 0.8 ? "wood2" : "wood3";
}

function drawRug(bmp: Bitmap): void {
  const W = 18;
  const D = 16;
  box(bmp, { u: 14, v: 19, z: 0, w: W, d: D, h: 0.5 }, {
    ...material("blue2", "blue1", "blue1"),
    topFill: (a, b) => {
      const edge = Math.min(a, b, W - a, D - b);
      if (edge < 0.75) return "blue1";
      if (edge < 1.25) return "blue4";
      if (edge < 2) return "blue1";
      const d = Math.abs(a - W / 2) + Math.abs(b - D / 2);
      if (d < 1.5) return "gold3";
      if (d % 4 < 0.75) return "blue3";
      return "blue2";
    },
  });
}

// ---------------------------------------------------------------- agent rack

function drawRack(bmp: Bitmap, counts: readonly number[], step: number): void {
  const { left, right, top, bottom } = RACK_FRONT;
  // The top: a triangle across the corner.
  const apex = P.at(0, 0, RACK_HEIGHT);
  forEachPixel([apex, P.at(RACK_DEPTH, 0, RACK_HEIGHT), P.at(0, RACK_DEPTH, RACK_HEIGHT)], (x, y) =>
    bmp.set(x, y, y < apex.y + 2 ? "ink0" : "wood3"),
  );
  // A router on top, its lights blinking with agent traffic.
  const router = P.at(RACK_DEPTH / 2 - 1, RACK_DEPTH / 2 - 1, RACK_HEIGHT);
  const rx = router.x - 9;
  const ry = router.y - 7;
  bmp.rect(rx + 2, ry - 6, 1, 6, "ink0");
  bmp.rect(rx + 15, ry - 6, 1, 6, "ink0");
  bmp.rect(rx, ry, 18, 6, "ink0");
  bmp.rect(rx + 1, ry + 1, 16, 1, "ink4");
  bmp.rect(rx + 1, ry + 2, 16, 3, "ink2");
  const busy = counts.some((n) => n > 0);
  for (let i = 0; i < 4; i++) bmp.set(rx + 4 + i * 3, ry + 3, busy && (step + i * 3) % 5 < 3 ? "green3" : "ink4");
  // The front: a wooden frame with a counter display and cubbies.
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      const edge = x === left || x === right - 1 || y === top || y === bottom - 1;
      bmp.set(x, y, edge ? "ink0" : y === top + 1 ? "gold4" : x === left + 1 ? "wood3" : x === right - 2 ? "wood1" : "wood2");
    }
  }
  // Counter: how many agents are deployed, all of them, even past the cap.
  const total = counts.reduce((sum, n) => sum + n, 0);
  const label = `x${total}`;
  const displayW = Math.max(textWidth(label) + 16, 32);
  const dx = Math.round((left + right - displayW) / 2);
  bmp.rect(dx - 1, top + 3, displayW + 2, 11, "ink0");
  bmp.rect(dx, top + 4, displayW, 9, "ink1");
  // A tiny agent head beside the number.
  bmp.rect(dx + 3, top + 6, 7, 5, total > 0 ? "paper1" : "ink4");
  bmp.rect(dx + 4, top + 7, 5, 3, total > 0 ? "green2" : "ink2");
  drawText((x, y, ink) => bmp.set(x, y, ink), label, dx + 13, top + 6, total > 0 ? "green3" : "ink5");

  const drawn = agentsToDraw(counts);
  for (let i = 0; i < AGENT_CAP; i++) {
    const cell = rackCell(i);
    const gig = drawn[i];
    const color = gig === undefined ? null : AGENT_COLORS[gig % AGENT_COLORS.length]!;
    for (let y = cell.y; y < cell.y + cell.h; y++) {
      for (let x = cell.x; x < cell.x + cell.w; x++) {
        const fromTop = y - cell.y;
        const fromBottom = cell.y + cell.h - 1 - y;
        let ink: Ink = fromTop < 2 ? "ink0" : x === cell.x ? "ink0" : color ? "ink2" : "ink1";
        if (fromBottom === 0) ink = "wood1";
        else if (fromBottom === 1 && color) ink = color[1];
        bmp.set(x, y, ink);
      }
    }
    if (!color) {
      // An empty charging pad.
      bmp.rect(cell.x + 6, cell.y + cell.h - 3, 8, 1, "ink3");
      continue;
    }
    const frame = AGENT[Math.floor((step + i * 5) / 9) % 2]!;
    const bob = (step + i * 2) % 8 < 4 ? 0 : 1;
    blit(
      bmp,
      frame,
      cell.x + Math.floor((cell.w - AGENT_WIDTH) / 2) + 1,
      cell.y + cell.h - 1 - AGENT_HEIGHT - bob,
      { e: color[0], E: color[1] },
    );
  }
}

// ---------------------------------------------------------------- left wall

/** The standing desk against the left wall, raised, with a stool in front of it. */
function drawStandingDesk(bmp: Bitmap): void {
  for (const v of [22, 30]) {
    box(bmp, { u: 0.5, v, z: 0, w: 5, d: 1, h: 1 }, METAL);
    box(bmp, { u: 2.5, v, z: 1, w: 1, d: 1, h: 15 }, METAL);
  }
  box(bmp, { u: 0, v: 21, z: 16, w: 6, d: 11, h: 1 }, LIGHT_WOOD);
  // Control pad with up/down buttons on the front edge.
  box(bmp, { u: 6, v: 28, z: 15, w: 0.5, d: 2, h: 1 }, material("ink2", "ink1", "ink2", { rightFill: (b) => (b < 1 ? "green3" : "red2") }));
  // A stack of books on top.
  box(bmp, { u: 1, v: 23, z: 17, w: 3, d: 4, h: 1 }, material("red2", "red1", "red0", { rightFill: (_b, z) => (z < 0.5 ? "paper1" : undefined) }));
  box(bmp, { u: 1, v: 23, z: 18, w: 3, d: 4, h: 1 }, material("blue3", "blue2", "blue1", { rightFill: (_b, z) => (z < 0.5 ? "paper1" : undefined) }));
  box(bmp, { u: 1.5, v: 23.5, z: 19, w: 2.5, d: 3, h: 1 }, material("green3", "green2", "green1"));
  // The stool he sits on anyway.
  box(bmp, { u: 9, v: 25.5, z: 0, w: 3, d: 3, h: 0.5 }, METAL);
  box(bmp, { u: 10, v: 26.5, z: 0.5, w: 1, d: 1, h: 7 }, METAL);
  box(bmp, { u: 8.75, v: 25.25, z: 7.5, w: 3.5, d: 3.5, h: 1.5 }, material("red2", "red1", "red0", { rim: "red3" }));
}

function drawNightstand(bmp: Bitmap): void {
  box(bmp, { u: 0, v: 32, z: 0, w: 6, d: 5, h: 9 }, {
    ...WOOD,
    rightFill: (b, z) => {
      if (z >= 4.5 && z < 5) return "wood0";
      if (b >= 2 && b < 3 && ((z >= 2 && z < 3) || (z >= 6.5 && z < 7.5))) return "gold3";
      return undefined;
    },
  });
  const at = P.at(3, 34.5, 9);
  blit(bmp, LAMP, at.x - 6, at.y - 15);
}

function drawBed(bmp: Bitmap): void {
  box(bmp, { u: 0, v: 37, z: 0, w: 21, d: 11, h: 4 }, WOOD);
  // Headboard against the wall.
  box(bmp, { u: 0, v: 36.5, z: 0, w: 1.5, d: 11.5, h: 14 }, {
    ...WOOD,
    rightFill: (b, z) => (z > 12.5 ? "wood3" : Math.floor(b * 2) % 4 === 0 ? "wood1" : undefined),
  });
  // Mattress and pillow.
  box(bmp, { u: 1.5, v: 37.5, z: 4, w: 19, d: 10, h: 3 }, PAPER);
  box(bmp, { u: 2.5, v: 38.5, z: 7, w: 4, d: 8, h: 2 }, { ...material("paper2", "paper1", "paper0"), outline: "ink4" });
  // Blanket: a red plaid with the white sheet folded over its top edge.
  box(bmp, { u: 8, v: 37, z: 3.5, w: 13, d: 11, h: 5 }, {
    ...material("red2", "red1", "red0"),
    topFill: (a, b) => {
      if (a < 1.5) return a < 1 ? "paper2" : "paper0";
      const ca = Math.floor(a * 2) % 6 === 0;
      const cb = Math.floor(b * 2) % 6 === 0;
      if (ca && cb) return "red0";
      if (ca || cb) return "red1";
      return Math.floor(b * 2) % 6 === 3 && Math.floor(a * 4) % 2 === 0 ? "red3" : "red2";
    },
    leftFill: (a) => (a < 1.5 ? "paper1" : Math.floor(a * 2) % 6 === 0 ? "red0" : undefined),
    rightFill: (b) => (Math.floor(b * 2) % 6 === 0 ? "red0" : undefined),
  });
}

// ---------------------------------------------------------------- desk

const DESK = { u: 22, v: 0, w: 19, d: 10, z: 8 };

function drawDesk(bmp: Bitmap, data: RoomSceneData, owned: Set<string>, step: number): void {
  // Legs at the left end; the rig or a drawer pedestal under the right end.
  box(bmp, { u: DESK.u + 0.5, v: DESK.d - 1.5, z: 0, w: 1, d: 1, h: DESK.z }, METAL);
  box(bmp, { u: DESK.u + 0.5, v: 0.5, z: 0, w: 1, d: 1, h: DESK.z }, METAL);
  {
    box(bmp, { u: 35, v: 1, z: 0, w: 5, d: 7, h: DESK.z }, {
      ...WOOD,
      leftFill: (a, z) => {
        if ((z >= 3 && z < 3.5) || (z >= 6 && z < 6.5)) return "wood0";
        if (a >= 2 && a < 3 && ((z >= 1.5 && z < 2) || (z >= 4.5 && z < 5) || (z >= 7.5 && z < 8))) return "paper1";
        return undefined;
      },
    });
  }
  box(bmp, { u: DESK.u, v: DESK.v, z: DESK.z, w: DESK.w, d: DESK.d, h: 1 }, LIGHT_WOOD);
  const top = DESK.z + 1;

  drawCoffee(bmp, owned.has("coffee"), step);
  if (owned.has("monitor")) drawMonitor(bmp, P.at(38.5, 2, top), 30, 22, (x, y, w, h) => dashboardScreen(x, y, w, h, step));
  drawMonitor(bmp, P.at(31, 3, top), 48, 32, (x, y, w, h) => mainScreen(x, y, w, h, data, step));
  if (owned.has("laptop")) drawLaptop(bmp, P.at(37, 8, top), step);
  drawKeyboard(bmp, owned.has("keyboard"), step);
  const mug = P.at(40, 8, top);
  blit(bmp, MUG, mug.x - 4, mug.y - 7);
}

/** Energy drinks, or the espresso machine once bought, at the desk's left end. */
function drawCoffee(bmp: Bitmap, coffee: boolean, step: number): void {
  const top = DESK.z + 1;
  if (!coffee) {
    for (const [u, v] of [
      [22.5, 3.5],
      [23.5, 5],
    ] as const) {
      box(bmp, { u, v, z: top, w: 1, d: 1, h: 4 }, material("ink6", "green2", "green1", { leftFill: (_a, z) => (z >= 2 && z < 3 ? "paper2" : z > 3.5 ? "ink6" : undefined) }));
    }
    return;
  }
  // Espresso machine: red body, chrome group head, a cup under the spout.
  box(bmp, { u: 22.5, v: 1, z: top, w: 5, d: 4, h: 9 }, {
    ...material("red2", "red2", "red1", { rim: "red3" }),
    topFill: (a, b) => (a > 0.5 && a < 2.5 && b > 0.5 && b < 3 ? "ink6" : undefined),
    leftFill: (a, z) => {
      if (z >= 7 && z < 8 && a >= 3.5 && a < 4.5) return "green3";
      if (a >= 0.75 && a < 4.25 && z >= 0.5 && z < 6) {
        if (z >= 5) return "ink6";
        if (a >= 2 && a < 3 && z >= 0.5 && z < 2.5) return z < 1 ? "paper0" : "paper2";
        if (a >= 2.25 && a < 2.75 && z >= 2.5) return "wood0";
        return "ink1";
      }
      return undefined;
    },
  });
  const at = P.at(25, 3, top + 9);
  blit(bmp, STEAM[Math.floor(step / 2) % 2]!, at.x - 1, at.y - 8);
}

/**
 * A monitor on a stand, turned to face the room square on, so its screen is
 * an upright rectangle. `base` is where the stand meets the desk; `w`, `h`
 * the monitor's outer size; `screen` paints its face, given the pixel inside
 * the bezel and the face's size.
 */
function drawMonitor(
  bmp: Bitmap,
  base: Point,
  w: number,
  h: number,
  screen: (x: number, y: number, w: number, h: number) => Ink,
): void {
  const bx = Math.round(base.x);
  const by = Math.round(base.y);
  // Foot and neck.
  bmp.rect(bx - 8, by - 3, 16, 3, "ink0");
  bmp.rect(bx - 7, by - 2, 14, 1, "ink3");
  bmp.rect(bx - 3, by - 9, 6, 6, "ink0");
  bmp.rect(bx - 2, by - 9, 4, 6, "ink3");
  const x0 = bx - Math.floor(w / 2);
  const y0 = by - 8 - h;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const bezel = x < 3 || y < 3 || x >= w - 3 || y >= h - 4;
      let ink: Ink = edge ? "ink0" : bezel ? (y === 1 ? "ink4" : "ink2") : screen(x - 3, y - 3, w - 6, h - 7);
      if (!edge && y === h - 2 && x === w - 5) ink = "green3"; // power light
      bmp.set(x0 + x, y0 + y, ink);
    }
  }
}

/**
 * The main monitor: a chat with Claude filling up as the gig progresses and a
 * progress bar with the percentage under it; a screensaver when idle.
 */
function mainScreen(x: number, y: number, w: number, h: number, data: RoomSceneData, step: number): Ink {
  if (!data.working) {
    // Screensaver: a gold spark bouncing around a dark screen.
    const sx = Math.abs(((Math.floor(step / 1) + 10) % ((w - 5) * 2)) - (w - 5));
    const sy = Math.abs((Math.floor(step / 1) % ((h - 5) * 2)) - (h - 5));
    const dx = x - sx - 2;
    const dy = y - sy - 2;
    if ((dx === 0 && Math.abs(dy) <= 2) || (dy === 0 && Math.abs(dx) <= 2)) return dx === 0 && dy === 0 ? "gold4" : "gold2";
    return "blue0";
  }
  const p = data.progress;
  // Title bar with the app's spark and window dots.
  if (y < 4) {
    if (y === 3) return "ink1";
    if (y >= 1 && y <= 2 && x >= 1 && x <= 2) return "gold2";
    if (y >= 1 && y <= 2 && x >= 5 && x <= 14) return y === 1 ? "paper0" : "ink3";
    if (y === 1 || y === 2) return x === w - 3 ? "red2" : x === w - 6 ? "gold3" : x === w - 9 ? "green3" : "ink3";
    return "ink3";
  }
  // The prompt: a blue bubble on the right.
  if (y >= 6 && y <= 9 && x >= w - 22 && x < w - 1) {
    if (y === 6 || y === 9 || x === w - 22 || x === w - 2) return "blue1";
    return (y === 7 && x < w - 4) || (y === 8 && x < w - 10) ? "blue4" : "blue2";
  }
  // The answer: lines appearing as the gig progresses, with a cursor.
  const lines = [30, 34, 26, 32, 18];
  const written = p * lines.reduce((s, n) => s + n, 0);
  let before = 0;
  for (let i = 0; i < lines.length; i++) {
    const ly = 12 + i * 2;
    if (y === ly) {
      const length = Math.max(0, Math.min(lines[i]!, written - before));
      if (x >= 1 && x < 1 + length) return (x + i * 3) % 7 === 0 ? "ink0" : "paper1";
      if (x === 1 + Math.floor(length) && length < lines[i]! && length > 0 && step % 2 === 0) return "gold3";
      if (x === 1 && length === 0 && written <= before && written > before - 1 && step % 2 === 0) return "gold3";
      return "ink0";
    }
    before += lines[i]!;
  }
  // Progress bar and percentage.
  const barY = h - 7;
  const percent = `${Math.floor(p * 100)}%`;
  const textX = w - textWidth(percent) - 1;
  if (y >= barY && y < barY + 5) {
    if (x >= textX) {
      const glyphX = x - textX;
      const glyphY = y - barY;
      let lit = false;
      drawText((gx, gy) => {
        if (gx === glyphX && gy === glyphY) lit = true;
      }, percent, 0, 0, "gold3");
      return lit ? "gold3" : "ink0";
    }
    const barW = textX - 3;
    if (x >= barW + 1) return "ink0";
    if (y === barY || y === barY + 4 || x === 0 || x === barW) return "ink2";
    return x < 1 + Math.round(p * (barW - 1)) ? (y === barY + 1 ? "green4" : "green2") : "ink1";
  }
  return "ink0";
}

/** The second monitor: dashboards with bars going up and a line that only rises. */
function dashboardScreen(x: number, y: number, w: number, h: number, step: number): Ink {
  if (y === 0) return x < 6 ? "red2" : "ink2";
  const half = Math.floor(w / 2);
  if (x < half) {
    const bar = Math.floor((x - 1) / 3);
    if (x < 1 || (x - 1) % 3 === 2) return "ink0";
    const height = 3 + ((bar * 3 + Math.floor(step / 3)) % (h - 5));
    return h - 1 - y < height ? (bar === 3 ? "gold3" : "green3") : "ink0";
  }
  const lx = x - half;
  const lineY = h - 2 - Math.round((lx * (h - 4)) / (w - half) + Math.sin((lx + step) * 0.9));
  if (y === lineY || y === lineY + 1) return y === lineY ? "blue3" : "blue1";
  return (x + y) % 4 === 0 ? "ink1" : "ink0";
}

/** The laptop, open and turned to face the room, with code scrolling up its screen. */
function drawLaptop(bmp: Bitmap, base: Point, step: number): void {
  const bx = Math.round(base.x);
  const by = Math.round(base.y);
  const w = 24;
  const h = 15;
  // Deck: the keyboard half, a thin slab.
  bmp.rect(bx - 13, by - 3, 26, 3, "ink0");
  bmp.rect(bx - 12, by - 2, 24, 1, "paper0");
  const x0 = bx - w / 2;
  const y0 = by - 3 - h;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const edge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      const bezel = x < 2 || y < 2 || x >= w - 2 || y >= h - 2;
      let ink: Ink;
      if (edge) ink = "ink0";
      else if (bezel) ink = "paper0";
      else {
        const line = (y + Math.floor(step / 2)) % 3;
        const length = 4 + Math.floor(hash(y + Math.floor(step / 2), 3) * 14);
        const indent = 2 + (hash(y + Math.floor(step / 2), 5) < 0.4 ? 3 : 0);
        ink = line === 0 && x >= indent && x < indent + length ? (x < indent + 3 ? "violet2" : "green3") : "ink1";
      }
      bmp.set(x0 + x, y0 + y, ink);
    }
  }
}

/** The keyboard on the desk's front edge: plain beige, or RGB once bought. */
function drawKeyboard(bmp: Bitmap, rgb: boolean, step: number): void {
  const RAINBOW: PaletteKey[] = ["red2", "gold2", "gold3", "green2", "blue3", "violet2", "pink2"];
  box(bmp, { u: 24, v: 7, z: DESK.z + 1, w: 6, d: 2.5, h: 0.75 }, {
    ...(rgb ? material("ink2", "ink1", "ink1") : material("paper0", "ink6", "ink5")),
    topFill: (a, b) => {
      const col = Math.floor(a * 4);
      const row = Math.floor(b * 2);
      if (col % 2 === 0 || a < 0.25 || b < 0.25 || b > 2.25) return undefined;
      return rgb ? RAINBOW[(col + row + step) % RAINBOW.length] : "paper2";
    },
    leftFill: rgb ? (a) => RAINBOW[(Math.floor(a * 2) + step) % RAINBOW.length] : undefined,
  });
}

/** The liquid-cooled rig: a tall tower at the end of the desk, glass side, fans, coolant, heat. */
function drawRig(bmp: Bitmap, step: number): void {
  const H = 14;
  box(bmp, { u: 42, v: 1, z: 0, w: 5.5, d: 6, h: H }, {
    ...DARK,
    leftFill: (a, z) => {
      const col = Math.floor(a * 4);
      const row = Math.floor((H - z) * 2);
      if (col < 1 || col >= 21 || row < 1 || row >= 26) return "ink4";
      const ring: PaletteKey[] = ["pink2", "violet2", "blue2", "green2"];
      for (const cy of [6, 15]) {
        const cx = 14;
        const d = (col - cx) ** 2 + (row - cy) ** 2;
        if (d <= 20) {
          if (d <= 2) return "ink5";
          if (d >= 13) return ring[(step + cy) % 4]!;
          const angle = Math.atan2(row - cy, col - cx) + step * 0.8;
          return Math.floor((angle / Math.PI) * 3 + 12) % 2 === 0 ? "ink6" : "ink1";
        }
      }
      // Coolant loop with liquid moving through it, and the pump.
      const flow = (row + col + step) % 4 === 0;
      if ((col === 3 && row >= 3 && row <= 22) || (row === 3 && col >= 3 && col <= 9) || (row === 22 && col >= 3 && col <= 14)) {
        return flow ? "blue4" : "blue3";
      }
      if (row >= 20 && row < 25 && col >= 13 && col < 18) return row === 20 ? "blue3" : "blue2";
      return "ink0";
    },
    rightFill: (b, z) => {
      if (z >= H - 1.5 && z < H - 1 && b >= 4.5 && b < 5) return "green3";
      if (Math.floor(z * 2) % 3 === 0 && z > 1 && z < H - 2 && b > 1 && b < 4.5) return "ink1";
      return undefined;
    },
  });
  // Heat rising off the top.
  for (let i = 0; i < 4; i++) {
    const base = P.at(43 + i, 2 + i, H);
    const rise = (step + i * 3) % 10;
    const x = base.x + ((rise >> 1) % 2 === 0 ? 0 : 1);
    bmp.set(x, base.y - 3 - rise, rise < 5 ? "red3" : "gold3");
    bmp.set(x + 1, base.y - 4 - rise, rise < 7 ? "red2" : undefined);
  }
}

// ---------------------------------------------------------------- character

const CHAIR = { u: 24, v: 12.5 };
/** The seat's height, in units. */
const SEAT_Z = 5.5;

function drawChairAndCharacter(bmp: Bitmap, data: RoomSceneData, gaming: boolean, step: number): void {
  const at = P.at(CHAIR.u, CHAIR.v, SEAT_Z);
  const x = Math.round(at.x) - SEAT_COLUMN;
  const y = Math.round(at.y) - SEAT_ROW;
  // A soft shadow under the chair.
  const floor = P.at(CHAIR.u, CHAIR.v, 0);
  for (let i = -9; i <= 9; i++) {
    for (let j = -2; j <= 2; j++) {
      if ((i / 9) ** 2 + (j / 2.5) ** 2 < 1 && bmp.get(floor.x + i, floor.y + j)?.startsWith("wood")) {
        bmp.set(floor.x + i, floor.y + j, "wood1");
      }
    }
  }
  blit(bmp, gaming ? CHAIR_GAMING : CHAIR_BASIC, x, y);
  const sprite = data.working ? CHARACTER_WORK[step % 2]! : CHARACTER_IDLE[Math.floor(step / 6) % 2]!;
  blit(bmp, sprite, x, y + (data.working ? 0 : 1));
}

// ---------------------------------------------------------------- floor items

/** The second-hand GPU, standing on a milk crate with a crypto sticker. */
function drawGpu(bmp: Bitmap, step: number): void {
  box(bmp, { u: 38, v: 13, z: 0, w: 6, d: 5, h: 6 }, {
    ...material("green2", "green1", "green0", { rim: "green3" }),
    leftFill: (a, z) => (z >= 1 && z < 5 && Math.floor(a * 4) % 3 === 1 ? "green0" : undefined),
    rightFill: (b, z) => (z >= 1 && z < 5 && Math.floor(b * 4) % 3 === 1 ? "green0" : undefined),
  });
  box(bmp, { u: 38, v: 15, z: 6, w: 6, d: 1, h: 7 }, {
    ...material("ink3", "ink2", "ink1", { rim: "ink5" }),
    leftFill: (a, z) => {
      const x = Math.floor(a * 4);
      const y = Math.floor((7 - z) * 2);
      if (y >= 12) return x % 2 === 0 ? "gold3" : "ink1";
      for (const cx of [6, 17]) {
        const dx = x - cx;
        const dy = y - 6;
        const d = dx * dx + dy * dy;
        if (d <= 22) {
          if (d <= 2) return "paper0";
          if (d >= 17) return "ink6";
          const angle = Math.atan2(dy, dx) + step * 0.9;
          return Math.floor((angle / Math.PI) * 3 + 12) % 2 === 0 ? "ink6" : "ink1";
        }
      }
      return undefined;
    },
  });
  const coin = P.at(41, 18, 3.5);
  blit(bmp, COIN, coin.x - 3, coin.y - 4);
}

/** Rent an office: moving boxes, packed. */
function drawMovingBoxes(bmp: Bitmap): void {
  const CARD = material("wood3", "wood2", "wood1", { topFill: (_a, b) => (b >= 2.25 && b < 2.75 ? "gold4" : undefined) });
  box(bmp, { u: 27, v: 37, z: 0, w: 6, d: 5, h: 6 }, {
    ...CARD,
    leftFill: (a, z) => (a >= 1 && a < 4 && z >= 3 && z < 4.5 ? "paper1" : undefined),
  });
  box(bmp, { u: 28, v: 38, z: 6, w: 4, d: 4, h: 4 }, { ...CARD, topFill: (_a, b) => (b >= 1.75 && b < 2.25 ? "gold4" : undefined) });
}

/**
 * The bedroom as a `PixelScene` setup: one texture repainted whenever what it
 * shows changes, at a few animation steps per second.
 */
export function setupRoom({ root }: SceneContext): SceneUpdate<RoomSceneData> {
  const bitmap = new Bitmap(ROOM_WIDTH, ROOM_HEIGHT);
  const pixels = new Uint8Array(ROOM_WIDTH * ROOM_HEIGHT * 4);
  const source = new BufferImageSource({ resource: pixels, width: ROOM_WIDTH, height: ROOM_HEIGHT, scaleMode: "nearest" });
  root.addChild(new Sprite(new Texture({ source })));
  let drawn = "";

  return (data, frame) => {
    const step = data.reducedMotion ? 0 : Math.floor(frame.seconds * STEPS_PER_SECOND);
    const key = `${step}|${data.working}|${Math.floor(data.progress * 100)}|${data.owned.join(",")}|${data.agents.join(",")}`;
    if (key === drawn) return;
    drawn = key;
    drawRoom(bitmap, data, step);
    bitmap.toRgba(pixels);
    source.update();
  };
}
