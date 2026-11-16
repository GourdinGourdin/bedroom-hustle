import { Container, Graphics, Matrix, Rectangle, RenderTexture, Sprite } from "pixi.js";
import type { Renderer } from "pixi.js";
import { createIso, makeSprite, paletteColor, spriteHeight, spriteTexture, spriteWidth } from "../../art";
import type { Iso, PaletteKey, PixelSprite, SceneContext, SceneUpdate } from "../../art";
import { balance } from "./balance";
import { icons } from "./icons";
import {
  BEANBAG,
  BELL,
  ESPRESSO,
  FOUNDER_LOOK,
  LOGO,
  NEON,
  PLANT,
  ROUTER,
  TALL_PLANT,
  TEXT_HEIGHT,
  TICKER,
  TV,
  WHITEBOARD,
  WINDOW,
  founder,
  lookFor,
  seatedBack,
  seatedFront,
  shearSprite,
  standing,
  textPixels,
  textWidth,
} from "./sprites";
import type { Look } from "./sprites";

/**
 * The scene's size in art pixels: twice the first version's grain, so one art
 * pixel is about one and a half screen pixels beside the panel at 1280 wide.
 */
export const OFFICE_WIDTH = 544;
export const OFFICE_HEIGHT = 448;

/** The floor, in tiles: x runs down-right along the windows, y down-left along the whiteboard. */
const FLOOR_X = 19;
const FLOOR_Y = 18;
/** How high the walls stand, in art pixels. */
const WALL = 100;
/** The most desks drawn for one team; the team's label still shows the full count. */
export const DESKS_PER_TEAM = 6;

/** Heights in art pixels: the desk top, and the monitor's screen. */
const DESK_Z = 14;
const SCREEN_Z = 17;
const SCREEN_H = 14;

export interface OfficeTeam {
  /** Employees hired for this contract. */
  count: number;
  /** How far along the team's current contract is, from 0 to 1. */
  progress: number;
}

export interface OfficeSceneData {
  /** One team per contract, in the balance's order. */
  teams: OfficeTeam[];
  /** True while the founder works a contract by hand. */
  working: boolean;
  /** How far along the founder's contract is, from 0 to 1. */
  progress: number;
  /** Ids of the infrastructure owned. */
  equipment: string[];
  /** Ids of the funding rounds closed. */
  lifestyle: string[];
  reducedMotion: boolean;
}

/**
 * Each team's zone: two rows of three desks, everyone facing the windows, on
 * a rug in the team's colour. (x, y) is the far-left corner of the first desk.
 * Zones sit on a grid with wide aisles between them.
 */
const ZONES: { x: number; y: number; carpet: PaletteKey; edge: PaletteKey }[] = [
  { x: 1.0, y: 3.4, carpet: "blue3", edge: "blue2" },
  { x: 6.3, y: 3.4, carpet: "green3", edge: "green2" },
  { x: 11.6, y: 3.4, carpet: "pink3", edge: "pink2" },
  { x: 6.3, y: 12.2, carpet: "gold3", edge: "gold2" },
  { x: 11.6, y: 12.2, carpet: "red3", edge: "red2" },
];
const DESK_W = 1.2;
const DESK_D = 1.0;
const DESK_STEP = 1.45;
/** How far behind the first row the second row of desks starts. */
const ROW_STEP = 2.8;
/** Where a seated person sits, in front of their desk. */
const SEAT_Y = 1.35;
const ZONE_W = DESK_STEP * 2 + DESK_W;
const ZONE_D = ROW_STEP + SEAT_Y + 0.4;

/** Something that moves: called every frame with the scene time and the latest data. */
type Anim = (seconds: number, data: OfficeSceneData) => void;

const color = paletteColor;

/**
 * The Office stage: an isometric startup office. It starts with the founder
 * at his desk under the windows, among moving boxes; every employee hired gets
 * a desk in their team's zone, whose floor label shows the contract and the
 * head count; infrastructure stands along the back wall and funding rounds
 * fill the walls and the corners.
 */
export function setupOffice({ app, root }: SceneContext): SceneUpdate<OfficeSceneData> {
  const iso = createIso(28, { x: 262, y: 142 });

  const room = new Graphics();
  drawRoom(room, iso);
  root.addChild(room);

  const walls = new Container();
  const floor = new Graphics();
  const objects = new Container();
  objects.sortableChildren = true;
  const overlay = new Container();
  root.addChild(walls, floor, objects, overlay);

  let built = "";
  let anims: Anim[] = [];

  return (data, frame) => {
    const key = layoutKey(data);
    if (key !== built) {
      built = key;
      for (const layer of [walls, objects, overlay]) {
        for (const child of layer.removeChildren()) child.destroy({ children: true });
      }
      floor.clear();
      anims = build(iso, data, { walls, floor, objects, overlay }, app.renderer);
    }
    const seconds = data.reducedMotion ? 0 : frame.seconds;
    for (const anim of anims) anim(seconds, data);
  };
}

function layoutKey(data: OfficeSceneData): string {
  const shown = data.teams.map((team) => team.count).join(",");
  return `${shown}|${data.equipment.join(",")}|${data.lifestyle.join(",")}`;
}

