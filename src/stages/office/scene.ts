import { Container, Graphics, Sprite } from "pixi.js";
import { createIso, makeSprite, paletteColor, spriteHeight, spriteTexture, spriteWidth } from "../../art";
import type { Iso, PaletteKey, PixelSprite, SceneContext, SceneUpdate } from "../../art";
import { balance } from "./balance";
import { icons } from "./icons";
import {
  BEANBAG,
  BELL,
  BOX,
  ESPRESSO,
  FOUNDER_LOOK,
  LOGO,
  NEON,
  PLANT,
  ROUTER,
  TALL_PLANT,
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

/** The scene's size in art pixels: three times this fills a 1280-wide window beside the panel. */
export const OFFICE_WIDTH = 272;
export const OFFICE_HEIGHT = 224;

/** The floor, in tiles: x runs down-right along the windows, y down-left along the whiteboard. */
const FLOOR_X = 16;
const FLOOR_Y = 15;
/** How high the walls stand, in art pixels. */
const WALL = 52;
/** The most desks drawn for one team; the team's sign still shows the full count. */
export const DESKS_PER_TEAM = 6;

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

/** Where each team's desk cluster stands: the far row of desks starts at (x, y). */
const CLUSTERS: { x: number; y: number; carpet: PaletteKey; edge: PaletteKey }[] = [
  { x: 4.8, y: 3.0, carpet: "blue3", edge: "blue2" },
  { x: 10.8, y: 3.0, carpet: "green3", edge: "green2" },
  { x: 4.8, y: 7.8, carpet: "pink3", edge: "pink2" },
  { x: 10.8, y: 7.8, carpet: "gold3", edge: "gold2" },
  { x: 6.6, y: 12.2, carpet: "red3", edge: "red2" },
];
const DESK_W = 1.4;
const DESK_STEP = 1.5;

/** Something that moves: called every frame with the scene time and the latest data. */
type Anim = (seconds: number, data: OfficeSceneData) => void;

const color = paletteColor;

/**
 * The Office stage: an isometric startup office. It starts with the founder
 * at one desk by a whiteboard, among moving boxes; every employee hired gets a
 * desk in their team's cluster, under a sign with the team's contract and
 * head count; infrastructure and funding rounds fill the walls and floor.
 */
export function setupOffice({ root }: SceneContext): SceneUpdate<OfficeSceneData> {
  const iso = createIso(16, { x: 132, y: 78 });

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
      anims = build(iso, data, { walls, floor, objects, overlay });
    }
    const seconds = data.reducedMotion ? 0 : frame.seconds;
    for (const anim of anims) anim(seconds, data);
  };
}

function layoutKey(data: OfficeSceneData): string {
  const shown = data.teams.map((team) => team.count).join(",");
  return `${shown}|${data.equipment.join(",")}|${data.lifestyle.join(",")}`;
}

