import { BufferImageSource, Sprite, Texture } from "pixi.js";
import type { PaletteKey } from "../../art";
import type { SceneContext, SceneUpdate } from "../../art";
import { Bitmap, blit, drawBox, drawOnWall, hash, material, projection } from "./raster";
import type { Box, Ink, Material } from "./raster";
import {
  AGENT,
  CHARACTER_IDLE,
  CHARACTER_WORK,
  CHART_POSTER,
  COIN,
  LAMP,
  MUG,
  NEON_SIGN,
  PLANT,
  ROCKET_POSTER,
  STEAM,
} from "./sprites";

/** The bedroom's size in art pixels. */
export const ROOM_WIDTH = 184;
export const ROOM_HEIGHT = 144;
/** The most agents drawn in the room; the panel still counts them all. */
export const AGENT_CAP = 10;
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

const P = projection(92, 54);
const SIZE = 40;
const WALL = 44;

/** Screen colours for agents, by the gig they work (bright, dark). */
const AGENT_COLORS: readonly (readonly [PaletteKey, PaletteKey])[] = [
  ["green3", "green1"],
  ["gold3", "gold1"],
  ["blue3", "blue1"],
  ["pink3", "pink2"],
  ["violet2", "violet1"],
];

/**
 * Where agents stand, in the order they arrive: two rows on the rug, back
 * row first so later ones never hide earlier ones.
 */
const AGENT_SPOTS: readonly { u: number; v: number }[] = [
  { u: 18, v: 25 },
  { u: 22, v: 21 },
  { u: 15, v: 28 },
  { u: 26, v: 17 },
  { u: 24, v: 28 },
  { u: 28, v: 24 },
  { u: 20, v: 32 },
  { u: 31, v: 21 },
  { u: 17, v: 35 },
  { u: 34, v: 18 },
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
  return result;
}

const box = (bmp: Bitmap, b: Box, m: Material) => drawBox(bmp, P, b, m);
const WOOD = material("wood2", "wood1", "wood0", { rim: "wood3" });
const LIGHT_WOOD = material("wood3", "wood2", "wood1");
const METAL = material("ink6", "ink5", "ink4");
const DARK = material("ink3", "ink2", "ink1", { rim: "ink4" });
const PAPER = material("paper2", "paper1", "paper0");

/** Paints the whole bedroom for one moment. Pure: same input, same pixels. */
export function drawRoom(bmp: Bitmap, data: RoomSceneData, step: number): void {
  const owned = new Set(data.owned);
  bmp.clear();
  drawWalls(bmp, step);
  drawFloor(bmp);
  drawRug(bmp);
  drawDresser(bmp, owned.has("coffee"), step);
  if (owned.has("standing-desk")) drawStandingDesk(bmp);
  drawNightstand(bmp);
  drawBed(bmp);
  drawDesk(bmp, data, owned, step);
  drawChairAndCharacter(bmp, data, owned.has("chair"), step);
  if (owned.has("rig")) drawRig(bmp, step);
  if (owned.has("gpu")) drawGpu(bmp, step);
  drawAgents(bmp, data.agents, step);
  if (owned.has("plant")) blit(bmp, PLANT[Math.floor(step / 4) % 2]!, P.at(37, 31).x - 8, P.at(37, 31).y - 19);
  if (owned.has("office")) drawMovingBoxes(bmp);
}

function drawWalls(bmp: Bitmap, step: number): void {
  // Left-hand wall (its inside face looks down-right), with the window.
  box(bmp, { u: -3, v: -3, z: -6, w: 3, d: SIZE + 3, h: WALL + 6 }, {
    ...material("ink5", "ink2", "ink3", { rim: "ink6" }),
    leftFill: (_a, z) => (z < 6 ? "ink1" : undefined),
    rightFill: (b, z) => leftWall(b - 3, z - 6, step),
  });
  // Right-hand wall (its inside face looks down-left).
  box(bmp, { u: 0, v: -3, z: -6, w: SIZE, d: 3, h: WALL + 6 }, {
    ...material("ink5", "ink4", "ink2", { rim: "ink6" }),
    leftFill: (a, z) => rightWall(a, z - 6),
    rightFill: (_b, z) => (z < 6 ? "ink1" : undefined),
  });
  drawOnWall(bmp, P, "u", 0, 3, 39, ROCKET_POSTER);
  drawOnWall(bmp, P, "u", 0, 32, 40, CHART_POSTER);
  const lit = step % 37 !== 0 && step % 37 !== 2;
  drawOnWall(bmp, P, "u", 0, 17, 37, lit ? NEON_SIGN : { ...NEON_SIGN, legend: { N: "pink2" } });
  // Window sill.
  box(bmp, { u: 0, v: 24, z: 16, w: 2, d: 13, h: 1 }, material("paper1", "paper0", "ink6"));
}

