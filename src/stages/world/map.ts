/**
 * The World stage's map as pixel data: a flat world map in the Miller
 * projection, 176 art pixels wide (about two degrees of longitude per pixel),
 * from 80°N to 56°S, cut through the Bering Strait so the Americas sit on the
 * left and Asia and Oceania on the right.
 *
 * Each character of `LAND` is one art pixel: "." is sea, a letter is land
 * and names the market it belongs to (see `MARKET_LETTERS`). The mask was
 * rasterised from hand-placed coastline points and then checked by eye;
 * edit it here to fix a coast.
 */

export const MAP_COLUMNS = 176;
/** Rows of the land mask. */
export const MAP_ROWS = 82;

/** Which market each land letter belongs to, in the World stage's gig order. */
export const MARKET_LETTERS = ["n", "e", "a", "l", "m"] as const;
export type MarketLetter = (typeof MARKET_LETTERS)[number];

// prettier-ignore
export const LAND: readonly string[] = [
  "....................................nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn................eeeee.................................................................................",
  "....................................nnnnnnnnnn.nnnnnnnnnnnnnnnnnnnnnnnnnnn..............eeeeeee.................................................................................",
  ".....................................nnnnnnnn..nnnnnnnnnnnnnnnnnnnnnnnnnnn...............eeeee..................................................................................",
  "......................................nnnnnnn....nnnnnnnnnnnnnnnnnnnnnnnnn................e.......................e.................aaaa........................................",
  "..........................nnnnn......nnnnnnn.........nnnnnnnnnnnnnnnnnnnn......................................eee.............aaaaaaaaaa.......................................",
  "...........................nnn........nnnnn............nnnnnnnnnnnnnnnnnn.....................................ee.............aaaaaaaaaaaaa......................................",
  "......................nnnn................nn...........nnnnnnnnnnnnnnnnnn.....................................ee..........aaaaaaaaaaaaaaaa......................................",
  ".....................nnnnnnnnnn.........nnnnnn.........nnnnnnnnnnnnnnnnn.....................................ee.....aa..aaaaaaaaaaaaaaaaaaaaaaaaa......a........................",
  "......................nnnnnnnnnn........nnnnnnnn........nnnnnnnnnnnnnnnn....................................ee......aa.aaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaaaaa....................",
  "....nnnnnnn..............nnnnnnnn...nn...nnnnnnnn.......nnnnnnnnnnnnnnnn......................eee..................aaa.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.................",
  "..nnnnnnnnnnnnnn.nnnnnn...nnnnnnn...nn......nnnnnn.......nnnnnnnnnnnnnn....................eeeeeeeee............aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa......",
  ".nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn..nnnnn.n.....nnnnn......nnnnnnnnnnn......................eeeeeeeeeeee..e..eeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa....",
  ".nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn....nnnnnn.....nnnnnnnnn.......................eeeeeeeeeeeeee.eeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa..",
  ".nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn....nnnnnnn.....nnnnnnnn......eeeee............eeeeeeeeeeee...eeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.",
  "...nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn......nnnnnnn......nnnnn........eeee............eeeeee.eeeeee.eeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...a..",
  "..nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn..........nnn.......nnnnn.......................eeeeee.eeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa......",
  "..nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.......nnn...........nnn.......................eeeeee..eeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........",
  "..nnnnnnn..nnnnnnnnnnnnnnnnnnnnnnnnnn.......nnnnn............n.......................eeeeee..eeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.aaaaaa..........",
  ".....nnn.......nnnnnnnnnnnnnnnnnnnnnn........nnnnnnn.................................eeeeeee..eeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........aaa.............",
  ".....nn..........nnnnnnnnnnnnnnnnnnnn........nnnnnnn............................e.......eee..eeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........aaa..............",
  "...nnn............nnnnnnnnnnnnnnnnnnnnnn.....nnnnnnnn...........................ee.....e.e...eeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa........aaa..............",
  "...................nnnnnnnnnnnnnnnnnnnnnnnn.nnnnnnnnnn........................eeee.....e...eeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.........aaa..............",
  "....................nnnnnnnnnnnnnnnnnnnnnnn.nnnnnnnnnnn.......................ee.ee..eeeeeeeeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.a......aa...............",
  "....................nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.......................e.eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa......a................",
  ".....................nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.n........................e..eeeeeeeeeeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.......................",
  "......................nnnnnnnnnnnnnnnnnnnnnnnnnnnnn...nnn........................eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.a.......................",
  "......................nnnnnnnnnnnnnnnnnnnnnnnnnnnnnn...nn........................eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa..a.......................",
  "......................nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn.............................eeeeeeeeeeeeeee..eeeeeee..eeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa..........................",
  "......................nnnnnnnnnnnnnnnnnnnnnnnnnnn..............................e.eeeee.ee.eeeeee......eeee..eeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa..aa.......................",
  "......................nnnnnnnnnnnnnnnnnnnnnnnnnn..............................eeeeee...eee..eeee...m...eee..eeeeaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa....aa.......................",
  "......................nnnnnnnnnnnnnnnnnnnnnnnnn...............................eeeee....e..e.ee.mmmmmmmmmmmm..mmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.....a........................",
  "......................nnnnnnnnnnnnnnnnnnnnnnnn................................eeeee.......e..e..mmmmmmmmmmm..mmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaa...aa.....a........................",
  ".......................nnnnnnnnnnnnnnnnnnnnnnn.................................eee.mmmmm.e...e..mmmmmmmmmmmmmmmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaaa..aa...aaa........................",
  ".......................nnnnnnnnnnnnnnnnnnnnnn..................................mmmmmmmmm......e...m.mmmmmmmmmmmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaa....a.aaaa.........................",
  ".........................nnnnnnnnnnnnnnnnnnn..................................mmmmmmmmmmm...........mmmmmmmmmmmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaa.....aa............................",
  "..........................nnnnnnnnnnnnnnnnn...................................mmmmmmmmmmmmm.mmmm..mmmmmmmmmmmmmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaaa..................................",
  "..........................l.lllllllnnnn...n...................................mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaaa..................................",
  "...........................l.llllll.......n.................................mmmmmmmmmmmmmmmmmmmmmmm.mmmmmmm.mmmmmmaaaaaaaaaaaaaaaaaaaaaaaaaaaa..................................",
  ".............................llllll........................................mmmmmmmmmmmmmmmmmmmmmmmmm.mmmmmmm..mmmmaaaaaaaaaaaaaaaaaaaaaaaaaaa...................................",
  "..............................lllll........................................mmmmmmmmmmmmmmmmmmmmmmmmm.mmmmmmmmmm.....aaaaaaaaaaaaaaaaaaaaaaaa.a..................................",
  "...............................llll........ll.............................mmmmmmmmmmmmmmmmmmmmmmmmmmm.mmmmmmmmmm.....aaaaaaaaaaaaaaaaaaaaa......................................",
  "......n........................lllll..ll.....l.l...........................mmmmmmmmmmmmmmmmmmmmmmmmmm.mmmmmmmmm.......aaaaaaa...aaaaaaa.a.......................................",
  "................................llllllll....l..l..l........................mmmmmmmmmmmmmmmmmmmmmmmmmm..mmmmmmm........aaaaa......aaaaaa......a..................................",
  "...................................llllll.................................mmmmmmmmmmmmmmmmmmmmmmmmmmmm.mmmmm...........aaa........aaaaaa.....aa.................................",
  "......................................llll................................mmmmmmmmmmmmmmmmmmmmmmmmmmmmm.mm.............aaa........aaaaaa........................................",
  "........................................ll.....l...........................mmmmmmmmmmmmmmmmmmmmmmmmmmmmm...............aaa..........aaaa........................................",
  ".........................................l...llllllll.......................mmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmm............aa............a.......a.................................",
  "...........................................lllllllllll.......................mmmmmmmmmmmmmmmmmmmmmmmmmmmmmm...............a........a...........aa...............................",
  ".............................................lllllllllll......................mmmmm..mmmmmmmmmmmmmmmmmmmmmm........................a.......a....................................",
  "............................................llllllllllllll.............................mmmmmmmmmmmmmmmmmmm........................a.a.....aa....................................",
  "............................................llllllllllllll.............................mmmmmmmmmmmmmmmmmm..........................a....aaaa....................................",
  "...........................................llllllllllllllll............................mmmmmmmmmmmmmmmmm...........................aa...aaaa.aa.................................",
  "...........................................llllllllllllllllll...........................mmmmmmmmmmmmmmm.............................aa..aaaa.a.....aaaa.........................",
  "...........................................lllllllllllllllllllll........................mmmmmmmmmmmmmm...............................aa......a......aaaaaa......................",
  "...........................................lllllllllllllllllllllll.......................mmmmmmmmmmmmm................................aaa.............aaaaa.....................",
  "............................................llllllllllllllllllllll.......................mmmmmmmmmmmmm...................................a.............aa.a.....................",
  "............................................lllllllllllllllllllll........................mmmmmmmmmmmmm.........................................a................................",
  ".............................................lllllllllllllllllll.........................mmmmmmmmmmmmmm............................................aa...a.......................",
  "..............................................llllllllllllllllll........................mmmmmmmmmmmmmmm...m.....................................a.aaa...aa......................",
  "...............................................lllllllllllllllll........................mmmmmmmmmmmmmm..mmm....................................aaaaaaa.aaa......................",
  "................................................lllllllllllllll..........................mmmmmmmmmmmm...mmm...................................aaaaaaaaaaaa......................",
  "................................................lllllllllllllll..........................mmmmmmmmmmm....mmm.................................aaaaaaaaaaaaaaa.....................",
  "................................................llllllllllllll............................mmmmmmmmmm....mm................................aaaaaaaaaaaaaaaaaa....................",
  "................................................llllllllllll..............................mmmmmmmmmm....mm................................aaaaaaaaaaaaaaaaaaa...................",
  "................................................lllllllllll...............................mmmmmmmmm.......................................aaaaaaaaaaaaaaaaaaaa..................",
  "................................................lllllllllll...............................mmmmmmmmm........................................aaaaaaaaaaaaaaaaaaa..................",
  "................................................llllllllll.................................mmmmmmm.........................................aaaaaaaaaaaaaaaaaaa..................",
  "................................................lllllllll..................................mmmmmm..........................................aaaaaa..aaaaaaaaaa...................",
  "...............................................llllllllll...................................mmmm...........................................aaa......aaaaaaaaa...................",
  "...............................................llllllll...............................................................................................aaaaaa....................",
  "...............................................llllllll................................................................................................aaaaa............a.......",
  "...............................................llllll...................................................................................................................aa......",
  "...............................................lllll......................................................................................................a.............a.......",
  "..............................................lllll.......................................................................................................a...........aa........",
  "..............................................lllll..................................................................................................................aa.........",
  "..............................................llll..................................................................................................................aa..........",
  "..............................................llll..............................................................................................................................",
  "..............................................llll..............................................................................................................................",
  "..............................................lll...............................................................................................................................",
  "..............................................lll....l..........................................................................................................................",
  "...............................................ll...............................................................................................................................",
  "................................................ll..............................................................................................................................",];

