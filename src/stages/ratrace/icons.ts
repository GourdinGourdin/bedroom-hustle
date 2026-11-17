import type { PixelSprite } from "../../art";
import type { StageIcons } from "../types";

/** A 16x16 sprite from rows drawn by hand: short rows are padded with transparent pixels. */
function sprite(rows: string[]): PixelSprite {
  const padded = rows.map((row) => row.padEnd(16, ".").slice(0, 16));
  while (padded.length < 16) padded.push("................");
  return { rows: padded.slice(0, 16) };
}

/** The Rat Race stage's emblem: a lab badge on a lanyard. */
export const emblem = sprite([
  "..0..........0..",
  "..0v........v0..",
  "...0v......v0...",
  "....0v....v0....",
  ".....0vvvv0.....",
  "......0770......",
  "....00000000....",
  "...0999999990...",
  "...0900000090...",
  "...090ss55090...",
  "...090ss55090...",
  "...0900000090...",
  "...0944444490...",
  "...0999999990...",
  "...0vvvvvvvv0...",
  "....00000000....",
]);

// Projects.

/** Evals: a checklist where the ticks finally went green. */
const evals = sprite([
  "................",
  "..000000000000..",
  "..099999999990..",
  "..09g9944449.0..",
  "..0gg99999990...",
  "..09g9944444900.",
  "..099999999990..",
  "..09r9r9444490..",
  "..099r99999990..",
  "..09r9r9444490..",
  "..099999999990..",
  "..09g9944444490.",
  "..0gg99999999.0.",
  "..09g994444990..",
  "..000000000000..",
  "................",
]);

/** Fine-tuning: a model on a slider being nudged to say sorry. */
const fineTune = sprite([
  "................",
  "....00000000....",
  "...0cccccccc0...",
  "..0cc0cccc0cc0..",
  "..0cc0cccc0cc0..",
  "..0cccccccccc0..",
  "..0ccc0000ccc0..",
  "..0cc0cccc0cc0..",
  "...0cccccccc0...",
  "....00000000....",
  "................",
  ".00000000000000.",
  ".04444yyy444440.",
  ".0000yyyyy00000.",
  ".....00000......",
  "................",
]);

/** The safety paper: a paper with a shield, stamped after the launch. */
const safetyPaper = sprite([
  "................",
  "..0000000000....",
  "..09999999900...",
  "..0944449990900.",
  "..09999999900000",
  "..0944444444490.",
  "..09999bbb99990.",
  "..0999bccb99990.",
  "..0999bccb99990.",
  "..09999bb999990.",
  "..099999b999990.",
  "..094444444rrr0.",
  "..0999999rRRRr0.",
  "..094444rr0r0r0.",
  "..00000000000000",
  "................",
]);

/** The board demo: a screen on a stand with a chart that only goes up. */
const boardDemo = sprite([
  "................",
  ".00000000000000.",
  ".0nnnnnnnnnnnn0.",
  ".0nnnnnnnnnnhn0.",
  ".0nnnnnnnnnhnn0.",
  ".0nnnnnnnnhnnn0.",
  ".0nnnnnhnhnnnn0.",
  ".0nnnnhnhnnnnn0.",
  ".0nnhhnnnnnnnn0.",
  ".0nhnnnnnnnnnn0.",
  ".00000000000000.",
  ".......00.......",
  "......0440......",
  ".....044440.....",
  "....00000000....",
  "................",
]);

/** The benchmark: a trophy you designed yourself. */
const benchmark = sprite([
  "................",
  "...0000000000...",
  "..0yyyyyyyyyy0..",
  ".00yuyyyyyyYy00.",
  "0y0yuyy00yyYy0y0",
  "0y0yuy0y0yyYy0y0",
  ".00yyyyy0yyYy00.",
  "...0yyyy0yyY0...",
  "....0yy000Y0....",
  ".....0yyYY0.....",
  "......0YY0......",
  "......0YY0......",
  ".....0yyYY0.....",
  "....00000000....",
  "....04444440....",
  "....00000000....",
]);

