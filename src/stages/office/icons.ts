import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** The Office stage's emblem: an office building. */
export const emblem: PixelSprite = {
  rows: [
    "................",
    "....00000000....",
    "....05555550....",
    "....05c5c5c0....",
    "....05555550....",
    "..000c5c5c5000..",
    "..0555555555550.",
    "..05c5c5c5c5c50.",
    "..0555555555550.",
    "..05c5c5c5c5c50.",
    "..0555555555550.",
    "..05c5c5ww5c5c50",
    "..055555ww555550",
    "..05555www555550",
    "..00000000000000",
    "................",
  ],
};

/** Contract gigs. */
const pilot: PixelSprite = {
  // A paper plane on a test flight.
  rows: [
    "................",
    "............000.",
    "..........00990.",
    "........00999 0.",
    "......00999990..",
    "....00999999 0..",
    "..00999999990...",
    ".0888889999 0...",
    "..00888 8890....",
    "....0088 80.....",
    ".....0.0880.....",
    "....0...00......",
    "...0............",
    "..0.............",
    ".0..............",
    "................",
  ].map((row) => row.replace(/ /g, "9")),
};

const seats: PixelSprite = {
  // Three seat licences: little people on badges.
  rows: [
    "................",
    ".....000........",
    "....0ccc0.......",
    "....0ccc0..000..",
    ".000.000..0ggg0.",
    "0bbb0.0...0ggg0.",
    "0bbb0000000000..",
    ".0000ccccc0ggg0.",
    "0bbb0ccccc0ggg0.",
    "0bbb0ccccc0ggg0.",
    "0BBB0CCCCC0GGG0.",
    ".000.00000.000..",
    "................",
    "..0000000000000.",
    "..0999999999990.",
    "..0000000000000.",
  ],
};

const integration: PixelSprite = {
  // A plug about to meet its socket.
  rows: [
    "................",
    "..0.0...........",
    "..0.0.....00000.",
    ".00000...0555550",
    ".05550...0500050",
    ".05550...0555550",
    ".05550...0500050",
    "..050....0555550",
    "..050.....00000.",
    "..050.......0...",
    "...0........0...",
    "...00.......0...",
    "....00.....00...",
    ".....000000.....",
    "................",
    "................",
  ],
};

const enterprise: PixelSprite = {
  // A briefcase full of procurement forms.
  rows: [
    "................",
    "................",
    ".....000000.....",
    ".....0....0.....",
    "..000000000000..",
    ".0wwwwwwwwwwww0.",
    ".0wwwwwwwwwwww0.",
    ".0WWWWWyyWWWWW0.",
    ".0000000yy00000.",
    ".0wwwwwwwwwwww0.",
    ".0wwwwwwwwwwww0.",
    ".0WWWWWWWWWWWW0.",
    ".0WWWWWWWWWWWW0.",
    "..000000000000..",
    "................",
    "................",
  ],
};

const government: PixelSprite = {
  // A columned government building.
  rows: [
    ".......00.......",
    "......0990......",
    ".....099990.....",
    "...0099999900...",
    ".00999999999900.",
    "0000000000000000",
    ".09909909909990.",
    ".0890890890890..",
    ".0890890890890..",
    ".0890890890890..",
    ".0890890890890..",
    ".0890890890890..",
    "0000000000000000",
    "0999999999999990",
    "0888888888888880",
    "0000000000000000",
  ],
};

/** Capabilities (skills). */
const salesPlaybook: PixelSprite = {
  // A playbook with a dollar sign on the cover.
  rows: [
    "................",
    "...00000000000..",
    "..0rrrrrrrrrr0..",
    "..0rrrrr0rrrr09.",
    "..0rrr00000rr09.",
    "..0rr0r0rrrrr09.",
    "..0rrr000rrrr09.",
    "..0rrrrr0r0rr09.",
    "..0rr00000rrr09.",
    "..0rrrrr0rrrr09.",
    "..0RRRRRRRRRR09.",
    "..0RRRRRRRRRR09.",
    "..0000000000009.",
    "...09999999999..",
    "....0000000000..",
    "................",
  ],
};