function wallBase(z: number): Ink {
  if (z < 3) return "wood1";
  if (z < 4) return "wood2";
  if (z >= WALL - 2) return z >= WALL - 1 ? "ink2" : undefined;
  return undefined;
}

/** The right-hand wall: striped wallpaper, baseboard. */
function rightWall(u: number, z: number): Ink {
  const base = wallBase(z);
  if (base) return base;
  if (z >= WALL - 2) return "ink5";
  return Math.floor(u * 2) % 8 === 0 ? "ink5" : "ink4";
}

/** The left-hand wall: darker wallpaper, a cork board, the window and its curtains. */
function leftWall(v: number, z: number, step: number): Ink {
  const base = wallBase(z);
  if (base) return base;
  if (z >= WALL - 2) return "ink4";
  // Curtain rod and curtains either side of the window.
  if (v >= 22 && v < 39 && z >= 38 && z < 39) return "gold1";
  if ((v >= 22.5 && v < 25.5) || (v >= 35.5 && v < 38.5)) {
    if (z >= 15 && z < 38) {
      const fold = Math.floor(v * 2) % 3;
      return z < 16 ? "red0" : fold === 0 ? "red0" : fold === 1 ? "red1" : "red2";
    }
  }
  if (v >= 25.5 && v < 35.5 && z >= 17 && z < 37) return windowPane(v - 25.5, z - 17, step);
  // Cork board with sticky notes.
  if (v >= 6 && v < 17 && z >= 24 && z < 34) {
    if (v < 6.5 || v >= 16.5 || z < 25 || z >= 33) return "wood1";
    const notes: [number, number, PaletteKey][] = [
      [7.5, 29, "gold4"],
      [10.5, 26, "pink3"],
      [12, 30, "blue4"],
      [14.5, 27, "green4"],
    ];
    for (const [nv, nz, color] of notes) {
      if (v >= nv && v < nv + 2 && z >= nz && z < nz + 3) return z >= nz + 1.5 && z < nz + 2 && v < nv + 1.5 ? "ink3" : color;
    }
    return hash(Math.floor(v * 2), Math.floor(z)) < 0.2 ? "wood1" : "wood2";
  }
  return Math.floor(v * 2) % 8 === 0 ? "ink2" : "ink3";
}

/** The window at night: sky, moon, stars and a city skyline with lit windows. */
function windowPane(v: number, z: number, step: number): Ink {
  // Frame and the cross bar.
  if (v < 0.5 || v >= 9.5 || z < 1 || z >= 19) return "wood3";
  if (v >= 4.5 && v < 5.5) return "wood3";
  if (z >= 10 && z < 11) return "wood3";
  const col = Math.floor(v * 2);
  // Skyline: buildings of random heights across the bottom pane.
  const height = 3 + Math.floor(hash(col >> 1, 7) * 6);
  if (z < 1 + height) {
    const lit = (col + Math.floor(z)) % 2 === 0 && hash(col, Math.floor(z)) < 0.35;
    const flicker = hash(col, Math.floor(z) + Math.floor(step / 30)) < 0.9;
    return lit && flicker ? "gold3" : "ink1";
  }
  // Moon.
  const dx = (v - 7.2) * 2;
  const dz = z - 15.5;
  if (dx * dx + dz * dz < 6.5) return dx * dx + dz * dz < 2 ? "gold4" : "paper2";
  // Stars.
  if (z > 11 && hash(col, Math.floor(z) * 3) < 0.05) return (step + col) % 12 === 0 ? "blue3" : "paper2";
  if (z < 7) return "violet1";
  if (z < 13) return "blue1";
  return "blue0";
}