/** The floor and the two back walls, with the windows' light on the floor. */
function drawRoom(g: Graphics, iso: Iso) {
  // Floor: pale polished concrete in two-by-two slabs.
  for (let x = 0; x < FLOOR_X; x++) {
    for (let y = 0; y < FLOOR_Y; y++) {
      const slab = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0;
      iso.tile(g, x, y, slab ? "paper1" : "paper2");
    }
  }
  const seam = { color: color("paper0"), width: 1 };
  for (let x = 2; x < FLOOR_X; x += 2) line(g, iso.toScreen(x, 0), iso.toScreen(x, FLOOR_Y), seam);
  for (let y = 2; y < FLOOR_Y; y += 2) line(g, iso.toScreen(0, y), iso.toScreen(FLOOR_X, y), seam);

  // Floor edge: a slab thickness so the room sits on something.
  const left = iso.toScreen(0, FLOOR_Y);
  const front = iso.toScreen(FLOOR_X, FLOOR_Y);
  const right = iso.toScreen(FLOOR_X, 0);
  g.poly([left.x, left.y, front.x, front.y, front.x, front.y + 6, left.x, left.y + 6]).fill(color("ink5"));
  g.poly([front.x, front.y, right.x, right.y, right.x, right.y + 6, front.x, front.y + 6]).fill(color("ink4"));

  // Walls: the left one (along y) and the right one (along x, with the windows).
  const corner = iso.toScreen(0, 0);
  g.poly([corner.x, corner.y, left.x, left.y, left.x, left.y - WALL, corner.x, corner.y - WALL]).fill(color("paper1"));
  g.poly([corner.x, corner.y, right.x, right.y, right.x, right.y - WALL, corner.x, corner.y - WALL]).fill(color("paper2"));
  // A dado line a third of the way up, then the skirting boards.
  g.poly([corner.x, corner.y - 30, left.x, left.y - 30, left.x, left.y - 31, corner.x, corner.y - 31]).fill(color("paper0"));
  g.poly([corner.x, corner.y - 30, right.x, right.y - 30, right.x, right.y - 31, corner.x, corner.y - 31]).fill(color("paper1"));
  g.poly([corner.x, corner.y, left.x, left.y, left.x, left.y - 5, corner.x, corner.y - 5]).fill(color("ink5"));
  g.poly([corner.x, corner.y, right.x, right.y, right.x, right.y - 5, corner.x, corner.y - 5]).fill(color("ink6"));
  // The wall tops: a dark cap shows their thickness.
  g.poly([left.x - 5, left.y - WALL - 2, corner.x, corner.y - WALL - 4, corner.x, corner.y - WALL, left.x, left.y - WALL]).fill(color("ink3"));
  g.poly([corner.x, corner.y - WALL - 4, right.x + 5, right.y - WALL - 2, right.x, right.y - WALL, corner.x, corner.y - WALL]).fill(color("ink3"));
  g.poly([left.x - 5, left.y - WALL - 2, left.x, left.y - WALL, left.x, left.y + 6, left.x - 5, left.y + 4]).fill(color("ink3"));
  g.poly([right.x + 5, right.y - WALL - 2, right.x, right.y - WALL, right.x, right.y + 6, right.x + 5, right.y + 4]).fill(color("ink2"));
  // The corner where the walls meet.
  g.rect(corner.x, corner.y - WALL, 1, WALL).fill(color("paper0"));

  // Sunlight from the windows falling on the floor.
  for (const wx of WINDOWS) {
    const a = iso.toScreen(wx + 0.3, 0.1);
    const b = iso.toScreen(wx + 3.2, 0.1);
    const c = iso.toScreen(wx + 4.8, 2.6);
    const d = iso.toScreen(wx + 1.9, 2.6);
    g.poly([a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y]).fill({ color: color("paper2"), alpha: 0.5 });
  }
}

/** Where the windows start along the right-hand wall, in tiles. */
const WINDOWS = [0.6, 4.3, 8.0, 11.7];

function line(g: Graphics, a: { x: number; y: number }, b: { x: number; y: number }, stroke: { color: number; width: number; alpha?: number }) {
  g.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke(stroke);
}

interface Layers {
  walls: Container;
  floor: Graphics;
  objects: Container;
  overlay: Container;
}

