import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** The Universe stage's emblem: a ringed planet. */
export const emblem: PixelSprite = {
  rows: [
    "................",
    "................",
    "...........0000.",
    ".....00000.0yy0.",
    "....0vvvvv00y0..",
    "...0vVvvvvv0y0..",
    "..0vvVVvvvvy0...",
    "..0vvvvvvvyv0...",
    "..0VvvvvvyvV0...",
    "..0VVvvvyvvV0...",
    "...0VVvyvvV0....",
    "..0y0VyVVV0.....",
    ".0yy00000.......",
    ".0000...........",
    "................",
    "................",
  ],
};

// Colonies.

/** The Moon with a glass dome on it: the company's first open-plan office off the planet. */
const moon: PixelSprite = {
  rows: [
    "................",
    "......0000......",
    ".....0cCCc0.....",
    "....0cC99Cc0....",
    "....0cccccc0....",
    "..000000000000..",
    ".07788878887770.",
    "0778877777887770",
    "0777776677777770",
    "0787777777766770",
    "0776677877777870",
    "0777777777777770",
    ".07777887766770.",
    "..077777777770..",
    "...0000000000...",
    "................",
  ],
};

/** Mars behind a gate: a gated community for people who found Earth too crowded. */
const mars: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...00rrrrrr00...",
    "..0rrqrrrrRrr0..",
    ".0rqqrrrrrrRRr0.",
    ".0rrrrRRrrrrrr0.",
    "0rrrrRRRrrrqrrr0",
    "0000000000000000",
    "0yy0y0yy0yy0y0y0",
    "0yy0y0yy0yy0y0y0",
    "0yyyyyyyyyyyyyy0",
    "0yy0y0yy0yy0y0y0",
    "0yy0y0yy0yy0y0y0",
    "0YY0Y0YY0YY0Y0Y0",
    "0000000000000000",
    "................",
  ],
};

/** An asteroid and a pickaxe: mining in space, paid per rock. */
const belt: PixelSprite = {
  rows: [
    "................",
    "...........00...",
    "..........0990..",
    ".........09900..",
    "....00000990....",
    "...055550990....",
    "..05664099000...",
    ".0566440dd0.....",
    ".056644dd450....",
    "0556644d44450...",
    "0545dd444544450.",
    "054dd44445444450",
    "05dd544444445550",
    ".0d0555555555500",
    "..0.00000000000.",
    "................",
  ],
};

/** Europa, an ice moon, with a server cabinet sunk into it: the cooling is free. */
const europa: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...00CCCCCC00...",
    "..0CC9CCCcCCC0..",
    ".0C99CCcCCCCcC0.",
    ".0CCCcC0000CCC0.",
    "0CCcCCC0330CCcC0",
    "0CCCCcC0g30cCCC0",
    "0cCCCCC0330CCCC0",
    "0CcCCCC0b30CCcC0",
    ".0CCcCC0330CCC0.",
    ".0cCCCC0000CcC0.",
    "..0cCCCCCCcCC0..",
    "...00cccccc00...",
    ".....000000.....",
    "................",
  ],
};

/** Titan, hazy and orange, with a money bag: offshore by about a billion kilometres. */
const titan: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...00YYYYYY00...",
    "..0YYyyyYYYYY0..",
    ".0YyyYYYYYoYYY0.",
    ".0YYYYoo0000YY0.",
    "0YYYYoo0g00YYYY0",
    "0YYoYY0hgg0YoYY0",
    "0YYYYY0ggg0YYYY0",
    "0YYYY0gGgGg0YYY0",
    ".0YoY0ggGgg0YY0.",
    ".0YYY0gggGg0YY0.",
    "..0YYY00000YY0..",
    "...00YYYYYY00...",
    ".....000000.....",
    "................",
  ],
};

/** A red dwarf and an alien in a tie: the first contact is a sales call. */
const proxima: PixelSprite = {
  rows: [
    "................",
    ".000......000...",
    "0rqr0....0hhh0..",
    "0rrR0...0hhhhh0.",
    ".000....0h0h0h0.",
    "........0hhhhh0.",
    "........0hh0hh0.",
    ".........0hhh0..",
    "........00r0000.",
    ".......0g0rr0g0.",
    ".......0g0rr0g0.",
    ".......0g0rR0g0.",
    ".......0ggrrgg0.",
    ".......0ggggGg0.",
    "........000000..",
    "................",
  ],
};