const brand: PixelSprite = {
  // A megaphone, for posting about yourself.
  rows: [
    "................",
    "...........00...",
    "..........0y0.0.",
    ".........0yy0..0",
    "........0yyy0...",
    "..0000000yyy0.00",
    ".0999990yyyy0...",
    ".0988880yyyy0...",
    ".0988880yyyy0.00",
    ".0000000yyyy0...",
    "...0r0..0yyy0..0",
    "...0r0...0yy0.0.",
    "...0r0....0y0...",
    "...000.....00...",
    "................",
    "................",
  ],
};

const engineering: PixelSprite = {
  // Code on a screen: angle brackets and a slash.
  rows: [
    "................",
    ".00000000000000.",
    ".01111111111110.",
    ".01111111131110.",
    ".011g1111131110.",
    ".01g11111311g10.",
    ".0g111113111g10.",
    ".01g1111311g110.",
    ".011g113111g110.",
    ".01111131111110.",
    ".01111111111110.",
    ".00000000000000.",
    "......0550......",
    "....00555500....",
    "....00000000....",
    "................",
  ],
};

const compliance: PixelSprite = {
  // A shield with a tick: certified, apparently.
  rows: [
    "................",
    "..000000000000..",
    "..0bbbbbbbbbb0..",
    "..0bbbbbbbbbb0..",
    "..0bbbbbbbb9b0..",
    "..0bbbbbbb99b0..",
    "..0b9bbbb99bb0..",
    "..0b99bb99bbb0..",
    "..0bb9999bbbb0..",
    "...0bb99bbbb0...",
    "...0bbbbbbbB0...",
    "....0bbbbbB0....",
    ".....0bbBB0.....",
    "......0BB0......",
    ".......00.......",
    "................",
  ],
};

/** Office infrastructure (equipment). */
const wifi: PixelSprite = {
  // Wi-Fi arcs over a router.
  rows: [
    "................",
    "....00000000....",
    "..00cccccccc00..",
    ".0cc00000000cc0.",
    "..00.0cccc0.00..",
    "....0c0000c0....",
    ".....00..00.....",
    "......0cc0......",
    ".......00.......",
    "..0........0....",
    "..0........0....",
    ".00000000000000.",
    ".05555555555550.",
    ".05g5g5555555 0.",
    ".00000000000000.",
    "................",
  ].map((row) => row.replace(/ /g, "5")),
};

const coffeeBar: PixelSprite = {
  // A steaming cup of oat flat white.
  rows: [
    "......0...0.....",
    ".....0...0......",
    "......0...0.....",
    ".....0...0......",
    "................",
    "..00000000000...",
    "..0999999999000.",
    "..0wwwwwwwww0.0.",
    "..099999999900.0",
    "..09999999990..0",
    "..0899999999000.",
    "...08888888800..",
    "...0888888880...",
    ".00000000000000.",
    ".05555555555550.",
    "..000000000000..",
  ],
};

const servers: PixelSprite = {
  // A server rack with blinking lights.
  rows: [
    "...0000000000...",
    "...0111111110...",
    "...0122222210...",
    "...012g2b2210...",
    "...0122222210...",
    "...0111111110...",
    "...0122222210...",
    "...012g2g2210...",
    "...0122222210...",
    "...0111111110...",
    "...0122222210...",
    "...012b2g2210...",
    "...0122222210...",
    "...0111111110...",
    "...0000000000...",
    "....00....00....",
  ],
};

const meetingRoom: PixelSprite = {
  // A glass meeting room: a table and a screen with a chart.
  rows: [
    ".00000000000000.",
    ".0cccccccccccc0.",
    ".0c0000000000c0.",
    ".0c0111111g10c0.",
    ".0c011111g110c0.",
    ".0c01g1gg1110c0.",
    ".0c01gg111110c0.",
    ".0c0000000000c0.",
    ".0cccccccccccc0.",
    ".0c0.0.00.0.0c0.",
    ".0c0s0.ss.0s0c0.",
    ".0c000000000 c0.",
    ".0c0wwwwwwww0c0.",
    ".0c0WWWWWWWW0c0.",
    ".0c0000000000c0.",
    ".00000000000000.",
  ].map((row) => row.replace(/ /g, "0")),
};