/** Builds everything that depends on what the player owns; returns what moves. */
function build(iso: Iso, data: OfficeSceneData, layers: Layers, renderer: Renderer): Anim[] {
  const anims: Anim[] = [];
  const owns = (id: string) => data.equipment.includes(id) || data.lifestyle.includes(id);
  const total = data.teams.reduce((sum, team) => sum + team.count, 0);

  const add = (object: Container, depth: number) => {
    object.zIndex = depth;
    layers.objects.addChild(object);
  };

  // ---- Walls ----
  for (const wx of WINDOWS) wallSprite(layers.walls, iso, WINDOW, "right", wx, 90);
  wallSprite(layers.walls, iso, WHITEBOARD, "left", 0.6, 74);
  if (owns("seed")) wallSprite(layers.walls, iso, LOGO, "left", 6.4, 80);
  if (owns("series-b")) {
    const neon = wallSprite(layers.walls, iso, NEON, "right", 15.3, 86);
    anims.push((t) => {
      // A neon tube's flicker: mostly on, now and then a stutter.
      const phase = t % 7;
      neon.alpha = phase > 6.2 && phase < 6.35 ? 0.55 : phase > 6.5 && phase < 6.55 ? 0.7 : 1;
    });
  }
  if (owns("ipo")) {
    const ticker = wallSprite(layers.walls, iso, TICKER, "left", 10.0, 92);
    anims.push((t) => (ticker.alpha = Math.floor(t * 2) % 2 === 0 ? 1 : 0.85));
  }
  if (owns("wifi")) {
    wallSprite(layers.walls, iso, ROUTER, "left", 4.7, 90);
    const leds = new Graphics();
    layers.walls.addChild(leds);
    anims.push((t) => {
      leds.clear();
      for (let i = 0; i < 4; i++) {
        const on = Math.floor(t * 6 + i * 3) % 4 !== 0;
        const at = iso.toScreen(0, 4.7 + 0.25 + i * 0.25, 83);
        leds.rect(at.x - 2, at.y, 2, 1).fill(color(on ? "green3" : "green1"));
      }
      // Wi-Fi waves, pulsing outwards.
      const wave = Math.floor(t * 2) % 3;
      const top = iso.toScreen(0, 5.5, 94);
      for (let r = 0; r <= wave; r++) {
        leds.rect(top.x - 4 - r * 3, top.y - r * 3, 7 + r * 6, 1).fill({ color: color("blue2"), alpha: 0.9 - r * 0.25 });
      }
    });
  }

  // ---- Team rugs ----
  data.teams.forEach((team, i) => {
    const zone = ZONES[i];
    if (!zone || team.count === 0) return;
    rug(layers.floor, iso, zone.x - 0.35, zone.y - 0.35, ZONE_W + 0.7, ZONE_D + 0.45, zone.carpet, zone.edge);
  });
  if (owns("series-a")) rug(layers.floor, iso, 16.2, 3.0, 2.6, 7.6, "green3", "green2");

  // ---- The founder's desk, under the first window ----
  {
    const desk = new Container();
    const g = new Graphics();
    desk.addChild(g);
    drawDesk(g, iso, 1.2, 0.45, 2.5, DESK_D);
    monitor(g, iso, 1.45, 0.6, 0.9);
    monitor(g, iso, 2.5, 0.6, 0.9);
    keyboard(g, iso, 2.0, 1.05);
    mug(g, iso, 3.4, 1.15, "red2");
    const screens = new Graphics();
    desk.addChild(screens);
    const person = place(desk, iso, founder(FOUNDER_LOOK, 2), 2.45, 0.45 + SEAT_Y + 0.05);
    const bar = new Graphics();
    layers.overlay.addChild(bar);
    anims.push((t, d) => {
      const typing = d.working;
      person.texture = spriteTexture(founder(FOUNDER_LOOK, typing ? Math.floor(t * 8) % 2 : 2));
      // Code scrolling up the screens while he works.
      screens.clear();
      for (const mx of [1.45, 2.5]) screenLines(screens, iso, mx, 0.6, typing ? Math.floor(t * 6) : 0);
      bar.clear();
      if (typing) {
        // Beside his head, on the bare wall, clear of his monitors.
        const at = founderBar(iso);
        bar.rect(at.x, at.y, at.width, at.height).fill(color("ink0"));
        bar.rect(at.x + 1, at.y + 1, at.width - 2, 3).fill(color("ink3"));
        bar.rect(at.x + 1, at.y + 1, Math.round((at.width - 2) * Math.min(1, d.progress)), 3).fill(color("green3"));
      }
    });
    add(desk, iso.depth(2.45, 0.45 + SEAT_Y));
  }

  // ---- Moving boxes, until the first few people arrive ----
  if (total < 3 && !owns("seed")) {
    for (const [bx, by, h] of [
      [2.0, 13.4, 16],
      [3.0, 13.6, 12],
      [2.3, 14.5, 14],
      [2.3, 13.4, 10],
    ] as const) {
      const box = new Container();
      const g = new Graphics();
      box.addChild(g);
      const z = bx === 2.3 && by === 13.4 ? 16 : 0;
      cardboardBox(g, iso, bx, by, h, z);
      add(box, iso.depth(bx + 0.4, by + 0.4, z));
    }
  }

  // ---- Teams ----
  const labels: (() => Container)[] = [];
  let seatNumber = 0;
  data.teams.forEach((team, i) => {
    const zone = ZONES[i];
    if (!zone || team.count === 0) {
      seatNumber += DESKS_PER_TEAM;
      return;
    }
    const shown = Math.min(team.count, DESKS_PER_TEAM);
    for (let seat = 0; seat < shown; seat++) {
      const col = seat % 3;
      const row = Math.floor(seat / 3);
      const dx = zone.x + col * DESK_STEP;
      const dy = zone.y + row * ROW_STEP;
      const look = lookFor(seatNumber + seat + i);
      const phase = (seat * 0.37 + i * 0.21) % 1;
      const spot = new Container();
      const g = new Graphics();
      spot.addChild(g);
      drawDesk(g, iso, dx, dy, DESK_W, DESK_D);
      const mx = dx + (DESK_W - 0.9) / 2;
      monitor(g, iso, mx, dy + 0.15, 0.9);
      keyboard(g, iso, dx + 0.35, dy + 0.62);
      if ((seat + i) % 3 === 0) mug(g, iso, dx + 1.0, dy + 0.75, (["red2", "paper2", "blue2"] as const)[(seat + i) % 3]!);
      if ((seat + i) % 4 === 1) papers(g, iso, dx + 0.1, dy + 0.55);
      const glow = new Graphics();
      spot.addChild(glow);
      const sprite = place(spot, iso, seatedBack(look, 0), dx + DESK_W / 2, dy + SEAT_Y);
      anims.push(typingAnim(sprite, (f) => seatedBack(look, f), phase));
      // The screen scrolls in the team's working rhythm.
      anims.push((t) => {
        glow.clear();
        screenLines(glow, iso, mx, dy + 0.15, Math.floor(t * 3 + seat));
      });
      add(spot, iso.depth(dx + DESK_W / 2, dy + SEAT_Y));
    }
    labels.push(() => teamLabel(iso, anims, i, team.count, zone));
    seatNumber += DESKS_PER_TEAM;
  });

  // ---- Infrastructure, along the window wall ----
  if (owns("coffee-bar")) {
    const bar = new Container();
    const g = new Graphics();
    bar.addChild(g);
    // A shelf of mugs on the wall, then the counter.
    iso.box(g, { x: 4.9, y: 0, z: 36 }, { w: 3.4, d: 0.4, h: 3 }, { top: "wood3", left: "wood2", right: "wood1", outline: "ink0" });
    for (let k = 0; k < 7; k++) mug(g, iso, 5.15 + k * 0.45, 0.15, (["paper2", "red2", "gold3"] as const)[k % 3]!, 39);
    iso.box(g, { x: 4.8, y: 0.1, z: 0 }, { w: 3.8, d: 1.0, h: 20 }, { top: "paper2", left: "wood2", right: "wood1", outline: "ink0" });
    // Cupboard doors on the counter's front.
    for (let k = 0; k < 4; k++) {
      const a = iso.toScreen(4.95 + k * 0.92, 1.1, 17);
      slantDown(g, a.x, a.y, 10, 12, "wood1");
      slantDown(g, a.x + 1, a.y + 1, 8, 10, "wood2");
      g.rect(a.x + 7, a.y + 8, 1, 2).fill(color("gold3"));
    }
    place(bar, iso, ESPRESSO, 5.6, 0.6, 20);
    mug(g, iso, 7.4, 0.7, "paper2", 20);
    mug(g, iso, 7.8, 0.55, "gold4", 20);
    // Oat milk.
    const jar = iso.toScreen(8.2, 0.5, 20);
    g.rect(jar.x - 2, jar.y - 8, 5, 8).fill(color("ink0"));
    g.rect(jar.x - 1, jar.y - 7, 3, 7).fill(color("paper2"));
    g.rect(jar.x - 1, jar.y - 4, 3, 2).fill(color("gold3"));
    const steam = new Graphics();
    bar.addChild(steam);
    const spout = iso.toScreen(5.6, 0.6, 36);
    anims.push((t) => {
      steam.clear();
      for (let k = 0; k < 4; k++) {
        const rise = (t * 8 + k * 3) % 12;
        steam.rect(spout.x - 1 + (Math.floor(rise / 3) % 2), Math.round(spout.y - rise), 1, 2).fill({ color: color("paper2"), alpha: 1 - rise / 13 });
      }
    });
    // Someone always getting a coffee.
    const look = lookFor(41);
    const drinker = place(bar, iso, standing(look, 1), 7.2, 1.9);
    anims.push((t) => (drinker.texture = spriteTexture(standing(look, Math.floor(t * 0.7) % 2))));
    add(bar, iso.depth(7.2, 1.9));
  }

  if (owns("servers")) {
    const rack = new Container();
    const g = new Graphics();
    rack.addChild(g);
    serverCabinet(g, iso, 9.5, 1.4, 64);
    const leds = new Graphics();
    rack.addChild(leds);
    anims.push((t) => {
      leds.clear();
      for (let shelf = 0; shelf < 10; shelf++) {
        const a = iso.toScreen(9.6, 1.1, 58 - shelf * 5);
        for (let k = 0; k < 5; k++) {
          const on = (Math.floor(t * 5) * 7 + shelf * 3 + k * 5) % 6 < 4;
          leds.rect(a.x + 2 + k * 3, a.y + Math.floor((2 + k * 3) / 2) + 1, 1, 1).fill(color(on ? (k === 4 ? "blue3" : "green3") : "ink3"));
        }
      }
    });
    add(rack, iso.depth(10.2, 1.1));
  }

  if (owns("gpu-cluster")) {
    const cluster = new Container();
    const g = new Graphics();
    cluster.addChild(g);
    const xs = [11.6, 13.4];
    for (const gx of xs) serverCabinet(g, iso, gx, 1.5, 56);
    const fans = new Graphics();
    cluster.addChild(fans);
    anims.push((t) => {
      fans.clear();
      for (const gx of xs) {
        for (let row = 0; row < 4; row++) {
          for (let k = 0; k < 2; k++) {
            const a = iso.toScreen(gx + 0.15 + k * 0.65, 1.15, 50 - row * 11);
            const spin = (Math.floor(t * 10) + row + k) % 2;
            slantDown(fans, a.x, a.y, 8, 8, "ink0");
            slantDown(fans, a.x + 1, a.y + 1, 6, 6, spin ? "violet2" : "violet1");
            fans.rect(a.x + 3, a.y + 4, 2, 2).fill(color("pink3"));
            fans.rect(a.x + 2 + spin * 3, a.y + 2 + spin * 3, 1, 1).fill(color("ink0"));
          }
        }
      }
      // Heat shimmering off the top.
      for (let k = 0; k < 7; k++) {
        const rise = (t * 8 + k * 4) % 16;
        const top = iso.toScreen(11.8 + k * 0.45, 0.6, 58 + rise);
        fans.rect(top.x + (Math.floor(rise / 4) % 2), top.y, 1, 2).fill({ color: color(k % 2 ? "red3" : "gold3"), alpha: 1 - rise / 16 });
      }
    });
    add(cluster, iso.depth(13.0, 1.1));
  }

  // ---- The glass meeting room, in the front-left corner ----
  if (owns("meeting-room")) {
    const meeting = new Container();
    const back = new Graphics();
    meeting.addChild(back);
    glassPane(back, iso, "y", 11.6, 0, 5.2, 34);
    wallSprite(meeting, iso, TV, "left", 13.4, 58);
    const lookA = lookFor(52);
    const lookB = lookFor(57);
    const lookC = lookFor(61);
    const lookD = lookFor(66);
    const farA = place(meeting, iso, seatedFront(lookA, 0), 1.9, 13.4, 10);
    const farB = place(meeting, iso, seatedFront(lookD, 0), 3.2, 13.4, 10);
    const table = new Graphics();
    meeting.addChild(table);
    drawDesk(table, iso, 1.0, 13.6, 3.0, 1.5, { top: "paper2", left: "paper0", right: "ink6" });
    for (let k = 0; k < 3; k++) {
      const a = iso.toScreen(1.4 + k * 0.9, 14.0 + (k % 2) * 0.4, DESK_Z + 2);
      table.rect(a.x - 3, a.y - 1, 7, 3).fill(color("paper1"));
      table.rect(a.x - 3, a.y - 1, 7, 1).fill(color("ink6"));
    }
    const nearSeat = place(meeting, iso, seatedBack(lookB, 0), 2.5, 15.5);
    const presenter = place(meeting, iso, standing(lookC, 0), 0.7, 15.9);
    anims.push(typingAnim(farA, (f) => seatedFront(lookA, f), 0.3, 1.5));
    anims.push(typingAnim(farB, (f) => seatedFront(lookD, f), 0.8, 1.1));
    anims.push(typingAnim(nearSeat, (f) => seatedBack(lookB, f), 0.6, 1.2));
    anims.push((t) => (presenter.texture = spriteTexture(standing(lookC, Math.floor(t * 1.5) % 2 === 0 ? 0 : 0))));
    const front = new Graphics();
    meeting.addChild(front);
    glassPane(front, iso, "x", 5.2, 11.6, FLOOR_Y, 34, 16.2);
    add(meeting, iso.depth(5.2, 11.6));
  }

  // ---- Funding rounds ----
  if (owns("friends-family")) {
    const spots: [number, number, PixelSprite][] = [
      [0.5, 10.0, TALL_PLANT],
      [4.4, 0.55, PLANT],
      [18.4, 0.6, TALL_PLANT],
      [15.6, 1.0, PLANT],
      [18.4, 17.4, PLANT],
      [5.9, 17.4, TALL_PLANT],
    ];
    for (const [px, py, sprite] of spots) {
      const plant = new Container();
      place(plant, iso, sprite, px, py);
      add(plant, iso.depth(px, py));
    }
  }

  if (owns("series-a")) {
    const table = new Container();
    const g = new Graphics();
    table.addChild(g);
    const tx = 16.65;
    const ty = 3.8;
    drawDesk(g, iso, tx, ty, 1.7, 3.2, { top: "green1", left: "green0", right: "green0" });
    // White lines: the edges and the centre line, then the net.
    const lines = { color: color("paper2"), width: 1 };
    line(g, iso.toScreen(tx + 0.05, ty + 0.05, DESK_Z), iso.toScreen(tx + 0.05, ty + 3.15, DESK_Z), lines);
    line(g, iso.toScreen(tx + 1.65, ty + 0.05, DESK_Z), iso.toScreen(tx + 1.65, ty + 3.15, DESK_Z), lines);
    line(g, iso.toScreen(tx + 0.85, ty + 0.05, DESK_Z), iso.toScreen(tx + 0.85, ty + 3.15, DESK_Z), lines);
    iso.box(g, { x: tx - 0.05, y: ty + 1.57, z: DESK_Z }, { w: 1.8, d: 0.06, h: 4 }, { top: "paper2", left: "paper1", right: "paper2", outline: "ink2" });
    const ball = new Graphics();
    table.addChild(ball);
    anims.push((t) => {
      ball.clear();
      const s = (Math.sin(t * 3) + 1) / 2;
      const bounce = Math.abs(Math.sin(t * 6)) * 9;
      const at = iso.toScreen(tx + 0.85, ty + 0.3 + s * 2.6, DESK_Z + 2 + bounce);
      ball.rect(at.x - 1, at.y - 2, 3, 3).fill(color("gold4"));
    });
    add(table, iso.depth(tx + 0.85, ty + 1.6));
    for (const [bx, by] of [
      [17.2, 8.6],
      [18.4, 9.6],
    ] as const) {
      const bag = new Container();
      place(bag, iso, BEANBAG, bx, by);
      add(bag, iso.depth(bx, by));
    }
  }

  if (owns("ipo")) {
    const bell = new Container();
    const bx = 18.0;
    const by = 11.6;
    place(bell, iso, BELL, bx, by);
    const shine = new Graphics();
    bell.addChild(shine);
    const top = iso.toScreen(bx, by, 26);
    anims.push((t) => {
      shine.clear();
      // Confetti falling around the bell.
      for (let k = 0; k < 14; k++) {
        const fall = (t * 12 + k * 7) % 40;
        const keys: PaletteKey[] = ["gold3", "pink3", "green3", "blue3"];
        shine.rect(top.x - 20 + ((k * 13) % 40), top.y - 26 + fall, 2, 2).fill(color(keys[k % keys.length]!));
      }
    });
    add(bell, iso.depth(bx, by));
  }

  // ---- Team labels: each on the nearest patch of bare floor ----
  if (labels.length > 0) {
    const used = occupancy(renderer, [layers.walls, layers.objects]);
    // The founder's progress bar, above his head.
    used.mark(founderBar(iso));
    for (const make of labels) {
      const label = make();
      layers.overlay.addChild(label);
      settleLabel(iso, label, used);
    }
  }

  return anims;
}