/** Seven little planets in a row and one contract to cover them all. */
const trappist: PixelSprite = {
  rows: [
    "................",
    "..000...........",
    ".0rrr0..........",
    ".0rRr0..........",
    "..000...........",
    "...0b0.0g0.0p0..",
    "...000.000.000..",
    "................",
    "..00000000000...",
    "..09999999990...",
    "..09444444490...",
    "..09999999990...",
    "..09444449990...",
    "..0999999yy90...",
    "..000000000y0...",
    "................",
  ],
};

// Research.

/** A reusable rocket, landing, more or less. */
const rockets: PixelSprite = {
  rows: [
    ".......00.......",
    "......0990......",
    ".....099990.....",
    ".....0c9990.....",
    ".....099990.....",
    ".....099990.....",
    ".....0r9r90.....",
    "....00999900....",
    "...0r099990r0...",
    "...0r099990r0...",
    "...00099990000..",
    ".....000000.....",
    "......0yy0......",
    ".....0yuuy0.....",
    "......0yy0......",
    ".......00.......",
  ],
};

/** A planet half grey, half green, with a price tag: terraforming, billed monthly. */
const terraforming: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...00ggGgg600...",
    "..0ggghggg5560..",
    ".0gGgggggg56660.",
    ".0gggGgggg65560.",
    "0gggggGgg6666560",
    "0hgggggg66656660",
    "0ggGgggg65666560",
    "0gggggg666666660",
    ".0gggg6656666000",
    ".0ggg666666660y0",
    "..0g6666656600y0",
    "...00666666000y0",
    ".....000000..00.",
    "................",
  ],
};

/** A ship and its speed lines, marked "beta". */
const warp: PixelSprite = {
  rows: [
    "................",
    "................",
    "...........00...",
    "..cccc....0990..",
    ".........099990.",
    "....bbbbb0c9999.",
    ".........099990.",
    "..cccccc.099990.",
    ".........099990.",
    "....bbbb.0r99r0.",
    "..........0000..",
    "...0000000......",
    "...0vvvvv0......",
    "...0v9v9v0......",
    "...0000000......",
    "................",
  ],
};

/** A projector beaming the company's logo on the night sky. */
const brand: PixelSprite = {
  rows: [
    "................",
    ".000000000000...",
    ".0nnnnnnnnnn0...",
    ".0nn9nnnnynn0...",
    ".0nnnn0000nn0...",
    ".0nnn0yyyy0n0...",
    ".0n9n0yuuy0n0...",
    ".0nnn0yyyy0n0...",
    ".0nnnn0000n90...",
    ".000000000000...",
    ".....0CC0.......",
    "....0CCCC0......",
    "...0CCCCCC0.....",
    "..000000000000..",
    "..066666666660..",
    "..000000000000..",
  ],
};

// Infrastructure.

/** A launch tower and its rocket, in a backyard with a fence. */
const launchpad: PixelSprite = {
  rows: [
    "......00........",
    ".....0990.......",
    "....099990..000.",
    "....0c9990..060.",
    "....099990..060.",
    "....099990.0660.",
    "....0r99r0.0600.",
    "....099990.0660.",
    "...0r0000r00600.",
    "....0.yy.0.0660.",
    "......yy...0600.",
    "..000000000000..",
    ".066666666666660",
    "0wtw0wtw0wtw0wtw",
    "0WWW0WWW0WWW0WWW",
    "0000000000000000",
  ],
};

/** A cable from the planet up to a station, with a "stairs" sign. */
const spaceElevator: PixelSprite = {
  rows: [
    "....00000000....",
    "....06666660....",
    "....0c0c0c60....",
    "....00000000....",
    ".......00.......",
    ".......70.......",
    ".......07.......",
    ".......70.......",
    ".......07.......",
    "....0000000.....",
    "...0bb7bbbb00...",
    "..0bggbb7bbbb0..",
    ".0bgggbbbbbgbb0.",
    ".0bbgbbbbbgggb0.",
    "0bbbbbbbbbbgbbb0",
    "0000000000000000",
  ],
};

/** The sun wrapped in solar panels, all of it powering one chatbot. */
const dyson: PixelSprite = {
  rows: [
    "................",
    "......0b0.......",
    "..0b0.0B0..0b0..",
    "..0B0.000..0B0..",
    "......0000......",
    "....00yyyy00....",
    "0b00yyuuuuyy00b0",
    "0B0yyuuuuuuyy0B0",
    "...0yuuuuuuy0...",
    "0b00yyuuuuyy00b0",
    "0B0.0yyyyyy0.0B0",
    "....00YYYY00....",
    "..0b0.0000.0b0..",
    "..0B0..0b0.0B0..",
    ".......0B0......",
    "................",
  ],
};