/** The longitude at the map's left edge. */
const WEST_EDGE = -169;
const NORTH_EDGE = 80;
const PIXELS_PER_RADIAN = MAP_COLUMNS / (2 * Math.PI);

function miller(latitude: number): number {
  return 1.25 * Math.log(Math.tan(Math.PI / 4 + (0.4 * latitude * Math.PI) / 180));
}

function inverseMiller(y: number): number {
  return ((Math.atan(Math.exp(y / 1.25)) - Math.PI / 4) / 0.4) * (180 / Math.PI);
}

const TOP = miller(NORTH_EDGE);

/** Where a place falls on the land mask, in mask pixels (column, row). */
export function project(longitude: number, latitude: number): { x: number; y: number } {
  const lon = (((longitude - WEST_EDGE) % 360) + 360) % 360;
  return { x: (lon / 360) * MAP_COLUMNS, y: (TOP - miller(latitude)) * PIXELS_PER_RADIAN };
}

/** The longitude and latitude at the centre of a mask pixel. */
export function unproject(column: number, row: number): { longitude: number; latitude: number } {
  const longitude = WEST_EDGE + ((column + 0.5) / MAP_COLUMNS) * 360;
  return { longitude: longitude > 180 ? longitude - 360 : longitude, latitude: inverseMiller(TOP - (row + 0.5) / PIXELS_PER_RADIAN) };
}