/** Which art pixels something is drawn on: rendered once from the walls and objects layers. */
interface Occupancy {
  free(r: Rectangle): boolean;
  mark(r: Rectangle): void;
}

function occupancy(renderer: Renderer, layers: Container[]): Occupancy {
  const width = OFFICE_WIDTH;
  const height = OFFICE_HEIGHT;
  // A summed-area table of the drawn pixels, so any rectangle is checked at once.
  const sums = new Uint32Array((width + 1) * (height + 1));
  try {
    const target = RenderTexture.create({ width, height });
    layers.forEach((layer, i) => renderer.render({ container: layer, target, clear: i === 0, transform: new Matrix() }));
    const { pixels } = renderer.extract.pixels(target);
    target.destroy(true);
    for (let y = 0; y < height; y++) {
      let row = 0;
      for (let x = 0; x < width; x++) {
        row += pixels[(y * width + x) * 4 + 3]! > 0 ? 1 : 0;
        sums[(y + 1) * (width + 1) + x + 1] = sums[y * (width + 1) + x + 1]! + row;
      }
    }
  } catch {
    // Without a readback, only the labels themselves are kept apart.
  }
  const marked: Rectangle[] = [];
  const clamp = (v: number, max: number) => Math.max(0, Math.min(max, Math.round(v)));
  return {
    free(r) {
      const x0 = clamp(r.x, width);
      const y0 = clamp(r.y, height);
      const x1 = clamp(r.x + r.width, width);
      const y1 = clamp(r.y + r.height, height);
      const at = (x: number, y: number) => sums[y * (width + 1) + x]!;
      if (at(x1, y1) - at(x0, y1) - at(x1, y0) + at(x0, y0) > 0) return false;
      return !marked.some((m) => m.intersects(r));
    },
    mark: (r) => void marked.push(r),
  };
}

