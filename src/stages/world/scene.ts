import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { PALETTE, makeSprite, mirrorSprite, paletteColor } from "../../art";
import type { PaletteKey, SceneContext, SceneUpdate } from "../../art";
import { MAP_COLUMNS, MAP_ROWS, landAt, project, terrainAt } from "./map";
import type { MarketLetter, Terrain } from "./map";
import * as S from "./sprites";

/** The scene in art pixels: the map with a band of sky-sea above and the ice of Antarctica below. */
export const SCENE_WIDTH = MAP_COLUMNS;
export const SCENE_HEIGHT = 112;
/** The art row where the land mask starts. */
const MAP_TOP = 15;
/** The most office markers drawn per market; the badge still shows the full count. */
const MARKERS_PER_MARKET = 10;
/** How fast a newly opened market's light spreads from its hub, in art pixels per second. */
const SWEEP_SPEED = 42;

export interface MapMarket {
  unlocked: boolean;
  /** Offices owned in the market. */
  offices: number;
  /** True for the market worked by hand. */
  working: boolean;
  /** How far the hand-worked deal is, from 0 to 1. */
  progress: number;
}

export interface WorldSceneData {
  /** One entry per market, in gig order. */
  markets: MapMarket[];
  /** Ids of the equipment and lifestyle items owned. */
  owned: string[];
  reducedMotion: boolean;
}

type LonLat = readonly [longitude: number, latitude: number];

interface MarketPlace {
  letter: MarketLetter;
  /** The city the hand-worked plane flies to, and where the market's light spreads from. */
  hub: LonLat;
  /** Where the lock sits while the market is closed. */
  centre: LonLat;
  /** Where the office count badge sits, out at sea. */
  badge: LonLat;
  /** Cities where offices appear, in the order they open. Too-close ones are skipped. */
  cities: LonLat[];
}

/** The five markets, in the balance's gig order. */
const MARKETS: MarketPlace[] = [
  {
    letter: "n",
    hub: [-74, 40.7],
    centre: [-100, 50],
    badge: [-150, 44],
    cities: [
      [-74, 40.7], [-87.6, 41.9], [-105, 39.7], [-114, 51], [-84.4, 33.7], [-96.8, 32.8], [-97.1, 49.9],
      [-79.4, 43.7], [-150, 61.2], [-80.2, 25.8], [-114.4, 62.5], [-73.6, 46.5], [-93.3, 45], [-112, 33.4], [-122.3, 47.6],
    ],
  },
  {
    letter: "e",
    hub: [-0.1, 51.5],
    centre: [24, 54],
    badge: [-36, 50],
    cities: [
      [-0.1, 51.5], [13.4, 52.5], [2.35, 46.5], [-3.7, 40.4], [18, 59.3], [12.5, 42.5], [37.6, 55.8], [23.7, 38.5],
      [30.5, 50.5], [-6.3, 53.3], [25, 61.5], [49, 55.8], [21, 52.2], [10.7, 60.5], [16.4, 48.2],
    ],
  },
  {
    letter: "a",
    hub: [139.7, 35.7],
    centre: [100, 46],
    badge: [163, 42],
    cities: [
      [139.7, 35.7], [121.5, 31.2], [103.8, 1.3], [72.9, 19.1], [151.2, -33.9], [116.4, 39.9], [77.2, 28.6], [100.5, 13.8],
      [106.8, -6.2], [115.9, -32], [82.9, 55], [127, 37.6], [145, -37.8], [114.2, 22.3], [121, 14.6], [174.8, -36.8], [130, 62], [76.9, 43.2],
    ],
  },
  {
    letter: "l",
    hub: [-46.6, -23.5],
    centre: [-60, -10],
    badge: [-104, -14],
    cities: [
      [-46.6, -23.5], [-99.1, 19.4], [-58.4, -34.6], [-74.1, 4.7], [-77, -12], [-60, -3.1], [-70.7, -33.4], [-38.5, -8],
      [-47.9, -15.8], [-100.3, 26], [-66.9, 9.5], [-82.4, 22.5], [-65, -44], [-89, 15],
    ],
  },
  {
    letter: "m",
    hub: [55.3, 25.2],
    centre: [18, 8],
    badge: [-32, 20],
    cities: [
      [55.3, 25.2], [3.4, 6.5], [36.8, -1.3], [31.2, 30], [28, -26.2], [-7.6, 33], [15.3, -4.3], [44, 24], [-15, 14.7],
      [18.4, -33], [38.7, 9], [51.4, 34.5], [32.5, 15.6], [3, 27], [17, 20], [20, -15],
    ],
  },
];