function drawFloor(bmp: Bitmap): void {
  box(bmp, { u: 0, v: 0, z: -6, w: SIZE, d: SIZE, h: 6 }, {
    ...material("wood1", "ink2", "ink1"),
    topFill: (u, v) => floorPlank(u, v),
    leftFill: (_a, z) => (z >= 4 ? "wood0" : undefined),
    rightFill: (_b, z) => (z >= 4 ? "wood0" : undefined),
  });
}

/** Floorboards running along u, with staggered ends. */
function floorPlank(u: number, v: number): Ink {
  const band = Math.floor(v / 4);
  if (v - band * 4 < 0.5) return "wood0";
  const shifted = u + band * 13;
  if (shifted % 20 < 0.5) return "wood0";
  const plank = Math.floor(shifted / 20);
  const tone = hash(band, plank);
  if (hash(Math.floor(u * 2), Math.floor(v * 2)) < 0.04) return "wood0";
  return tone < 0.35 ? "wood2" : "wood1";
}

function drawRug(bmp: Bitmap): void {
  box(bmp, { u: 13, v: 17, z: 0, w: 19, d: 15, h: 1 }, {
    ...material("blue1", "blue0", "blue0"),
    topFill: (a, b) => {
      const edge = Math.min(a, b, 19 - a, 15 - b);
      if (edge < 1) return "blue0";
      if (edge < 1.5) return "blue3";
      const diamond = (Math.abs(a - 9.5) + Math.abs(b - 7.5)) % 4;
      if (diamond < 0.5) return "blue2";
      if (Math.abs(a - 9.5) + Math.abs(b - 7.5) < 1.5) return "gold3";
      return "blue1";
    },
  });
}

/** A low dresser in the back corner, with energy drinks or the espresso machine. */
function drawDresser(bmp: Bitmap, coffee: boolean, step: number): void {
  box(bmp, { u: 1, v: 0, z: 0, w: 9, d: 6, h: 10 }, {
    ...WOOD,
    leftFill: (a, z) => {
      if (Math.floor(z) === 3 || Math.floor(z) === 6) return "wood0";
      if (a >= 4 && a < 5 && (Math.floor(z) === 1 || Math.floor(z) === 4 || Math.floor(z) === 8)) return "gold3";
      return undefined;
    },
  });
  if (coffee) {
    // Espresso machine: red body, chrome group head, a cup under the spout.
    box(bmp, { u: 3, v: 1, z: 10, w: 5, d: 4, h: 8 }, {
      ...material("red2", "red2", "red1", { rim: "red3" }),
      topFill: (a, b) => (a > 0.5 && a < 2.5 && b > 0.5 && b < 3 ? "ink6" : undefined),
      leftFill: (a, z) => {
        if (z >= 6 && z < 7 && a >= 3.5 && a < 4.5) return "paper2";
        if (a >= 1 && a < 4 && z >= 1 && z < 5) {
          if (z >= 4) return "ink6";
          if (a >= 2 && a < 3 && z >= 1 && z < 3) return z < 2 ? "paper1" : "paper2";
          return "ink1";
        }
        return undefined;
      },
    });
    const top = P.at(4.5, 3, 18);
    blit(bmp, STEAM[Math.floor(step / 2) % 2]!, top.x - 2, top.y - 6);
  } else {
    // Two cans of energy drink.
    for (const [u, v] of [
      [4, 2],
      [6, 3],
    ] as const) {
      box(bmp, { u, v, z: 10, w: 1, d: 1, h: 4 }, material("ink6", "green2", "green1", { leftFill: (_a, z) => (z >= 2 && z < 3 ? "paper2" : undefined) }));
    }
  }
}