/**
 * Moves a team label to the clear spot nearest its home, in front of its zone:
 * a spot inside the room where it overlaps nothing drawn (people, furniture,
 * wall art) and no other label, with two pixels of clearance all round.
 */
function settleLabel(iso: Iso, label: Container, used: Occupancy) {
  // The plate itself (its first child): the empty progress bar has no size yet.
  const box = (label.children[0] ?? label).getLocalBounds().rectangle.clone();
  // The room's outline on screen: the two walls and the floor, a convex hexagon.
  const outline = [
    iso.toScreen(0, FLOOR_Y, WALL),
    iso.toScreen(0, 0, WALL),
    iso.toScreen(FLOOR_X, 0, WALL),
    iso.toScreen(FLOOR_X, 0),
    iso.toScreen(FLOOR_X, FLOOR_Y),
    iso.toScreen(0, FLOOR_Y),
  ];
  const inside = (x: number, y: number) =>
    outline.every((p, i) => {
      const q = outline[(i + 1) % outline.length]!;
      return (q.x - p.x) * (y - p.y) - (q.y - p.y) * (x - p.x) >= 0;
    });
  const inRoom = (r: Rectangle) =>
    inside(r.x, r.y) && inside(r.x + r.width, r.y) && inside(r.x, r.y + r.height) && inside(r.x + r.width, r.y + r.height);
  let best: { dx: number; dy: number; cost: number } | null = null;
  for (let dy = -90; dy <= 90; dy += 1) {
    for (let dx = -110; dx <= 110; dx += 1) {
      const cost = dx * dx + dy * dy;
      if (best && cost >= best.cost) continue;
      const r = new Rectangle(box.x + dx - 2, box.y + dy - 2, box.width + 4, box.height + 4);
      if (!inRoom(r) || !used.free(r)) continue;
      best = { dx, dy, cost };
    }
  }
  if (best) label.position.set(best.dx, best.dy);
  used.mark(new Rectangle(box.x + (best?.dx ?? 0) - 1, box.y + (best?.dy ?? 0) - 1, box.width + 2, box.height + 2));
}