/** A swirling wormhole and its toll barrier. */
const wormhole: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...00vvvvvv00...",
    "..0vvVVVVVVvv0..",
    ".0vVVvvvvvvVVv0.",
    ".0vVv000000vVv0.",
    "0vVv00cccc0vVv00",
    "0vVv0ccCCcc0Vv0y",
    "0vVv0cCC9Cc0Vv0r",
    "0vVv00cccc00Vv0y",
    ".0vVv000000vVv0r",
    ".0vVVvvvvvvVVv0y",
    "..0vvVVVVVVvv0.r",
    "...00vvvvvv00..0",
    ".....000000...00",
    "................",
  ],
};

// Wonders.

/** A ring-shaped station, with a slide. */
const orbitalHq: PixelSprite = {
  rows: [
    "................",
    "......0000......",
    "....00999900....",
    "...0999cc9990...",
    "..099000000990..",
    ".0990......0990.",
    ".090..0000..090.",
    "0990.0bbbb0.0990",
    "0990.0b99b0.0990",
    ".090..0000..090.",
    ".0990......0990.",
    "..099000000990..",
    "...0999pp9990...",
    "....00999900....",
    "......0000......",
    "................",
  ],
};

/** The Moon, with the logo painted on it. */
const moonLogo: PixelSprite = {
  rows: [
    "................",
    ".....000000.....",
    "...00778777000..",
    "..0777777767770.",
    ".07780000007770.",
    ".0770yyyyyy0770.",
    "0777y0000y07777.",
    "0770y0yy0y07870.",
    "0770y0yy0y07770.",
    "0787y0000y07770.",
    ".0770yyyyyy0770.",
    ".07778000007670.",
    "..0776777777770.",
    "...00777787700..",
    ".....000000.....",
    "................",
  ],
};

/** Saturn, its rings now in the brand colours. */
const ring: PixelSprite = {
  rows: [
    "................",
    "................",
    "................",
    "......0000......",
    "....00tttt00....",
    "...0ttwttttt0...",
    "00pp0pppPPPP0p00",
    "0PPPppppppppPPP0",
    "00pp0pppPPPP0p00",
    "...0wtttwttt0...",
    "....00tttt00....",
    "......0000......",
    "................",
    "................",
    "................",
    "................",
  ],
};

/** A star with a name tag and a little trademark sign. */
const star: PixelSprite = {
  rows: [
    ".......00.......",
    "......0yy0......",
    "......0yy0......",
    "00000yyuuyy00000",
    "0yyyyyuuuuyyyyy0",
    ".0yyyuuuuuuyyy0.",
    "..0yyyuuuuyyy0..",
    "...0yyyyyyyy0...",
    "..0yyyy00yyyy0..",
    "..0yyy0..0yyy0..",
    ".0yy0......0yy0.",
    ".000...00000000.",
    "......09999999T0",
    "......09444449M0",
    "......000000000.",
    "................",
  ],
  legend: { T: "gold2", M: "gold2" },
};

/** A glowing cube with a tiny bed and a laptop inside it: the simulation. */
const simulation: PixelSprite = {
  rows: [
    "....0000000000..",
    "...0cccccccccc0.",
    "..0c00000000cc0.",
    ".0cccccccccc0c0.",
    ".0c00000000c0c0.",
    ".0c0nnnnnn0c0c0.",
    ".0c0nn00nn0c0c0.",
    ".0c0n0cc0n0c0c0.",
    ".0c0n0000n0c0c0.",
    ".0c0nn99nn0c0c0.",
    ".0c0bbbbbb0c0c0.",
    ".0c0bBBBBb0c0c0.",
    ".0c0000000cc0c0.",
    ".0c0dd00dd0cc0..",
    ".0cccccccccc0...",
    ".000000000000...",
  ],
};

/** The Universe stage's icons, by item id. */
export const icons: StageIcons = {
  moon,
  mars,
  belt,
  europa,
  titan,
  proxima,
  trappist,
  rockets,
  terraforming,
  warp,
  brand,
  launchpad,
  "space-elevator": spaceElevator,
  dyson,
  wormhole,
  "orbital-hq": orbitalHq,
  "moon-logo": moonLogo,
  ring,
  star,
  simulation,
};