/** The standing desk against the left wall, raised, with a stool in front of it. */
function drawStandingDesk(bmp: Bitmap): void {
  for (const v of [9, 17]) {
    box(bmp, { u: 1, v, z: 0, w: 6, d: 1, h: 1 }, METAL);
    box(bmp, { u: 3, v, z: 1, w: 1, d: 1, h: 15 }, METAL);
  }
  box(bmp, { u: 0, v: 8, z: 16, w: 8, d: 11, h: 1 }, {
    ...LIGHT_WOOD,
    rim: "paper1",
  });
  // Control pad with up/down buttons on the front edge.
  box(bmp, { u: 8, v: 16, z: 15, w: 1, d: 2, h: 1 }, material("ink2", "ink1", "ink2", { rightFill: (b) => (b < 1 ? "green3" : "red2") }));
  // A stack of books on top.
  box(bmp, { u: 2, v: 10, z: 17, w: 3, d: 4, h: 1 }, material("red2", "red1", "red0"));
  box(bmp, { u: 2, v: 10, z: 18, w: 3, d: 4, h: 1 }, material("blue2", "blue1", "blue0"));
  box(bmp, { u: 2, v: 11, z: 19, w: 3, d: 3, h: 1 }, material("green2", "green1", "green0"));
  // The stool he sits on anyway.
  box(bmp, { u: 11, v: 13, z: 0, w: 1, d: 1, h: 8 }, METAL);
  box(bmp, { u: 9, v: 11, z: 8, w: 5, d: 5, h: 1 }, material("red2", "red1", "red0", { rim: "red3" }));
}

function drawNightstand(bmp: Bitmap): void {
  box(bmp, { u: 0, v: 20, z: 0, w: 6, d: 5, h: 8 }, {
    ...WOOD,
    rightFill: (b, z) => {
      if (Math.floor(z) === 4) return "wood0";
      if (b >= 2 && b < 3 && Math.floor(z) === 6) return "gold3";
      return undefined;
    },
  });
  const at = P.at(3, 22.5, 8);
  blit(bmp, LAMP, at.x - 4, at.y - 9);
}

function drawBed(bmp: Bitmap): void {
  box(bmp, { u: 0, v: 27, z: 0, w: 20, d: 12, h: 5 }, WOOD);
  box(bmp, { u: 0, v: 26, z: 0, w: 2, d: 14, h: 15 }, {
    ...WOOD,
    rightFill: (b, z) => (z > 13 ? "wood3" : Math.floor(b * 2) % 6 === 0 ? "wood0" : undefined),
  });
  box(bmp, { u: 2, v: 28, z: 5, w: 17, d: 10, h: 3 }, PAPER);
  box(bmp, { u: 3, v: 29, z: 8, w: 4, d: 8, h: 2 }, { ...material("paper2", "paper1", "paper0"), outline: "ink4" });
  // Blanket: a red plaid with the white sheet folded over its top edge.
  box(bmp, { u: 8, v: 27, z: 4, w: 12, d: 12, h: 5 }, {
    ...material("red2", "red1", "red0"),
    topFill: (a, b) => {
      if (a < 1.5) return a < 1 ? "paper2" : "paper0";
      const ca = Math.floor(a * 2) % 6 === 0;
      const cb = Math.floor(b * 2) % 6 === 0;
      if (ca && cb) return "red0";
      if (ca || cb) return "red1";
      return Math.floor(b * 2) % 6 === 3 && Math.floor(a * 2) % 2 === 0 ? "red3" : "red2";
    },
    leftFill: (a) => (a < 1.5 ? "paper1" : Math.floor(a * 2) % 6 === 0 ? "red0" : undefined),
    rightFill: (b) => (Math.floor(b * 2) % 6 === 0 ? "red0" : undefined),
  });
}