/** Where the founder's progress bar sits: to the left of his head. */
function founderBar(iso: Iso): Rectangle {
  const head = iso.toScreen(2.45, 0.45 + SEAT_Y, 24);
  return new Rectangle(head.x - 34, head.y - 9, 26, 5);
}

/** Animates a seated employee typing, in their own rhythm. */
function typingAnim(sprite: Sprite, frames: (frame: number) => PixelSprite, phase: number, rate = 3): Anim {
  return (t) => {
    sprite.texture = spriteTexture(frames(Math.floor(t * rate + phase * 2) % 2));
  };
}

/** Adds a sprite standing on the floor at (x, y): its bottom centre on that point, raised by z. */
function place(parent: Container, iso: Iso, sprite: PixelSprite, x: number, y: number, z = 0): Sprite {
  const at = iso.toScreen(x, y, z);
  const result = makeSprite(sprite, at.x - Math.floor(spriteWidth(sprite) / 2), at.y - spriteHeight(sprite));
  parent.addChild(result);
  return result;
}

/** A flat sprite hung on a wall: `along` is where it starts on that wall, in tiles; `top` its height. */
function wallSprite(parent: Container, iso: Iso, flat: PixelSprite, wall: "left" | "right", along: number, top: number): Sprite {
  const sheared = shearSprite(flat, wall);
  const width = spriteWidth(flat);
  const start = wall === "right" ? iso.toScreen(along, 0, top) : iso.toScreen(0, along, top);
  const x = wall === "right" ? start.x : start.x - width;
  const result = makeSprite(sheared, x, start.y);
  parent.addChild(result);
  return result;
}