/** Where the company's headquarters is: San Francisco. Planes leave from here. */
const HQ: LonLat = [-122.4, 37.8];

/** Places of the equipment and lifestyle visuals. */
const PLACES = {
  campus: [-97.7, 30.3] as LonLat,
  reactor: [134, -24] as LonLat,
  datacentre: [-19, 64.9] as LonLat,
  yacht: [72, -27] as LonLat,
  island: [-138, -22] as LonLat,
};

/** Undersea cables, as routes of places. Longitudes may run past 180 to cross the map's edge. */
const CABLES: LonLat[][] = [
  [[-74, 40.7], [-50, 42.5], [-25, 47], [-5.5, 50.1]],
  [[-118.2, 34], [-150, 30], [-180, 32], [-220.3, 35.7]],
  [[-38.5, -3.7], [-20, 0], [3.4, 6.5]],
  [[103.8, 1.3], [88, 6], [72.9, 19.1], [60, 18], [55.3, 25.2]],
];

/** A place in art pixels, as whole pixels. */
function at([lon, lat]: LonLat): { x: number; y: number } {
  const p = project(lon, lat);
  return { x: Math.floor(p.x), y: Math.floor(p.y) + MAP_TOP };
}

/** Like `at`, without wrapping the longitude, for routes that cross the map's edge. */
function atUnwrapped([lon, lat]: LonLat): { x: number; y: number } {
  return { x: ((lon + 169) / 360) * MAP_COLUMNS, y: project(lon, lat).y + MAP_TOP };
}

const wrapX = (x: number) => ((x % MAP_COLUMNS) + MAP_COLUMNS) % MAP_COLUMNS;

/** The pixels of a straight line, end points included. */
function linePixels(x0: number, y0: number, x1: number, y1: number): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + ((x1 - x0) * i) / steps);
    const y = Math.round(y0 + ((y1 - y0) * i) / steps);
    const last = points.at(-1);
    if (!last || last.x !== x || last.y !== y) points.push({ x, y });
  }
  return points;
}

/** The pixels of a ring (midpoint circle). */
function ringPixels(cx: number, cy: number, r: number): { x: number; y: number }[] {
  const points: { x: number; y: number }[] = [];
  let x = r;
  let y = 0;
  let err = 1 - r;
  while (x >= y) {
    for (const [dx, dy] of [[x, y], [y, x], [-y, x], [-x, y], [-x, -y], [-y, -x], [y, -x], [x, -y]] as const) {
      points.push({ x: cx + dx, y: cy + dy });
    }
    y++;
    if (err < 0) err += 2 * y + 1;
    else {
      x--;
      err += 2 * (y - x) + 1;
    }
  }
  return points;
}

/** A stable pseudo-random number per pixel, for texture. */
function noise(x: number, y: number): number {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 997;
}

const RGB: Record<string, [number, number, number]> = Object.fromEntries(
  Object.entries(PALETTE).map(([key, hex]) => [key, [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]]),
);

interface Cell {
  letter: MarketLetter | null;
  terrain: Terrain;
  /** Sea above (a north-facing coast) or below (a south-facing coast). */
  northCoast: boolean;
  southCoast: boolean;
  /** For sea: land right above it (the land's shadow) or beside it (shallows). */
  shadow: boolean;
  shallow: boolean;
  noise: number;
}

/** Colour of a land pixel of an opened market. */
function litColor(cell: Cell): PaletteKey {
  const n = cell.noise;
  switch (cell.terrain) {
    case "snow":
      return cell.southCoast ? "paper0" : n % 6 === 0 ? "paper1" : n % 13 === 0 ? "blue4" : "paper2";
    case "tundra":
      return cell.northCoast ? "green4" : cell.southCoast ? "green2" : n % 4 === 0 ? "green2" : "green3";
    case "desert":
      return cell.northCoast ? "gold3" : cell.southCoast ? "wood2" : n % 5 === 0 ? "gold2" : "wood3";
    case "mountain":
      return n % 6 === 0 ? "paper1" : n % 3 === 0 ? "wood2" : n % 3 === 1 ? "green1" : cell.northCoast ? "green3" : "green2";
    case "forest":
      return cell.northCoast ? "green2" : n % 4 === 0 ? "green0" : "green1";
    default:
      return cell.northCoast ? "green3" : cell.southCoast ? "green1" : n % 7 === 0 ? "green1" : n % 11 === 0 ? "green3" : "green2";
  }
}