function drawDesk(bmp: Bitmap, data: RoomSceneData, owned: Set<string>, step: number): void {
  // Legs and a drawer pedestal under the right end.
  box(bmp, { u: 12, v: 7, z: 0, w: 1, d: 1, h: 9 }, METAL);
  box(bmp, { u: 26, v: 1, z: 0, w: 4, d: 7, h: 9 }, {
    ...WOOD,
    leftFill: (a, z) => {
      if (Math.floor(z) === 3 || Math.floor(z) === 6) return "wood0";
      if (a >= 1.5 && a < 2.5 && (Math.floor(z) === 1 || Math.floor(z) === 4 || Math.floor(z) === 7)) return "ink6";
      return undefined;
    },
  });
  box(bmp, { u: 11, v: 0, z: 9, w: 20, d: 9, h: 2 }, { ...LIGHT_WOOD, rim: "gold4" });

  if (owned.has("laptop")) drawLaptop(bmp, step);
  drawMonitor(bmp, { u: 17, v: 1, w: 8 }, (c, r) => mainScreen(c, r, data, step));
  if (owned.has("monitor")) drawMonitor(bmp, { u: 25, v: 1, w: 6 }, (c, r) => dashboardScreen(c, r, step));
  // Keyboard: plain beige, or RGB once bought.
  const rgb = owned.has("keyboard");
  const RAINBOW: PaletteKey[] = ["red2", "gold2", "gold3", "green2", "blue3", "violet2", "pink2"];
  box(bmp, { u: 18, v: 4, z: 11, w: 6, d: 2, h: 1 }, {
    ...(rgb ? material("ink2", "ink1", "ink1") : material("paper0", "ink6", "ink5")),
    topFill: (a, b) => {
      const col = Math.floor(a * 2);
      const row = Math.floor(b * 2);
      const key = col % 2 === 1 && row % 2 === 1;
      if (!key) return undefined;
      return rgb ? RAINBOW[(col + row + step) % RAINBOW.length] : "paper2";
    },
    leftFill: rgb ? (a) => RAINBOW[(Math.floor(a * 2) + step) % RAINBOW.length] : undefined,
  });
  // Mouse, and a mug of coffee going cold.
  box(bmp, { u: 25, v: 5, z: 11, w: 1, d: 2, h: 1 }, rgb ? material("ink3", "violet2", "ink2") : material("paper1", "paper0", "ink6"));
  const mug = P.at(14, 7, 11);
  blit(bmp, MUG, mug.x - 3, mug.y - 5);
}

/** A monitor on a stand; `screen` paints its face pixel by pixel. */
function drawMonitor(
  bmp: Bitmap,
  at: { u: number; v: number; w: number },
  screen: (col: number, row: number, cols: number) => Ink,
): void {
  const mid = at.u + at.w / 2;
  box(bmp, { u: mid - 2, v: at.v, z: 11, w: 4, d: 2, h: 1 }, DARK);
  box(bmp, { u: mid - 0.5, v: at.v, z: 12, w: 1, d: 1, h: 2 }, DARK);
  const cols = at.w * 2;
  box(bmp, { u: at.u, v: at.v, z: 13, w: at.w, d: 1, h: 8 }, {
    ...DARK,
    leftFill: (a, z) => {
      const col = Math.floor(a * 2);
      const row = Math.floor(8 - z);
      if (col < 1 || col >= cols - 1 || row < 1 || row >= 7) return "ink1";
      return screen(col - 1, row - 1, cols - 2);
    },
  });
}

/**
 * The main monitor: a chat with Claude filling up as the gig progresses and a
 * progress bar under it; a sleepy screensaver when idle. `col`, `row` are
 * inside the bezel (rows 0-5).
 */
function mainScreen(col: number, row: number, data: RoomSceneData, step: number): Ink {
  if (!data.working) {
    const x = Math.abs(((Math.floor(step / 2) + 6) % 20) - 10) + 2;
    const y = Math.abs((Math.floor(step / 3) % 8) - 4) + 1;
    if (col === x && row === y) return "violet2";
    return "blue0";
  }
  const p = data.progress;
  if (row === 5) return col < Math.round(p * 14) ? "green3" : "ink2";
  if (row === 0) return col < 2 ? "gold3" : "blue1";
  // Rows 1-4: a prompt line, then the answer appearing.
  const written = p * 4 * 12;
  const line = row - 1;
  const length = Math.max(0, Math.min(line === 0 ? 8 : 12, written - line * 12));
  if (col >= 1 && col < 1 + length && (col + row) % 5 !== 0) return line === 0 ? "blue3" : "paper1";
  if (col === 1 + Math.floor(length) && line === Math.min(3, Math.floor(p * 4)) && step % 2 === 0) return "paper2";
  return "blue0";
}

/** The second monitor: dashboards with bars going up and a pie. */
function dashboardScreen(col: number, row: number, step: number): Ink {
  if (col < 6) {
    const bar = Math.floor(col / 2);
    if (col % 2 === 1) return "ink0";
    const height = 2 + ((bar * 2 + Math.floor(step / 3)) % 4);
    return 5 - row < height ? (bar === 2 ? "gold3" : "green3") : "ink0";
  }
  if (row === 0) return "red2";
  const dx = col - 8;
  const dy = row - 3;
  if (dx * dx + dy * dy <= 3) return dx >= 0 && dy <= 0 ? "pink2" : "blue2";
  return "ink0";
}