/**
 * A slanted strip: `w` columns wide, each column one pixel lower every two
 * columns, like a face along the x axis seen in this projection.
 */
function slantDown(g: Graphics, x: number, y: number, w: number, h: number, key: PaletteKey) {
  for (let c = 0; c < w; c++) g.rect(x + c, y + Math.floor(c / 2), 1, h).fill(color(key));
}

/** A desk: a slab on four legs. */
function drawDesk(
  g: Graphics,
  iso: Iso,
  x: number,
  y: number,
  w: number,
  d: number,
  colors: { top: PaletteKey; left: PaletteKey; right: PaletteKey } = { top: "wood3", left: "wood2", right: "wood1" },
) {
  const leg = 0.1;
  const legs = { top: "ink4", left: "ink4", right: "ink3" } as const;
  const legH = DESK_Z - 3;
  iso.box(g, { x: x + 0.06, y: y + 0.06 }, { w: leg, d: leg, h: legH }, legs);
  iso.box(g, { x: x + w - leg - 0.06, y: y + 0.06 }, { w: leg, d: leg, h: legH }, legs);
  iso.box(g, { x: x + 0.06, y: y + d - leg - 0.06 }, { w: leg, d: leg, h: legH }, legs);
  iso.box(g, { x: x + w - leg - 0.06, y: y + d - leg - 0.06 }, { w: leg, d: leg, h: legH }, legs);
  iso.box(g, { x, y, z: legH }, { w, d, h: 3 }, { ...colors, outline: "ink1" });
}

/** A monitor on a desk, its lit screen towards the viewer and the seat in front of it. */
function monitor(g: Graphics, iso: Iso, x: number, y: number, w: number) {
  iso.box(g, { x: x + w / 2 - 0.1, y: y - 0.02, z: DESK_Z }, { w: 0.2, d: 0.2, h: 1 }, { top: "ink3", left: "ink2", right: "ink1" });
  iso.box(g, { x: x + w / 2 - 0.04, y: y + 0.02, z: DESK_Z }, { w: 0.08, d: 0.08, h: SCREEN_Z - DESK_Z }, { top: "ink2", left: "ink2", right: "ink1" });
  iso.box(g, { x, y, z: SCREEN_Z }, { w, d: 0.1, h: SCREEN_H }, { top: "ink3", left: "ink1", right: "ink1", outline: "ink0" });
  const a = iso.toScreen(x, y + 0.1, SCREEN_Z + SCREEN_H);
  slantDown(g, a.x + 2, a.y + 2, Math.round(w * 14) - 3, SCREEN_H - 3, "blue1");
}

/** Lines of text on a lit screen, scrolling with `step`. */
function screenLines(g: Graphics, iso: Iso, x: number, y: number, step: number, w = 0.9) {
  const a = iso.toScreen(x, y + 0.1, SCREEN_Z + SCREEN_H);
  const width = Math.round(w * 14) - 5;
  for (let row = 0; row < 4; row++) {
    const len = 3 + ((step + row * 3) % 5);
    const key: PaletteKey = (step + row) % 4 === 0 ? "green3" : row === 0 ? "paper2" : "blue3";
    const indent = row % 2;
    for (let c = indent; c < Math.min(len + indent, width); c++) {
      g.rect(a.x + 3 + c, a.y + 3 + row * 2 + Math.floor((c + 1) / 2), 1, 1).fill(color(key));
    }
  }
}

function keyboard(g: Graphics, iso: Iso, x: number, y: number) {
  iso.box(g, { x, y, z: DESK_Z }, { w: 0.55, d: 0.22, h: 1 }, { top: "paper1", left: "ink5", right: "ink4", outline: "ink3" });
}

function mug(g: Graphics, iso: Iso, x: number, y: number, key: PaletteKey, z = DESK_Z) {
  const at = iso.toScreen(x, y, z);
  g.rect(at.x - 2, at.y - 5, 5, 5).fill(color("ink0"));
  g.rect(at.x - 1, at.y - 4, 3, 4).fill(color(key));
  g.rect(at.x - 1, at.y - 4, 3, 1).fill(color("wood0"));
  g.rect(at.x + 3, at.y - 4, 1, 3).fill(color("ink0"));
}

/** A small stack of paper on a desk. */
function papers(g: Graphics, iso: Iso, x: number, y: number) {
  iso.box(g, { x, y, z: DESK_Z }, { w: 0.25, d: 0.32, h: 2 }, { top: "paper2", left: "paper0", right: "paper1", outline: "ink4" });
}