const gpuCluster: PixelSprite = {
  // A graphics card with two fans, running hot.
  rows: [
    "....r....r......",
    "...r....r.......",
    "....r....r......",
    "................",
    "0000000000000000",
    "0555555555555550",
    "0500050555000550",
    "0505v505505v5050",
    "05v0v0555v0v0050",
    "0505v505505v5050",
    "0500050555000550",
    "0555555555555550",
    "0000000000000000",
    "..0y0y0y0y0y0...",
    "..00000000000...",
    "................",
  ],
};

/** Funding rounds (lifestyle). */
const friendsFamily: PixelSprite = {
  // A potted plant bought with Mum's cheque.
  rows: [
    "......0..0......",
    ".....0g00g0.....",
    "..00.0gg0g0.00..",
    ".0gg00gg0gg0gg0.",
    ".0Ggg0Gg0g0ggG0.",
    "..0GGg0g0g0GG0..",
    "...00Gg0gGG00...",
    ".....0GgG0......",
    "......0G0.......",
    "...0000000000...",
    "...0wwwwwwww0...",
    "....0wwwwww0....",
    "....0WwwwwW0....",
    "....0WWWWWW0....",
    ".....000000.....",
    "................",
  ],
};

const seed: PixelSprite = {
  // A sprouting seed on a gold coin: the seed round.
  rows: [
    "......00.00.....",
    ".....0gg0gg0....",
    ".....0Ggg0gG0...",
    "......00g000....",
    "........g.......",
    "........G.......",
    "....00000000....",
    "...0yyyyyyyy0...",
    "..0yyuyyyyyyY0..",
    "..0yuyyyy0yyY0..",
    "..0yyyyy0y0yY0..",
    "..0yyyyy000yY0..",
    "..0YyyyyyyyYY0..",
    "...0YYYYYYYY0...",
    "....00000000....",
    "................",
  ],
};

const seriesA: PixelSprite = {
  // A ping-pong paddle and ball.
  rows: [
    "................",
    "....000000......",
    "...0rrrrrr0.....",
    "..0rrrrrrrr0....",
    "..0rrrrrrrrr0...",
    "..0rrrrrrrrr0...",
    "..0rRrrrrrrr0...",
    "..0rRRrrrrrr0...",
    "...0rRRrrrr0....",
    "....00RRrr0..00.",
    "......00000.0990",
    ".......0ww0.0990",
    "......0ww0...00.",
    ".....0ww0.......",
    "......00........",
    "................",
  ],
};

const seriesB: PixelSprite = {
  // A pink neon sign, glowing.
  rows: [
    "0000000000000000",
    "0111111111111110",
    "01PPP1PPP1P1P110",
    "01P1P1P111P1P110",
    "01P1P1PPP1P1P110",
    "01P1P111P1P1P110",
    "01PPP1PPP1PPP110",
    "0111111111111110",
    "0111pppppppp1110",
    "0111111111111110",
    "0000000000000000",
    "......0..0......",
    ".....0....0.....",
    "....0......0....",
    "................",
    "................",
  ],
};

const ipo: PixelSprite = {
  // The opening bell.
  rows: [
    ".......00.......",
    "......0yy0......",
    ".....0yyyY0.....",
    "....0yuyyyY0....",
    "....0yuyyyY0....",
    "....0yyyyyY0....",
    "...0yuyyyyyY0...",
    "...0yyyyyyyY0...",
    "..0yyyyyyyyyY0..",
    ".0yyyyyyyyyyYY0.",
    ".00000000000000.",
    "......0YY0......",
    ".......00.......",
    "..0000000000000.",
    "..0wwwwwwwwwww0.",
    "..0000000000000.",
  ],
};

/** Icons for the Office stage's items, by id. */
export const icons: StageIcons = {
  pilot,
  seats,
  integration,
  enterprise,
  government,
  "sales-playbook": salesPlaybook,
  brand,
  engineering,
  compliance,
  wifi,
  "coffee-bar": coffeeBar,
  servers,
  "meeting-room": meetingRoom,
  "gpu-cluster": gpuCluster,
  "friends-family": friendsFamily,
  seed,
  "series-a": seriesA,
  "series-b": seriesB,
  ipo,
};