function drawLaptop(bmp: Bitmap, step: number): void {
  box(bmp, { u: 12, v: 3, z: 11, w: 4, d: 3, h: 1 }, {
    ...material("paper0", "ink6", "ink5"),
    topFill: (_a, b) => (b > 1 && Math.floor(b * 2) % 2 === 0 ? "ink6" : undefined),
  });
  box(bmp, { u: 12, v: 2, z: 12, w: 4, d: 1, h: 5 }, {
    ...material("paper0", "ink6", "ink5"),
    leftFill: (a, z) => {
      const col = Math.floor(a * 2);
      const row = Math.floor(5 - z);
      if (col < 1 || col >= 7 || row < 1 || row >= 4) return "ink2";
      const line = (row + Math.floor(step / 4)) % 3;
      return line === 0 ? "violet2" : col < 5 - line ? "paper0" : "ink1";
    },
  });
}

function drawChairAndCharacter(bmp: Bitmap, data: RoomSceneData, gaming: boolean, step: number): void {
  const seat = gaming ? material("red1", "ink1", "ink0", { rim: "red2" }) : material("ink5", "ink4", "ink3", { rim: "ink6" });
  // Base: a cross on little wheels, and the gas lift.
  box(bmp, { u: 17, v: 12, z: 0, w: 7, d: 1, h: 1 }, DARK);
  box(bmp, { u: 20, v: 9, z: 0, w: 1, d: 7, h: 1 }, DARK);
  box(bmp, { u: 20, v: 12, z: 1, w: 1, d: 1, h: 4 }, METAL);
  box(bmp, { u: 18, v: 10, z: 5, w: 6, d: 5, h: 2 }, seat);

  const sprite = data.working ? CHARACTER_WORK[step % 2]! : CHARACTER_IDLE[Math.floor(step / 6) % 2]!;
  const at = P.at(21, 12.5, 7);
  blit(bmp, sprite, at.x - 8, at.y - 18);

  if (gaming) {
    // Armrests, then a tall racing backrest with a headrest pillow.
    box(bmp, { u: 17, v: 11, z: 7, w: 1, d: 3, h: 4 }, material("ink2", "ink1", "ink1"));
    box(bmp, { u: 24, v: 11, z: 7, w: 1, d: 3, h: 4 }, material("ink2", "ink1", "ink1"));
    box(bmp, { u: 18, v: 14, z: 6, w: 6, d: 1, h: 16 }, {
      ...material("ink2", "red1", "ink1", { rim: "red2" }),
      leftFill: (a, z) => {
        if (a < 1 || a >= 5) return "ink1";
        if (z >= 11 && z < 13) return "red3";
        if (a >= 2.5 && a < 3.5 && z < 9) return "ink1";
        return "red2";
      },
    });
  } else {
    box(bmp, { u: 20, v: 14, z: 6, w: 1, d: 1, h: 4 }, METAL);
    box(bmp, { u: 18, v: 14, z: 9, w: 6, d: 1, h: 7 }, {
      ...material("ink5", "ink4", "ink3", { rim: "ink6" }),
      leftFill: (a) => (Math.floor(a * 2) % 3 === 0 ? "ink3" : undefined),
    });
  }
}