/** Colour of a land pixel of a market not opened yet: the same land, in the night inks. */
function dimColor(cell: Cell): PaletteKey {
  const n = cell.noise;
  switch (cell.terrain) {
    case "snow":
      return cell.southCoast ? "ink4" : n % 6 === 0 ? "ink4" : "ink5";
    case "desert":
    case "mountain":
      return cell.southCoast ? "ink3" : n % 5 === 0 ? "ink3" : "ink4";
    case "forest":
      return n % 3 === 0 ? "ink2" : "ink3";
    default:
      return cell.northCoast ? "ink4" : cell.southCoast ? "ink2" : n % 7 === 0 ? "ink2" : "ink3";
  }
}

/**
 * The World stage's scene: a pixel-art world map. Each market is a region
 * of land, dim in night inks until opened, when its light spreads out from
 * its hub city. Offices appear as small towers in a market's cities, with a
 * count badge at sea. The market worked by hand gets a plane flying from
 * headquarters and a pulse at its hub. Infrastructure (a data centre, cables,
 * satellites, a reactor) and landmarks appear on and around the map.
 */
export function setupWorld({ root }: SceneContext): SceneUpdate<WorldSceneData> {
  const W = SCENE_WIDTH;

  // --- The land mask, read once. ---
  const cells: Cell[] = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    for (let col = 0; col < MAP_COLUMNS; col++) {
      const letter = landAt(col, row);
      const sea = (dx: number, dy: number) => !landAt((col + dx + MAP_COLUMNS) % MAP_COLUMNS, row + dy);
      cells.push({
        letter,
        terrain: letter ? terrainAt(col, row) : "grass",
        northCoast: !!letter && row > 0 && sea(0, -1),
        southCoast: !!letter && sea(0, 1),
        shadow: !letter && row > 0 && !sea(0, -1),
        shallow: !letter && (!sea(-1, 0) || !sea(1, 0) || !sea(0, 1) || (row > 0 && !sea(0, -1))),
        noise: noise(col, row),
      });
    }
  }

  // --- The sea: a wide fill so it also covers the letterbox, with a graticule. ---
  const sea = new Graphics();
  sea.rect(0, 0, W, SCENE_HEIGHT).fill(paletteColor("blue1"));
  for (const lat of [60, 30, 0, -30]) {
    const y = at([0, lat]).y;
    for (let x = 0; x < W; x += 2) sea.rect(x, y, 1, 1).fill(paletteColor(lat === 0 ? "blue2" : "blue0"));
  }
  for (let lon = -150; lon <= 180; lon += 30) {
    const x = at([lon, 0]).x;
    for (let y = 0; y < SCENE_HEIGHT; y += 2) sea.rect(x, y, 1, 1).fill(paletteColor("blue0"));
  }
  root.addChild(sea);

  const glints = new Graphics();
  root.addChild(glints);
  const glintSpots: { x: number; y: number; phase: number; speed: number }[] = [];
  for (let i = 0; glintSpots.length < 44 && i < 4000; i++) {
    const x = noise(i, 7) % W;
    const y = 2 + (noise(i, 13) % (SCENE_HEIGHT - 14));
    const row = y - MAP_TOP;
    const clear = (dx: number, dy: number) => !landAt((x + dx + W) % W, row + dy);
    if (row >= -1 && row <= MAP_ROWS && !(clear(0, 0) && clear(1, 0) && clear(-1, 0) && clear(0, 1) && clear(0, -1) && clear(2, 0))) continue;
    glintSpots.push({ x, y, phase: (noise(i, 3) % 100) / 16, speed: 0.6 + (noise(i, 5) % 50) / 60 });
  }

  // --- Antarctica: a strip of ice along the bottom. ---
  const ice = new Graphics();
  for (let x = 0; x < W; x++) {
    const top = 104 + Math.round(1.4 * Math.sin(x * 0.23) + 1.6 * Math.sin(x * 0.071 + 1));
    ice.rect(x, top - 1, 1, 1).fill(paletteColor("blue2"));
    ice.rect(x, top, 1, 1).fill(paletteColor("paper2"));
    ice.rect(x, top + 1, 1, SCENE_HEIGHT - top - 1).fill(paletteColor("paper1"));
    if (noise(x, 1) % 5 === 0) ice.rect(x, top + 2 + (noise(x, 2) % 4), 1, 1).fill(paletteColor("paper0"));
  }
  root.addChild(ice);
  // A frame around the map, like a chart pinned to the boardroom wall.
  const frameLine = new Graphics();
  frameLine.rect(-2, -2, W + 4, 1).fill(paletteColor("ink0")).rect(-2, SCENE_HEIGHT + 1, W + 4, 1).fill(paletteColor("ink0"));
  frameLine.rect(-2, -2, 1, SCENE_HEIGHT + 4).fill(paletteColor("ink0")).rect(W + 1, -2, 1, SCENE_HEIGHT + 4).fill(paletteColor("ink0"));
  frameLine.rect(-1, -1, W + 2, 1).fill(paletteColor("gold1")).rect(-1, SCENE_HEIGHT, W + 2, 1).fill(paletteColor("gold1"));
  frameLine.rect(-1, -1, 1, SCENE_HEIGHT + 2).fill(paletteColor("gold1")).rect(W, -1, 1, SCENE_HEIGHT + 2).fill(paletteColor("gold1"));
  root.addChild(frameLine);
  for (const [x, y] of [[121, 101], [125, 102], [36, 101]] as const) root.addChild(makeSprite(S.PENGUIN, x, y));

  // --- The land, painted into a canvas texture whenever it changes. ---
  const canvas = document.createElement("canvas");
  canvas.width = MAP_COLUMNS;
  canvas.height = MAP_ROWS;
  const context = canvas.getContext("2d");
  const image = context?.createImageData(MAP_COLUMNS, MAP_ROWS);
  const landTexture = Texture.from(canvas, true);
  landTexture.source.scaleMode = "nearest";
  const land = new Sprite(landTexture);
  land.position.set(0, MAP_TOP);
  root.addChild(land);

  const hubs = MARKETS.map((market) => at(market.hub));
  const hq = at(HQ);

  /** Paints the land: `light(i)` is how far the light has spread from market i's hub, in pixels. */
  function paintLand(light: number[], gilded: boolean) {
    if (!context || !image) return;
    const data = image.data;
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLUMNS; col++) {
        const i = row * MAP_COLUMNS + col;
        const cell = cells[i]!;
        let key: PaletteKey | null = null;
        if (cell.letter) {
          const m = MARKETS.findIndex((market) => market.letter === cell.letter);
          const hub = hubs[m]!;
          const reach = light[m] ?? 0;
          const distance = Math.hypot(col - hub.x, row + MAP_TOP - hub.y);
          if (distance <= reach - 2.5) key = litColor(cell);
          else if (distance <= reach) key = "gold4";
          else key = dimColor(cell);
        } else if (cell.shadow) key = "blue0";
        else if (cell.shallow) key = gilded ? "gold2" : "blue2";
        const o = i * 4;
        if (!key) {
          data[o + 3] = 0;
          continue;
        }
        const [r, g, b] = RGB[key]!;
        data[o] = r;
        data[o + 1] = g;
        data[o + 2] = b;
        data[o + 3] = 255;
      }
    }
    context.putImageData(image, 0, 0);
    landTexture.source.update();
  }

  // --- Sea life. ---
  const ships = [
    { sprite: makeSprite(S.SHIP), route: [at([-68, 36]), at([-40, 39]), at([-14, 44])], speed: 1.3, offset: 0 },
    { sprite: makeSprite(S.SHIP), route: [at([62, 10]), at([80, 2]), at([95, 3])], speed: 1.1, offset: 9 },
    { sprite: makeSprite(S.SHIP), route: [at([-160, 12]), at([-130, 8]), at([-100, 4])], speed: 1, offset: 20 },
  ];
  const shipFlipped = mirrorSprite(S.SHIP);
  const shipTextures = { right: ships[0]!.sprite.texture, left: makeSprite(shipFlipped).texture };
  for (const ship of ships) root.addChild(ship.sprite);
  const whale = makeSprite(S.WHALE);
  const whaleDiving = makeSprite(S.WHALE_DIVING);
  const whaleAt = at([-112, -46]);
  whale.position.set(whaleAt.x, whaleAt.y);
  whaleDiving.position.set(whaleAt.x, whaleAt.y);
  root.addChild(whale, whaleDiving);

  // --- Infrastructure. ---
  const cables = new Graphics();
  const cablePaths = CABLES.map((route) => {
    const points = route.map(atUnwrapped);
    const pixels: { x: number; y: number }[] = [];
    points.slice(1).forEach((p, i) => {
      const from = points[i]!;
      pixels.push(...linePixels(Math.round(from.x), Math.round(from.y), Math.round(p.x), Math.round(p.y)));
    });
    return pixels.map((p) => ({ x: wrapX(p.x), y: p.y }));
  });
  cablePaths.forEach((path) =>
    path.forEach((p, i) => {
      if (!landAt(p.x, p.y - MAP_TOP)) cables.rect(p.x, p.y, 1, 1).fill(paletteColor(i % 2 === 0 ? "blue3" : "blue0"));
    }),
  );
  const packets = new Graphics();
  root.addChild(cables, packets);

  const reactorAt = at(PLACES.reactor);
  const reactor = makeSprite(S.REACTOR, reactorAt.x - 4, reactorAt.y - 7);
  const steam = new Graphics();
  const dcAt = at(PLACES.datacentre);
  const dataCentre = makeSprite(S.DATA_CENTRE, dcAt.x - 4, dcAt.y - 4);
  const dataCentreBlink = makeSprite(S.DATA_CENTRE_BLINK, dcAt.x - 4, dcAt.y - 4);

  // --- Landmarks. ---
  const hqPin = makeSprite(S.HQ_PIN, hq.x - 2, hq.y - 2);
  const tower = makeSprite(S.GLASS_TOWER, hq.x - 3, hq.y - 11);
  const campusAt = at(PLACES.campus);
  const campus = makeSprite(S.CAMPUS, campusAt.x - 3, campusAt.y - 5);
  const yachtAt = at(PLACES.yacht);
  const yacht = makeSprite(S.YACHT, yachtAt.x - 6, yachtAt.y - 3);
  const islandAt = at(PLACES.island);
  const island = makeSprite(S.ISLAND, islandAt.x - 6, islandAt.y - 4);
  const crown = makeSprite(S.CROWN, Math.round(W / 2) - 7, 2);
  root.addChild(reactor, steam, dataCentre, dataCentreBlink, campus, yacht, island);

  // --- Offices, badges and locks. ---
  const reserved = [
    { x: hq.x - 3, y: hq.y - 11, w: 7, h: 12 },
    { x: campusAt.x - 3, y: campusAt.y - 5, w: 11, h: 7 },
    { x: reactorAt.x - 4, y: reactorAt.y - 7, w: 9, h: 8 },
  ];
  /** Top-left corners of each market's office markers, in the order they open. */
  const officeSpots = MARKETS.map((market) => {
    const spots: { x: number; y: number }[] = [];
    for (const city of market.cities) {
      const p = at(city);
      const spot = { x: p.x - 1, y: p.y - 3 };
      if (landAt(p.x, p.y - MAP_TOP) !== market.letter) continue;
      const clash = (o: { x: number; y: number; w: number; h: number }) =>
        spot.x < o.x + o.w + 1 && spot.x + 3 > o.x - 1 && spot.y < o.y + o.h + 1 && spot.y + 4 > o.y - 1;
      if (reserved.some(clash) || spots.some((s) => clash({ ...s, w: 3, h: 4 }))) continue;
      spots.push(spot);
      if (spots.length === MARKERS_PER_MARKET) break;
    }
    return spots;
  });
  const offices = new Container();
  const badges = new Container();
  const locks = new Container();
  root.addChild(offices, locks);

  const activity = new Graphics();
  const plane = new Sprite();
  const planeRight = makeSprite(S.PLANE).texture;
  const planeLeft = makeSprite(mirrorSprite(S.PLANE)).texture;
  root.addChild(activity, hqPin, tower, plane, badges);

  const satellites = [0, 1, 2].map(() => makeSprite(S.SATELLITE));
  root.addChild(...satellites, crown);

  // --- Per-frame state. ---
  let drawnLand = "";
  let drawnPieces = "";
  const openedAt: (number | null)[] = MARKETS.map(() => null);
  let firstFrame = true;

  return (data, frame) => {
    const t = frame.seconds;
    const still = data.reducedMotion;
    const owned = new Set(data.owned);

    // Light up markets: one opened while watching spreads out from its hub.
    const light = MARKETS.map((_, i) => {
      const market = data.markets[i];
      if (!market?.unlocked) {
        openedAt[i] = null;
        return 0;
      }
      if (openedAt[i] === null) openedAt[i] = firstFrame || still ? -Infinity : t;
      return (t - openedAt[i]!) * SWEEP_SPEED;
    });
    firstFrame = false;
    const lightKey = light.map((reach) => (reach > 260 ? "lit" : Math.floor(reach))).join(",") + (owned.has("too-big") ? "|gold" : "");
    if (lightKey !== drawnLand) {
      drawnLand = lightKey;
      paintLand(light, owned.has("too-big"));
    }

    // Offices, badges, locks and owned pieces: rebuilt when they change.
    const piecesKey = `${data.markets.map((m) => `${m.unlocked ? 1 : 0}:${m.offices}`).join(",")}|${data.owned.join(",")}`;
    if (piecesKey !== drawnPieces) {
      drawnPieces = piecesKey;
      offices.removeChildren().forEach((child) => child.destroy());
      badges.removeChildren().forEach((child) => child.destroy());
      locks.removeChildren().forEach((child) => child.destroy());
      MARKETS.forEach((place, i) => {
        const market = data.markets[i];
        if (!market) return;
        if (!market.unlocked) {
          const c = at(place.centre);
          locks.addChild(makeSprite(S.LOCK, c.x - 2, c.y - 4));
          return;
        }
        const spots = officeSpots[i]!;
        for (let k = 0; k < Math.min(market.offices, spots.length); k++) offices.addChild(makeSprite(S.OFFICE, spots[k]!.x, spots[k]!.y));
        if (market.offices > 0) badges.addChild(makeBadge(market.offices, at(place.badge)));
      });
      reactor.visible = owned.has("reactor");
      steam.visible = reactor.visible;
      cables.visible = owned.has("cables");
      packets.visible = cables.visible;
      for (const sat of satellites) sat.visible = owned.has("satellites");
      hqPin.visible = !owned.has("hq");
      tower.visible = owned.has("hq");
      campus.visible = owned.has("campus");
      yacht.visible = owned.has("yacht");
      island.visible = owned.has("island");
      crown.visible = owned.has("too-big");
    }
    const dcOwned = owned.has("datacentre");
    const blink = !still && Math.floor(t * 2) % 2 === 0;
    dataCentre.visible = dcOwned && !blink;
    dataCentreBlink.visible = dcOwned && blink;

    // The sea: glints, ships and a whale.
    glints.clear();
    if (!still) {
      for (const g of glintSpots) {
        const v = Math.sin(t * g.speed + g.phase);
        if (v > 0.8) glints.rect(g.x, g.y, 2, 1).fill(paletteColor(v > 0.95 ? "blue4" : "blue3"));
      }
    }
    for (const ship of ships) {
      const route = ship.route;
      const lengths = route.slice(1).map((p, i) => Math.hypot(p.x - route[i]!.x, p.y - route[i]!.y));
      const total = lengths.reduce((a, b) => a + b, 0);
      const travelled = still ? total * 0.4 : (t * ship.speed + ship.offset) % (total * 2);
      const forward = travelled <= total;
      let d = forward ? travelled : total * 2 - travelled;
      let seg = 0;
      while (seg < lengths.length - 1 && d > lengths[seg]!) d -= lengths[seg++]!;
      const a = route[seg]!;
      const b = route[seg + 1]!;
      const f = Math.min(1, d / (lengths[seg] || 1));
      const goingRight = forward === b.x >= a.x;
      ship.sprite.texture = goingRight ? shipTextures.right : shipTextures.left;
      ship.sprite.position.set(Math.round(a.x + (b.x - a.x) * f) - 3, Math.round(a.y + (b.y - a.y) * f) - 3);
    }
    const whaleCycle = still ? 1 : t % 11;
    whale.visible = whaleCycle < 3.5;
    whaleDiving.visible = whaleCycle >= 3.5 && whaleCycle < 4.6;

    // Infrastructure that moves.
    packets.clear();
    if (cables.visible && !still) {
      cablePaths.forEach((path, i) => {
        for (const offset of [0, Math.floor(path.length / 2)]) {
          const p = path[(Math.floor(t * 14) + offset + i * 7) % path.length]!;
          if (!landAt(p.x, p.y - MAP_TOP)) packets.rect(p.x, p.y, 1, 1).fill(paletteColor("gold4"));
        }
      });
    }
    steam.clear();
    if (steam.visible) {
      for (let k = 0; k < 3; k++) {
        const rise = still ? k * 2 : (t * 3 + k * 2) % 6;
        steam.rect(reactorAt.x - 1 + (k % 2), reactorAt.y - 9 - Math.floor(rise), 2 - (rise > 4 ? 1 : 0), 1).fill(paletteColor(rise > 4 ? "paper0" : "paper2"));
      }
    }
    if (owned.has("satellites")) {
      satellites.forEach((sat, k) => {
        const x = still ? 20 + k * 60 : (t * (3 + k) + k * 70) % (W - 7);
        sat.position.set(Math.round(x), Math.round(4 + k * 3 + Math.sin(t * 0.7 + k) * (still ? 0 : 1.5)));
      });
    }
    yacht.y = yachtAt.y - 3 + (!still && Math.floor(t * 1.5) % 2 === 0 ? 1 : 0);
    crown.y = 2 + (!still && Math.floor(t * 1.2) % 2 === 0 ? 1 : 0);

    // The market worked by hand: a plane from headquarters, and a pulse at its hub.
    activity.clear();
    plane.visible = false;
    const worked = data.markets.findIndex((m) => m.working);
    if (worked >= 0) {
      const target = hubs[worked]!;
      const market = data.markets[worked]!;
      let dx = target.x - hq.x;
      if (Math.abs(dx) > W / 2) dx -= Math.sign(dx) * W;
      const dy = target.y - hq.y;
      const arc = Math.min(14, Math.abs(dx) * 0.18 + 4);
      const pointAt = (s: number) => ({ x: hq.x + dx * s, y: hq.y + dy * s - Math.sin(Math.PI * s) * arc });
      const steps = Math.max(8, Math.ceil(Math.hypot(dx, dy) + arc));
      for (let k = 1; k < steps; k++) {
        const s = k / steps;
        const p = pointAt(s);
        const done = s <= market.progress;
        if (done ? k % 2 === 0 : k % 3 === 0) activity.rect(wrapX(Math.round(p.x)), Math.round(p.y), 1, 1).fill(paletteColor(done ? "paper2" : "blue3"));
      }
      const p = pointAt(market.progress);
      plane.texture = dx >= 0 ? planeRight : planeLeft;
      plane.position.set(wrapX(Math.round(p.x)) - 3, Math.round(p.y) - 2);
      plane.visible = true;
      const radii = still ? [4] : [((t * 9) % 9) + 2, ((t * 9 + 4.5) % 9) + 2];
      for (const r of radii) {
        for (const q of ringPixels(target.x, target.y, Math.round(r))) activity.rect(q.x, q.y, 1, 1).fill(paletteColor(r < 6 ? "gold4" : "gold2"));
      }
      activity.rect(target.x - 1, target.y - 1, 3, 3).fill(paletteColor("gold3"));
      activity.rect(target.x, target.y, 1, 1).fill(paletteColor("paper2"));
    }
  };
}

/** A plate at sea with an office and the market's office count. */
function makeBadge(count: number, centre: { x: number; y: number }): Container {
  const badge = new Container();
  const digits = String(Math.min(count, 999)).split("").map(Number);
  const width = 3 + 1 + digits.length * 4 + (count > 999 ? 4 : 0) + 3;
  const plate = new Graphics();
  plate.rect(0, 0, width, 8).fill(paletteColor("ink0"));
  plate.rect(1, 1, width - 2, 6).fill(paletteColor("ink2"));
  plate.rect(1, 1, width - 2, 1).fill(paletteColor("ink4"));
  badge.addChild(plate);
  badge.addChild(makeSprite(S.OFFICE, 2, 2));
  digits.forEach((digit, i) => badge.addChild(makeSprite(S.DIGITS[digit]!, 6 + i * 4, 2)));
  if (count > 999) badge.addChild(makeSprite(S.PLUS, 6 + digits.length * 4, 2));
  badge.position.set(Math.round(centre.x - width / 2), centre.y - 4);
  return badge;
}