/** The market letter at a mask pixel, or null for sea and outside the map. */
export function landAt(column: number, row: number): MarketLetter | null {
  const char = LAND[row]?.[column];
  return char && char !== "." ? (char as MarketLetter) : null;
}

export type Terrain = "grass" | "forest" | "desert" | "snow" | "tundra" | "mountain";

type Box = [west: number, east: number, south: number, north: number];
const inBox = (lon: number, lat: number, [w, e, s, n]: Box) => lon >= w && lon <= e && lat >= s && lat <= n;

const DESERTS: Box[] = [
  [-17, 33, 16, 31], // Sahara
  [35, 58, 15, 31], // Arabia
  [52, 70, 25, 32], // Iran
  [116, 140, -31, -20], // Australian outback
  [88, 112, 38, 46], // Gobi
  [-118, -106, 31, 38], // Mojave and Sonora
  [14, 25, -27, -19], // Kalahari
  [55, 68, 38, 45], // Karakum
];
const FORESTS: Box[] = [
  [-76, -48, -13, 5], // Amazon
  [9, 30, -5, 5], // Congo
  [95, 150, -9, 8], // Indonesia and New Guinea
  [-95, -60, 46, 55], // Canadian shield
  [60, 140, 55, 64], // Taiga
  [-128, -115, 42, 58], // Pacific north-west
];
const MOUNTAINS: Box[] = [
  [-120, -106, 37, 55], // Rockies
  [72, 100, 28, 36], // Himalayas
  [5, 15, 45, 47.5], // Alps
];

/** What a land pixel looks like, from where it is. */
export function terrainAt(column: number, row: number): Terrain {
  const { longitude: lon, latitude: lat } = unproject(column, row);
  // Greenland and the high Arctic are ice.
  if (lat > 71 || (lon > -73 && lon < -12 && lat > 59.5)) return "snow";
  if (lat > 64) return "tundra";
  if (lon > -76 && lon < -66 && lat < -18 && lat > -52) return "mountain"; // Andes
  if (MOUNTAINS.some((box) => inBox(lon, lat, box))) return "mountain";
  if (DESERTS.some((box) => inBox(lon, lat, box))) return "desert";
  if (FORESTS.some((box) => inBox(lon, lat, box))) return "forest";
  return "grass";
}