// Skills.

/** Charts with a log scale: an axis and a line that suddenly looks fine. */
const logScale = sprite([
  "................",
  ".0..............",
  ".0...........b..",
  ".0..........bb..",
  ".0.........b....",
  ".0........b.....",
  ".0.......b......",
  ".0......b.......",
  ".0.....b........",
  ".0....b.........",
  ".0...b..........",
  ".0..b...........",
  ".0bb............",
  ".00000000000000.",
  "..0..0..0..0..0.",
  "................",
]);

/** Fluent in all-hands: a microphone and a speech bubble of buzzwords. */
const allHands = sprite([
  "................",
  ".000000000......",
  ".0999999990.....",
  ".0944494490.....",
  ".0999999990.....",
  ".0944449990.....",
  ".000999000..000.",
  "....090....0770.",
  "....00....077770",
  "..........077770",
  "..........077770",
  "...........0770.",
  "............00..",
  "............00..",
  "..........000000",
  "................",
]);

/** Reading the papers you cite: a book and a pair of glasses. */
const citations = sprite([
  "................",
  "................",
  ".0000000.0000000",
  ".0999990009999990",
  ".0944490904444990",
  ".0999990909999990",
  ".0944490904444990",
  ".0999990909999990",
  ".0bbbbb000bbbbb0",
  ".00000000000000.",
  "................",
  "..000....000....",
  ".0ccc0000ccc0...",
  ".0ccc0..0ccc0...",
  "..000....000....",
  "................",
]);

/** Your name on every paper: a long list of authors, yours in gold. */
const authorship = sprite([
  "................",
  "..0000000000....",
  "..0999999990....",
  "..0944444490....",
  "..0999999990....",
  "..0944449990....",
  "..0999999990....",
  "..0944444490....",
  "..09yyyyyy90....",
  "..0999999990.0..",
  "..094444999000..",
  "..099999990yy0..",
  "..00000000yy0...",
  "..........00....",
  "................",
  "................",
]);

// Equipment.

const headphones = sprite([
  "................",
  ".....000000.....",
  "...0044444400...",
  "..044000000440..",
  ".040........040.",
  ".040........040.",
  ".040........040.",
  "0000........0000",
  "0bb0........0bb0",
  "0bb0........0bb0",
  "0bb0........0bb0",
  "0bb0........0bb0",
  "0000........0000",
  "................",
  "................",
  "................",
]);

/** A second monitor showing a loss curve going down. */
const secondMonitor = sprite([
  "................",
  "0000000000000000",
  "0nnnnnnnnnnnnnn0",
  "0nhnnnnnnnnnnnn0",
  "0nhnnnnnnnnnnnn0",
  "0nnhnnnnnnnnnnn0",
  "0nnnhnnnnnnnnnn0",
  "0nnnnhhnnnnnnnn0",
  "0nnnnnnhhhnnnnn0",
  "0nnnnnnnnnhhhhn0",
  "0000000000000000",
  ".......00.......",
  ".......00.......",
  ".....000000.....",
  "................",
  "................",
]);

/** A company laptop, with a padlock where admin rights would be. */
const laptop = sprite([
  "................",
  "..000000000000..",
  "..077777777770..",
  "..07777yy77770..",
  "..0777y77y7770..",
  "..077yyyyyy770..",
  "..077yyOOyy770..",
  "..077yyyyyy770..",
  "..077777777770..",
  "..000000000000..",
  ".08888888888880.",
  "0888888888888880",
  "0000000000000000",
  "................",
  "................",
  "................",
]);

/** A whiteboard full of arrows that point at other arrows. */
const whiteboard = sprite([
  "................",
  "0000000000000000",
  "0999999999999990",
  "09bb999999rr9990",
  "09bb9bbb99rr9990",
  "09999999b9999990",
  "099999999b9g9990",
  "09rr99999bgg9990",
  "09rr9rrr9gg99990",
  "0999999999999990",
  "0000000000000000",
  "..0..........0..",
  "..0..........0..",
  ".000........000.",
  "................",
  "................",
]);