/** A team's rug: a soft fill under the zone, with a darker border. */
function rug(g: Graphics, iso: Iso, x: number, y: number, w: number, d: number, fill: PaletteKey, edge: PaletteKey) {
  const corners = (inset: number) =>
    [iso.toScreen(x + inset, y + inset), iso.toScreen(x + w - inset, y + inset), iso.toScreen(x + w - inset, y + d - inset), iso.toScreen(x + inset, y + d - inset)].flatMap((p) => [
      p.x,
      p.y,
    ]);
  g.poly(corners(0)).fill({ color: color(edge), alpha: 0.6 });
  g.poly(corners(0.14)).fill({ color: color(fill), alpha: 0.5 });
}

/** A cardboard moving box with a strip of tape. */
function cardboardBox(g: Graphics, iso: Iso, x: number, y: number, h: number, z: number) {
  iso.box(g, { x, y, z }, { w: 0.75, d: 0.75, h }, { top: "wood3", left: "wood2", right: "wood1", outline: "wood0" });
  line(g, iso.toScreen(x + 0.375, y, z + h), iso.toScreen(x + 0.375, y + 0.75, z + h), { color: color("gold4"), width: 2 });
}

/** A tall black cabinet against the back wall: servers or GPUs. */
function serverCabinet(g: Graphics, iso: Iso, x: number, w: number, h: number) {
  iso.box(g, { x, y: 0.1 }, { w, d: 1.0, h }, { top: "ink4", left: "ink2", right: "ink1", outline: "ink0" });
  for (let z = 5; z < h - 3; z += 5) {
    const a = iso.toScreen(x + 0.05, 1.1, z);
    slantDown(g, a.x + 1, a.y, Math.round(w * 14) - 2, 1, "ink1");
  }
  // A handle down the right edge.
  const handle = iso.toScreen(x + w - 0.12, 1.1, h - 8);
  g.rect(handle.x, handle.y, 1, h - 18).fill(color("ink5"));
}

/** A glass wall: tinted panes in a thin frame. `plane` "y" runs along x at y = at; "x" runs along y at x = at. */
function glassPane(g: Graphics, iso: Iso, plane: "x" | "y", at: number, from: number, to: number, h: number, doorAt?: number) {
  const p = (t: number, z: number) => (plane === "y" ? iso.toScreen(t, at, z) : iso.toScreen(at, t, z));
  const segments: [number, number][] = doorAt === undefined ? [[from, to]] : [[from, doorAt], [doorAt + 1.2, to]];
  for (const [a, b] of segments) {
    const q = [p(a, 0), p(b, 0), p(b, h), p(a, h)];
    g.poly(q.flatMap((pt) => [pt.x, pt.y])).fill({ color: color("blue4"), alpha: 0.22 });
    // A sheen: a diagonal light streak on the glass.
    const s0 = p(a + (b - a) * 0.3, h * 0.2);
    const s1 = p(a + (b - a) * 0.45, h * 0.85);
    g.moveTo(s0.x, s0.y).lineTo(s1.x, s1.y).stroke({ color: color("paper2"), width: 1, alpha: 0.6 });
    const count = Math.max(1, Math.round((b - a) / 1.6));
    for (let k = 0; k <= count; k++) {
      const t = a + ((b - a) * k) / count;
      const bottom = p(t, 0);
      const top = p(t, h);
      g.moveTo(bottom.x, bottom.y).lineTo(top.x, top.y).stroke({ color: color("ink4"), width: 1 });
    }
    for (const z of [0, h]) {
      const l = p(a, z);
      const r = p(b, z);
      g.moveTo(l.x, l.y).lineTo(r.x, r.y).stroke({ color: color("ink4"), width: 1 });
    }
  }
}

/**
 * A team's label: the contract's icon, the head count (in full, beyond the
 * desks drawn) and the team's progress, on a small plate on the floor in
 * front of the zone. `settleLabel` then moves it to the nearest spot where it hides nothing.
 */
function teamLabel(iso: Iso, anims: Anim[], index: number, count: number, zone: (typeof ZONES)[number]): Container {
  const label = new Container();
  const gig = balance.gigs[index];
  const icon = gig ? icons[gig.id] : undefined;
  const text = `${count}`;
  const textW = Math.max(textWidth(text), 11);
  const width = 2 + 16 + 4 + textW + 4;
  const height = 20;
  const anchor = iso.toScreen(zone.x + 1.0, zone.y + ZONE_D + 1.1);
  const x = Math.round(anchor.x - width / 2);
  const y = anchor.y - height;
  const g = new Graphics();
  g.rect(x + 1, y + 1, width, height).fill({ color: color("ink0"), alpha: 0.35 });
  g.rect(x, y, width, height).fill(color("ink0"));
  g.rect(x + 1, y + 1, width - 2, height - 2).fill(color(zone.edge));
  g.rect(x + 19, y + 1, width - 20, height - 2).fill(color("ink1"));
  const textX = x + 22 + Math.floor((textW - textWidth(text)) / 2);
  for (const p of textPixels(text)) g.rect(textX + p.x, y + 4 + p.y, 1, 1).fill(color("paper2"));
  label.addChild(g);
  if (icon) label.addChild(makeSprite(icon, x + 2, y + 2));
  const bar = new Graphics();
  label.addChild(bar);
  const barX = x + 22;
  const barW = width - 26;
  const barY = y + 4 + TEXT_HEIGHT + 3;
  anims.push((_t, data) => {
    const progress = data.teams[index]?.progress ?? 0;
    bar.clear();
    bar.rect(barX, barY, barW, 3).fill(color("ink3"));
    bar.rect(barX, barY, Math.round(barW * Math.min(1, progress)), 3).fill(color(zone.carpet));
  });
  return label;
}

export type { Look };