/** The floor and the two back walls, with windows' light on the floor. */
function drawRoom(g: Graphics, iso: Iso) {
  // Floor: pale polished concrete in big two-by-two slabs.
  for (let x = 0; x < FLOOR_X; x++) {
    for (let y = 0; y < FLOOR_Y; y++) {
      const slab = (Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0;
      iso.tile(g, x, y, slab ? "paper1" : "paper2");
    }
  }
  // Seams between the slabs.
  const seam = { color: color("ink6"), width: 1, alpha: 0.5 };
  for (let x = 2; x < FLOOR_X; x += 2) line(g, iso.toScreen(x, 0), iso.toScreen(x, FLOOR_Y), seam);
  for (let y = 2; y < FLOOR_Y; y += 2) line(g, iso.toScreen(0, y), iso.toScreen(FLOOR_X, y), seam);

  // Floor edge: a slab thickness so the room sits on something.
  const left = iso.toScreen(0, FLOOR_Y);
  const front = iso.toScreen(FLOOR_X, FLOOR_Y);
  const right = iso.toScreen(FLOOR_X, 0);
  g.poly([left.x, left.y, front.x, front.y, front.x, front.y + 4, left.x, left.y + 4]).fill(color("ink5"));
  g.poly([front.x, front.y, right.x, right.y, right.x, right.y + 4, front.x, front.y + 4]).fill(color("ink4"));

  // Walls: the left one (along y) and the right one (along x, with the windows).
  const corner = iso.toScreen(0, 0);
  g.poly([corner.x, corner.y, left.x, left.y, left.x, left.y - WALL, corner.x, corner.y - WALL]).fill(color("paper1"));
  g.poly([corner.x, corner.y, right.x, right.y, right.x, right.y - WALL, corner.x, corner.y - WALL]).fill(color("paper2"));
  // Skirting boards.
  g.poly([corner.x, corner.y, left.x, left.y, left.x, left.y - 3, corner.x, corner.y - 3]).fill(color("ink5"));
  g.poly([corner.x, corner.y, right.x, right.y, right.x, right.y - 3, corner.x, corner.y - 3]).fill(color("ink6"));
  // The wall tops: a dark cap shows their thickness.
  g.poly([left.x - 3, left.y - WALL - 1, corner.x, corner.y - WALL - 2, corner.x, corner.y - WALL, left.x, left.y - WALL]).fill(color("ink3"));
  g.poly([corner.x, corner.y - WALL - 2, right.x + 3, right.y - WALL - 1, right.x, right.y - WALL, corner.x, corner.y - WALL]).fill(color("ink3"));
  g.poly([left.x - 3, left.y - WALL - 1, left.x, left.y - WALL, left.x, left.y + 4, left.x - 3, left.y + 3]).fill(color("ink3"));
  g.poly([right.x + 3, right.y - WALL - 1, right.x, right.y - WALL, right.x, right.y + 4, right.x + 3, right.y + 3]).fill(color("ink2"));
  // The corner where the walls meet.
  g.rect(corner.x, corner.y - WALL, 1, WALL).fill(color("paper0"));

  // Sunlight from the windows falling on the floor.
  for (const wx of [0.6, 4.7, 8.8]) {
    const a = iso.toScreen(wx + 0.3, 0.1);
    const b = iso.toScreen(wx + 3.3, 0.1);
    const c = iso.toScreen(wx + 4.6, 2.4);
    const d = iso.toScreen(wx + 1.6, 2.4);
    g.poly([a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y]).fill({ color: color("paper2"), alpha: 0.35 });
  }
}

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
function build(iso: Iso, data: OfficeSceneData, layers: Layers): Anim[] {
  const anims: Anim[] = [];
  const owns = (id: string) => data.equipment.includes(id) || data.lifestyle.includes(id);
  const total = data.teams.reduce((sum, team) => sum + team.count, 0);

  const add = (object: Container, depth: number) => {
    object.zIndex = depth;
    layers.objects.addChild(object);
  };

  // ---- Walls ----
  for (const wx of [0.6, 4.7, 8.8]) wallSprite(layers.walls, iso, WINDOW, "right", wx, 46);
  wallSprite(layers.walls, iso, WHITEBOARD, "left", 0.7, 36);
  if (owns("seed")) wallSprite(layers.walls, iso, LOGO, "left", 5.2, 40);
  if (owns("series-b")) {
    const neon = wallSprite(layers.walls, iso, NEON, "right", 11.4, 50);
    anims.push((t) => {
      // A neon tube's flicker: mostly on, now and then a stutter.
      const phase = t % 7;
      neon.alpha = phase > 6.2 && phase < 6.35 ? 0.55 : phase > 6.5 && phase < 6.55 ? 0.7 : 1;
    });
  }
  if (owns("ipo")) {
    const ticker = wallSprite(layers.walls, iso, TICKER, "left", 5.0, 51);
    anims.push((t) => (ticker.alpha = Math.floor(t * 2) % 2 === 0 ? 1 : 0.85));
  }
  if (owns("wifi")) {
    wallSprite(layers.walls, iso, ROUTER, "left", 2.2, 50);
    const leds = new Graphics();
    layers.walls.addChild(leds);
    const at = iso.toScreen(0, 2.9, 45);
    anims.push((t) => {
      leds.clear();
      for (let i = 0; i < 3; i++) {
        const on = Math.floor(t * 6 + i * 3) % 4 !== 0;
        leds.rect(at.x - 1 - i * 2, at.y + i, 1, 1).fill(color(on ? "green3" : "green1"));
      }
      // Wi-Fi waves, pulsing outwards.
      const wave = Math.floor(t * 2) % 3;
      for (let r = 0; r <= wave; r++) {
        const top = iso.toScreen(0, 2.9, 52 + r * 3);
        leds.rect(top.x - 2 - r * 2, top.y + 1 + r, 3 + r * 4, 1).fill({ color: color("blue2"), alpha: 0.8 - r * 0.2 });
      }
    });
  }

  // ---- Team carpets ----
  data.teams.forEach((team, i) => {
    const cluster = CLUSTERS[i];
    if (!cluster || team.count === 0) return;
    const cols = Math.ceil(Math.min(team.count, DESKS_PER_TEAM) / 2);
    carpet(layers.floor, iso, cluster.x - 0.3, cluster.y - 1.2, cols * DESK_STEP + 0.5, 4.4, cluster.carpet, cluster.edge);
  });
  if (owns("series-a")) carpet(layers.floor, iso, 11.2, 11.6, 4.2, 2.8, "green3", "green2");

  // ---- The founder's desk, by the whiteboard ----
  {
    const desk = new Container();
    const g = new Graphics();
    desk.addChild(g);
    drawDesk(g, iso, 1.2, 2.0, 2.4, 1.0);
    monitor(g, iso, 1.45, 2.15, 0.75, "front");
    monitor(g, iso, 2.4, 2.15, 0.75, "front");
    keyboard(g, iso, 1.9, 2.55);
    mug(g, iso, 3.25, 2.45, "red2");
    const screens = new Graphics();
    desk.addChild(screens);
    const person = place(desk, iso, founder(FOUNDER_LOOK, 2), 2.25, 3.5);
    const bar = new Graphics();
    desk.addChild(bar);
    anims.push((t, d) => {
      const typing = d.working;
      person.texture = spriteTexture(founder(FOUNDER_LOOK, typing ? Math.floor(t * 8) % 2 : 2));
      // Code scrolling up the screens while he works.
      screens.clear();
      for (const mx of [1.45, 2.4]) screenLines(screens, iso, mx, 2.25, typing ? Math.floor(t * 6) : 0);
      bar.clear();
      if (typing) {
        const head = iso.toScreen(2.25, 3.5, 27);
        bar.rect(head.x - 9, head.y - 1, 18, 4).fill(color("ink0"));
        bar.rect(head.x - 8, head.y, 16, 2).fill(color("ink3"));
        bar.rect(head.x - 8, head.y, Math.round(16 * Math.min(1, d.progress)), 2).fill(color("green3"));
      }
    });
    add(desk, iso.depth(2.4, 3.0));
  }

  // ---- Moving boxes, until the first few people arrive ----
  if (total < 3 && !owns("seed")) {
    for (const [bx, by] of [
      [1.0, 6.0],
      [1.8, 6.8],
      [1.1, 7.4],
    ] as const) {
      const box = new Container();
      place(box, iso, BOX, bx, by);
      add(box, iso.depth(bx, by));
    }
  }

  // ---- Teams ----
  let seatNumber = 0;
  data.teams.forEach((team, i) => {
    const cluster = CLUSTERS[i];
    if (!cluster || team.count === 0) {
      seatNumber += DESKS_PER_TEAM;
      return;
    }
    const shown = Math.min(team.count, DESKS_PER_TEAM);
    const group = new Container();
    const far = new Container();
    const desks = new Graphics();
    const near = new Container();
    group.addChild(far, desks, near);
    for (let seat = 0; seat < shown; seat++) {
      const col = Math.floor(seat / 2);
      const nearRow = seat % 2 === 1;
      const dx = cluster.x + col * DESK_STEP;
      const look = lookFor(seatNumber + seat + i);
      const phase = (seat * 0.37 + i * 0.21) % 1;
      if (nearRow) {
        const sprite = place(near, iso, seatedBack(look, 0), dx + 0.7, cluster.y + 2.45);
        anims.push(typingAnim(sprite, (f) => seatedBack(look, f), phase));
      } else {
        const sprite = place(far, iso, seatedFront(look, 0), dx + 0.7, cluster.y - 0.4, 7);
        anims.push(typingAnim(sprite, (f) => seatedFront(look, f), phase));
      }
    }
    // Desks drawn far row first, so the near row's screens face the viewer.
    for (let seat = 0; seat < shown; seat += 2) {
      const dx = cluster.x + (seat / 2) * DESK_STEP;
      drawDesk(desks, iso, dx, cluster.y, DESK_W, 1);
      monitor(desks, iso, dx + 0.35, cluster.y + 0.8, 0.7, "back");
      keyboard(desks, iso, dx + 0.45, cluster.y + 0.15);
    }
    for (let seat = 1; seat < shown; seat += 2) {
      const dx = cluster.x + ((seat - 1) / 2) * DESK_STEP;
      drawDesk(desks, iso, dx, cluster.y + 1, DESK_W, 1);
      monitor(desks, iso, dx + 0.35, cluster.y + 1.1, 0.7, "front");
      keyboard(desks, iso, dx + 0.45, cluster.y + 1.55);
      if ((seat + i) % 3 === 0) mug(desks, iso, dx + 1.15, cluster.y + 1.6, (["red2", "paper2", "blue2"] as const)[i % 3]!);
    }
    // Screens light up in the team's working rhythm.
    const glow = new Graphics();
    group.addChild(glow);
    group.setChildIndex(glow, group.getChildIndex(desks) + 1);
    anims.push((t) => {
      glow.clear();
      for (let seat = 1; seat < shown; seat += 2) {
        const dx = cluster.x + ((seat - 1) / 2) * DESK_STEP;
        screenLines(glow, iso, dx + 0.35, cluster.y + 1.2, Math.floor(t * 3 + seat), 0.7);
      }
    });
    add(group, iso.depth(cluster.x + 2, cluster.y + 1.2));

    const sx = cluster.x - 0.75;
    const sy = cluster.y + 2.7;
    add(teamSign(iso, anims, i, team.count, cluster, sx, sy), iso.depth(sx, sy));
    seatNumber += DESKS_PER_TEAM;
  });

  // ---- Infrastructure ----
  if (owns("coffee-bar")) {
    const bar = new Container();
    const g = new Graphics();
    bar.addChild(g);
    // Shelf with mugs on the wall, then the counter.
    iso.box(g, { x: 7.8, y: 0, z: 26 }, { w: 3.0, d: 0.35, h: 2 }, { top: "wood3", left: "wood2", right: "wood1", outline: "ink0" });
    for (let k = 0; k < 6; k++) mug(g, iso, 8.0 + k * 0.45, 0.08, (["paper2", "red2", "gold3"] as const)[k % 3]!, 28);
    iso.box(g, { x: 7.8, y: 0.15, z: 0 }, { w: 3.2, d: 0.9, h: 12 }, { top: "paper2", left: "wood2", right: "wood1", outline: "ink0" });
    // Cupboard doors on the counter front.
    for (let k = 0; k < 4; k++) {
      const a = iso.toScreen(7.95 + k * 0.78, 1.05, 10);
      slantDown(g, a.x, a.y, 5, 7, "wood1");
      g.rect(a.x + 4, a.y + 4, 1, 1).fill(color("gold3"));
    }
    place(bar, iso, ESPRESSO, 8.5, 0.55, 12);
    // Paper cups and a jar of oat milk.
    mug(g, iso, 10.0, 0.6, "paper2", 12);
    mug(g, iso, 10.3, 0.5, "gold4", 12);
    const steam = new Graphics();
    bar.addChild(steam);
    const spout = iso.toScreen(8.5, 0.55, 25);
    anims.push((t) => {
      steam.clear();
      for (let k = 0; k < 3; k++) {
        const rise = (t * 6 + k * 3) % 9;
        steam.rect(spout.x - 1 + (Math.floor(rise / 3) % 2), Math.round(spout.y - rise), 1, 1).fill({ color: color("paper2"), alpha: 1 - rise / 10 });
      }
    });
    // Someone always getting a coffee.
    const look = lookFor(41);
    const drinker = place(bar, iso, standing(look, 0), 9.7, 1.75);
    anims.push((t) => (drinker.texture = spriteTexture(standing(look, Math.floor(t * 0.7) % 2))));
    add(bar, iso.depth(9.4, 1.0));
  }

  if (owns("servers")) {
    const rack = new Container();
    const g = new Graphics();
    rack.addChild(g);
    serverCabinet(g, iso, 11.3, 1.0, 34);
    const leds = new Graphics();
    rack.addChild(leds);
    anims.push((t) => {
      leds.clear();
      for (let shelf = 0; shelf < 7; shelf++) {
        const a = iso.toScreen(11.4, 1.05, 30 - shelf * 4);
        for (let k = 0; k < 3; k++) {
          const on = (Math.floor(t * 5) * 7 + shelf * 3 + k * 5) % 6 < 4;
          leds.rect(a.x + 1 + k * 2, a.y + Math.floor((1 + k * 2) / 2), 1, 1).fill(color(on ? (k === 2 ? "blue3" : "green3") : "ink3"));
        }
      }
    });
    add(rack, iso.depth(11.8, 0.6));
  }

  if (owns("gpu-cluster")) {
    const cluster = new Container();
    const g = new Graphics();
    cluster.addChild(g);
    for (const gx of [12.6, 14.0]) serverCabinet(g, iso, gx, 1.3, 28);
    const fans = new Graphics();
    cluster.addChild(fans);
    anims.push((t) => {
      fans.clear();
      for (const gx of [12.6, 14.0]) {
        for (let row = 0; row < 3; row++) {
          for (let k = 0; k < 2; k++) {
            const a = iso.toScreen(gx + 0.15 + k * 0.6, 1.05, 24 - row * 7);
            const spin = (Math.floor(t * 10) + row + k) % 2;
            slantDown(fans, a.x, a.y, 4, 4, spin ? "violet2" : "violet1");
            fans.rect(a.x + 1 + spin, a.y + 1 + spin, 1, 1).fill(color("pink3"));
          }
        }
      }
      // Heat shimmering off the top.
      for (let k = 0; k < 5; k++) {
        const rise = (t * 8 + k * 4) % 12;
        const top = iso.toScreen(12.7 + k * 0.5, 0.6, 30 + rise);
        fans.rect(top.x + (Math.floor(rise / 4) % 2), top.y, 1, 2).fill({ color: color(k % 2 ? "red3" : "gold3"), alpha: 1 - rise / 12 });
      }
    });
    add(cluster, iso.depth(13.6, 0.6));
  }

  if (owns("meeting-room")) {
    const meeting = new Container();
    const back = new Graphics();
    meeting.addChild(back);
    glassPane(back, iso, "y", 9.6, 0, 3.9, 30);
    wallSprite(meeting, iso, TV, "left", 11.2, 32);
    const table = new Graphics();
    meeting.addChild(table);
    const lookA = lookFor(52);
    const lookB = lookFor(57);
    const lookC = lookFor(61);
    const far = place(meeting, iso, seatedFront(lookA, 0), 2.0, 10.9, 7);
    meeting.addChild(table);
    drawDesk(table, iso, 1.1, 11.4, 2.2, 1.8, { top: "paper2", left: "paper0", right: "ink6" });
    for (let k = 0; k < 3; k++) {
      const a = iso.toScreen(1.4 + k * 0.6, 12.2 + (k % 2) * 0.4, 9);
      table.rect(a.x, a.y, 3, 2).fill(color("paper1"));
      table.rect(a.x, a.y, 3, 1).fill(color("ink6"));
    }
    const presenter = place(meeting, iso, standing(lookC, 0), 0.7, 13.6);
    const nearSeat = place(meeting, iso, seatedBack(lookB, 0), 2.3, 13.8);
    anims.push(typingAnim(far, (f) => seatedFront(lookA, f), 0.3, 1.5));
    anims.push(typingAnim(nearSeat, (f) => seatedBack(lookB, f), 0.6, 1.2));
    anims.push((t) => (presenter.texture = spriteTexture(standing(lookC, Math.floor(t * 1.5) % 2))));
    const front = new Graphics();
    meeting.addChild(front);
    glassPane(front, iso, "x", 3.9, 9.6, FLOOR_Y, 30, 11.6);
    add(meeting, iso.depth(2.4, 11.0));
  }

  // ---- Funding rounds ----
  if (owns("friends-family")) {
    const spots: [number, number, PixelSprite][] = [
      [0.55, 8.9, TALL_PLANT],
      [4.2, 1.1, PLANT],
      [15.45, 6.6, TALL_PLANT],
      [10.0, 6.5, PLANT],
      [15.4, 14.3, PLANT],
      [0.5, 1.0, PLANT],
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
    drawDesk(g, iso, 11.6, 12.1, 3.0, 1.6, { top: "green1", left: "green0", right: "green0" });
    // White lines: the edge and the centre line.
    const lines = { color: color("paper2"), width: 1 };
    line(g, iso.toScreen(11.65, 12.15, 10), iso.toScreen(14.55, 12.15, 10), lines);
    line(g, iso.toScreen(11.65, 13.65, 10), iso.toScreen(14.55, 13.65, 10), lines);
    line(g, iso.toScreen(11.65, 12.9, 10), iso.toScreen(14.55, 12.9, 10), lines);
    // The net.
    iso.box(g, { x: 13.07, y: 12.0, z: 10 }, { w: 0.06, d: 1.8, h: 3 }, { top: "paper2", left: "paper1", right: "paper2" });
    const ball = new Graphics();
    table.addChild(ball);
    anims.push((t) => {
      ball.clear();
      const s = (Math.sin(t * 3) + 1) / 2;
      const bounce = Math.abs(Math.sin(t * 6)) * 6;
      const at = iso.toScreen(11.9 + s * 2.4, 12.9, 11 + bounce);
      ball.rect(at.x, at.y - 1, 2, 2).fill(color("gold4"));
    });
    add(table, iso.depth(13.1, 12.9));
    for (const [bx, by] of [
      [15.2, 11.2],
      [11.0, 14.5],
    ] as const) {
      const bag = new Container();
      place(bag, iso, BEANBAG, bx, by);
      add(bag, iso.depth(bx, by));
    }
  }

  if (owns("ipo")) {
    const bell = new Container();
    place(bell, iso, BELL, 4.8, 13.4);
    const shine = new Graphics();
    bell.addChild(shine);
    const top = iso.toScreen(4.8, 13.4, 20);
    anims.push((t) => {
      shine.clear();
      // Confetti falling around the bell.
      for (let k = 0; k < 10; k++) {
        const fall = (t * 10 + k * 7) % 30;
        const keys: PaletteKey[] = ["gold3", "pink3", "green3", "blue3"];
        shine.rect(top.x - 14 + ((k * 13) % 28), top.y - 20 + fall, 1, 1).fill(color(keys[k % keys.length]!));
      }
    });
    add(bell, iso.depth(4.8, 13.4));
  }

  return anims;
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
  const leg = 0.12;
  const legs = { top: "ink3", left: "ink3", right: "ink2" } as const;
  iso.box(g, { x: x + 0.05, y: y + 0.05 }, { w: leg, d: leg, h: 8 }, legs);
  iso.box(g, { x: x + w - leg - 0.05, y: y + 0.05 }, { w: leg, d: leg, h: 8 }, legs);
  iso.box(g, { x: x + 0.05, y: y + d - leg - 0.05 }, { w: leg, d: leg, h: 8 }, legs);
  iso.box(g, { x: x + w - leg - 0.05, y: y + d - leg - 0.05 }, { w: leg, d: leg, h: 8 }, legs);
  iso.box(g, { x, y, z: 8 }, { w, d, h: 2 }, { ...colors, outline: "ink1" });
}

/** A monitor on a desk: "front" shows its lit screen to the viewer, "back" its casing. */
function monitor(g: Graphics, iso: Iso, x: number, y: number, w: number, facing: "front" | "back") {
  iso.box(g, { x: x + w / 2 - 0.06, y: y - 0.05, z: 10 }, { w: 0.12, d: 0.12, h: 2 }, { top: "ink2", left: "ink2", right: "ink1" });
  iso.box(g, { x, y, z: 12 }, { w, d: 0.1, h: 7 }, { top: "ink2", left: facing === "front" ? "ink1" : "ink3", right: "ink1", outline: "ink0" });
  if (facing === "front") {
    const a = iso.toScreen(x, y + 0.1, 18);
    slantDown(g, a.x + 1, a.y + 1, Math.round(w * 8) - 2, 5, "blue1");
  } else {
    const a = iso.toScreen(x + w / 2, y + 0.1, 16);
    g.rect(a.x - 1, a.y, 2, 1).fill(color("paper0"));
  }
}

/** Lines of text on a lit screen, scrolling with `step`. */
function screenLines(g: Graphics, iso: Iso, x: number, y: number, step: number, w = 0.75) {
  const a = iso.toScreen(x, y, 18);
  const width = Math.round(w * 8) - 2;
  for (let row = 0; row < 3; row++) {
    const len = 1 + ((step + row * 2) % 3);
    const key: PaletteKey = (step + row) % 4 === 0 ? "green3" : "blue3";
    for (let c = 0; c < Math.min(len + 1, width); c++) {
      g.rect(a.x + 1 + c, a.y + 2 + row * 2 + Math.floor(c / 2) - 1, 1, 1).fill(color(key));
    }
  }
}

function keyboard(g: Graphics, iso: Iso, x: number, y: number) {
  iso.box(g, { x, y, z: 10 }, { w: 0.5, d: 0.25, h: 1 }, { top: "paper1", left: "ink5", right: "ink4" });
}

function mug(g: Graphics, iso: Iso, x: number, y: number, key: PaletteKey, z = 10) {
  const at = iso.toScreen(x, y, z);
  g.rect(at.x - 1, at.y - 3, 3, 3).fill(color(key));
  g.rect(at.x - 1, at.y - 3, 3, 1).fill(color("ink1"));
  g.rect(at.x + 2, at.y - 2, 1, 1).fill(color(key));
}

/** A team's carpet: a rug under the cluster, with a darker border. */
function carpet(g: Graphics, iso: Iso, x: number, y: number, w: number, d: number, fill: PaletteKey, edge: PaletteKey) {
  const corners = (inset: number) =>
    [iso.toScreen(x + inset, y + inset), iso.toScreen(x + w - inset, y + inset), iso.toScreen(x + w - inset, y + d - inset), iso.toScreen(x + inset, y + d - inset)].flatMap((p) => [p.x, p.y]);
  g.poly(corners(0)).fill({ color: color(edge), alpha: 0.55 });
  g.poly(corners(0.18)).fill({ color: color(fill), alpha: 0.45 });
}

/** A tall black cabinet against the back wall: servers or GPUs. */
function serverCabinet(g: Graphics, iso: Iso, x: number, w: number, h: number) {
  iso.box(g, { x, y: 0.1 }, { w, d: 0.95, h }, { top: "ink3", left: "ink1", right: "ink0", outline: "ink0" });
  for (let z = 4; z < h - 2; z += 4) {
    const a = iso.toScreen(x + 0.05, 1.05, z);
    slantDown(g, a.x, a.y, Math.round(w * 8) - 1, 1, "ink2");
  }
}

/** A glass wall: tinted panes in a thin frame. `plane` "y" runs along x at y = at; "x" runs along y at x = at. */
function glassPane(g: Graphics, iso: Iso, plane: "x" | "y", at: number, from: number, to: number, h: number, doorAt?: number) {
  const p = (t: number, z: number) => (plane === "y" ? iso.toScreen(t, at, z) : iso.toScreen(at, t, z));
  const segments: [number, number][] = doorAt === undefined ? [[from, to]] : [[from, doorAt], [doorAt + 1.1, to]];
  for (const [a, b] of segments) {
    const q = [p(a, 0), p(b, 0), p(b, h), p(a, h)];
    g.poly(q.flatMap((pt) => [pt.x, pt.y])).fill({ color: color("blue4"), alpha: 0.28 });
    // A sheen: a diagonal light streak on the glass.
    const s0 = p(a + (b - a) * 0.3, h * 0.2);
    const s1 = p(a + (b - a) * 0.45, h * 0.85);
    g.moveTo(s0.x, s0.y).lineTo(s1.x, s1.y).stroke({ color: color("paper2"), width: 1, alpha: 0.5 });
    for (let t = a; t <= b + 0.001; t += Math.max(0.5, (b - a) / Math.max(1, Math.round((b - a) / 1.3)))) {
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
 * The sign standing at the end of a team's desks: its contract's icon, the
 * head count (in full, beyond the desks drawn) and the team's progress.
 */
function teamSign(iso: Iso, anims: Anim[], index: number, count: number, cluster: (typeof CLUSTERS)[number], px: number, py: number): Container {
  const sign = new Container();
  const gig = balance.gigs[index];
  const icon = gig ? icons[gig.id] : undefined;
  const text = `${count}`;
  const width = 16 + 3 + Math.max(textWidth(text), 7) + 3;
  const height = 18;
  const foot = iso.toScreen(px, py);
  const x = Math.round(foot.x - width / 2);
  const y = foot.y - 6 - height;
  const g = new Graphics();
  // A post on a little base, then the board, framed in the team's colour.
  g.rect(foot.x - 3, foot.y - 2, 6, 3).fill(color("ink2"));
  g.rect(foot.x - 3, foot.y - 2, 6, 1).fill(color("ink4"));
  g.rect(foot.x - 1, y + height, 2, foot.y - 2 - y - height).fill(color("ink3"));
  g.rect(x, y, width, height).fill(color("ink0"));
  g.rect(x + 1, y + 1, width - 2, height - 2).fill(color(cluster.edge));
  g.rect(x + 2, y + 1, width - 4, height - 3).fill(color("paper2"));
  const textX = x + 19 + Math.floor((Math.max(textWidth(text), 7) - textWidth(text)) / 2);
  for (const p of textPixels(text)) g.rect(textX + p.x, y + 4 + p.y, 1, 1).fill(color("ink0"));
  sign.addChild(g);
  if (icon) sign.addChild(makeSprite(icon, x + 1, y + 1));
  const bar = new Graphics();
  sign.addChild(bar);
  const barX = x + 19;
  const barW = width - 22;
  anims.push((_t, data) => {
    const progress = data.teams[index]?.progress ?? 0;
    bar.clear();
    bar.rect(barX, y + 11, barW, 3).fill(color("ink0"));
    bar.rect(barX + 1, y + 12, barW - 2, 1).fill(color("ink3"));
    bar.rect(barX + 1, y + 12, Math.round((barW - 2) * Math.min(1, progress)), 1).fill(color(cluster.carpet));
  });
  return sign;
}

export type { Look };