function drawRig(bmp: Bitmap, step: number): void {
  box(bmp, { u: 32, v: 1, z: 0, w: 6, d: 6, h: 21 }, {
    ...DARK,
    // Glass side panel: coolant loop with liquid moving through it, RGB fans.
    leftFill: (a, z) => {
      const col = Math.floor(a * 2);
      const row = Math.floor(21 - z);
      if (col < 1 || col >= 11 || row < 1 || row >= 20) return "ink2";
      const fan = (cx: number, cy: number) => {
        const dx = col - cx;
        const dy = row - cy;
        return dx * dx + dy * dy;
      };
      const ring: PaletteKey[] = ["pink2", "violet2", "blue2", "green2"];
      for (const cy of [4, 9]) {
        const d = fan(8, cy);
        if (d <= 5) return d <= 1 ? "ink3" : d >= 4 ? ring[(step + cy) % 4]! : (col + row + step) % 2 === 0 ? "ink4" : "ink2";
      }
      // Tubes.
      const flow = (row + col + step) % 4 === 0;
      if ((col === 3 && row >= 3 && row <= 16) || (row === 3 && col >= 3 && col <= 6) || (row === 16 && col >= 3 && col <= 8)) {
        return flow ? "blue4" : "blue3";
      }
      // Pump block and graphics card.
      if (row >= 12 && row < 14 && col >= 4 && col < 10) return "ink5";
      if (row >= 6 && row < 8 && col >= 4 && col < 7) return "blue2";
      return "ink0";
    },
    rightFill: (b, z) => {
      if (z >= 18 && z < 19 && b >= 4 && b < 5) return "green3";
      if (Math.floor(z) % 3 === 0 && z > 2 && z < 16 && b > 1 && b < 5) return "ink1";
      return undefined;
    },
  });
  // Heat rising off the top.
  for (let i = 0; i < 3; i++) {
    const base = P.at(34 + i, 3 + i, 21);
    const rise = (step + i * 3) % 8;
    const x = base.x + ((rise >> 1) % 2 === 0 ? 0 : 1);
    bmp.set(x, base.y - 2 - rise, rise < 4 ? "red3" : "gold3");
    bmp.set(x + 1, base.y - 3 - rise, rise < 6 ? "red2" : undefined);
  }
}

/** The second-hand GPU, standing on a milk crate with a crypto sticker. */
function drawGpu(bmp: Bitmap, step: number): void {
  box(bmp, { u: 32, v: 10, z: 0, w: 8, d: 5, h: 6 }, {
    ...material("green2", "green1", "green0", { rim: "green3" }),
    leftFill: (a, z) => (z >= 1 && z < 5 && Math.floor(a * 2) % 3 === 1 ? "green0" : undefined),
    rightFill: (b, z) => (z >= 1 && z < 5 && Math.floor(b * 2) % 3 === 1 ? "green0" : undefined),
  });
  box(bmp, { u: 32, v: 12, z: 6, w: 8, d: 1, h: 8 }, {
    ...material("ink3", "ink2", "ink1", { rim: "ink5" }),
    leftFill: (a, z) => {
      const x = Math.floor(a * 2);
      const y = Math.floor(8 - z);
      if (y === 7) return x % 2 === 0 ? "gold3" : "ink1";
      for (const cx of [4, 11]) {
        const dx = x - cx;
        const dy = y - 3;
        const d = dx * dx + dy * dy;
        if (d <= 9) {
          if (d <= 1) return "ink5";
          if (d >= 8) return "ink1";
          const angle = Math.atan2(dy, dx) + step * 0.9;
          return Math.floor((angle / Math.PI) * 3 + 12) % 2 === 0 ? "ink5" : "ink3";
        }
      }
      return undefined;
    },
  });
  const coin = P.at(36, 15, 4);
  blit(bmp, COIN, coin.x - 2, coin.y - 3);
}

function drawAgents(bmp: Bitmap, counts: readonly number[], step: number): void {
  agentsToDraw(counts).forEach((gig, i) => {
    const spot = AGENT_SPOTS[i]!;
    const [bright, dark] = AGENT_COLORS[gig % AGENT_COLORS.length]!;
    const frame = AGENT[Math.floor((step + i * 3) / 3) % 2]!;
    const bob = (step + i) % 6 < 3 ? 0 : 1;
    const at = P.at(spot.u, spot.v, 1);
    blit(bmp, frame, at.x - 5, at.y - 14 - bob, { e: bright, E: dark });
  });
}

/** Rent an office: moving boxes, packed. */
function drawMovingBoxes(bmp: Bitmap): void {
  const CARD = material("wood3", "wood2", "wood1", { topFill: (_a, b) => (b >= 2 && b < 3 ? "gold4" : undefined) });
  box(bmp, { u: 27, v: 31, z: 0, w: 6, d: 5, h: 6 }, CARD);
  box(bmp, { u: 28, v: 32, z: 6, w: 4, d: 4, h: 4 }, { ...CARD, topFill: (_a, b) => (b >= 1.5 && b < 2.5 ? "gold4" : undefined) });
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
    const key = `${step}|${data.working}|${Math.floor(data.progress * 48)}|${data.owned.join(",")}|${data.agents.join(",")}`;
    if (key === drawn) return;
    drawn = key;
    drawRoom(bitmap, data, step);
    bitmap.toRgba(pixels);
    source.update();
  };
}