/** Jumping the GPU queue: a list with an arrow taking you to the top. */
const queue = sprite([
  "................",
  ".0000000000.....",
  ".0yyyyyyyy0..y..",
  ".0000000000.yyy.",
  ".0777777770yyyyy",
  ".0000000000..y..",
  ".0777777770..y..",
  ".0000000000..y..",
  ".0777777770..y..",
  ".0000000000..y..",
  ".0777777770..y..",
  ".0000000000..y..",
  ".0yyyyyyyy0yyy..",
  ".0000000000.....",
  "................",
  "................",
]);

// Promotions.

/** A desk of your own, with a name plate. */
const senior = sprite([
  "................",
  "......0000000...",
  "......0bbbbb0...",
  "......0bbbbb0...",
  "......0000000...",
  ".........0......",
  "..00000000000000",
  "..0tttttttttttt0",
  "..00000000000000",
  "..0w0.0yy0...0w0",
  "..0w0.0000...0w0",
  "..0w0........0w0",
  "..0w0........0w0",
  "..000........000",
  "................",
  "................",
]);

/** A window seat: sky, city and a view of the car park. */
const staff = sprite([
  "................",
  ".00000000000000.",
  ".0cccccc0cccccc0",
  ".0cc99cc0ccccc90",
  ".0cccccc0ccccccc",
  ".0ccc4cc0cc4ccc0",
  ".0cc444c0c444cc0",
  ".0cc444c0c444c40",
  ".00000000000000.",
  ".0cc444c0c444440",
  ".0c44444044444c0",
  ".0444444044444440",
  ".00000000000000.",
  "................",
  "................",
  "................",
]);

/** The corner: two walls, a plant and a lamp. */
const principal = sprite([
  "0...............",
  "00..............",
  "070.........gg..",
  "0770.......gGg..",
  "07770.....gGgg..",
  "077770.....gG...",
  "0777770....0o0..",
  "07777770...0o0..",
  "07777777...000..",
  "0777777........",
  "077777.00000000.",
  "07777.0ttttttt0.",
  "0777.0ttttttt0..",
  "077.0000000000..",
  "07..............",
  "0...............",
]);

/** A door that closes, with your name on it. */
const fellow = sprite([
  "................",
  "...0000000000...",
  "...0wwwwwwww0...",
  "...0w999999w0...",
  "...0w944449w0...",
  "...0w999999w0...",
  "...0wwwwwwww0...",
  "...0wWWWWWWw0...",
  "...0wWWWWWWw0...",
  "...0wWWWWWyy0...",
  "...0wWWWWWyy0...",
  "...0wWWWWWWw0...",
  "...0wWWWWWWw0...",
  "...0wwwwwwww0...",
  "..000000000000..",
  "................",
]);

/** Quitting: a cardboard box with a plant and a mug in it. */
const quit = sprite([
  "................",
  "........gg......",
  ".......gGg......",
  "..99...gG.......",
  ".0990..0o0......",
  ".0990..0o0......",
  "0000000000000000",
  "0tttttttttttttt0",
  "0twwwwwwwwwwwwt0",
  "0twwwwwwwwwwwwt0",
  "0twww099990wwwt0",
  "0twww000000wwwt0",
  "0twwwwwwwwwwwwt0",
  "0twwwwwwwwwwwwt0",
  "0000000000000000",
  "................",
]);

/** Icons for the Rat Race stage's items, by id. */
export const icons: StageIcons = {
  evals,
  "fine-tune": fineTune,
  "safety-paper": safetyPaper,
  "board-demo": boardDemo,
  benchmark,
  "log-scale": logScale,
  "all-hands": allHands,
  citations,
  authorship,
  headphones,
  "second-monitor": secondMonitor,
  laptop,
  whiteboard,
  queue,
  senior,
  staff,
  principal,
  fellow,
  quit,
};
