import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { PALETTE, paletteColor } from "../../art";
import type { PaletteKey, SceneContext, SceneUpdate } from "../../art";

/*
 * The desktop wallpaper, drawn at whatever size the desktop is (in art
 * pixels, one art pixel = WALLPAPER_SCALE screen pixels), so every pixel is
 * the same size on any screen.
 *
 * - "stock": the laptop's factory default. Polished, generic, a little sad.
 * - "city": the wallpaper he paid for. A night city that never sleeps,
 *   because neither does he: twinkling stars, drifting clouds, windows
 *   switching on and off, a blinking antenna.
 */

/** Screen pixels per art pixel. */
export const WALLPAPER_SCALE = 3;

export interface WallpaperData {
  kind: "stock" | "city";
  reducedMotion: boolean;
}

/** A small seeded random generator, so the city is the same every time. */
function random(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 4x4 ordered dither: true where the lighter colour shows at this share. */
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
function dither(x: number, y: number, share: number): boolean {
  return share * 16 > BAYER[y & 3]![x & 3]!;
}

/** Fills each row with a ramp of colours, dithered between bands. */
function gradient(ctx: CanvasRenderingContext2D, top: number, height: number, width: number, ramp: PaletteKey[]) {
  for (let y = 0; y < height; y++) {
    const t = (y / Math.max(1, height - 1)) * (ramp.length - 1);
    const band = Math.min(Math.floor(t), ramp.length - 2);
    const share = t - band;
    for (let x = 0; x < width; x++) {
      ctx.fillStyle = PALETTE[ramp[dither(x, y, share) ? band + 1 : band]!];
      ctx.fillRect(x, top + y, 1, 1);
    }
  }
}

function canvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const ctx = element.getContext("2d")!;
  ctx.imageSmoothingEnabled = false;
  return [element, ctx];
}

function spriteOf(element: HTMLCanvasElement): Sprite {
  const texture = Texture.from(element, true);
  texture.source.scaleMode = "nearest";
  return new Sprite(texture);
}

/** The factory default: a blue gradient with two soft ribbons sweeping across. */
function drawStock(width: number, height: number): HTMLCanvasElement {
  const [element, ctx] = canvas(width, height);
  gradient(ctx, 0, height, width, ["blue1", "blue1", "blue0", "ink2", "ink1"]);
  const ribbon = (offset: number, thickness: number, amplitude: number, light: PaletteKey, edge: PaletteKey) => {
    for (let x = 0; x < width; x++) {
      const centre = height * offset + amplitude * Math.sin((x / width) * Math.PI * 1.6 + offset * 4) - (x / width) * height * 0.18;
      for (let d = -thickness; d <= thickness; d++) {
        const y = Math.round(centre + d);
        if (y < 0 || y >= height) continue;
        const inner = Math.abs(d) / thickness;
        if (inner > 0.75 ? dither(x, y, 0.5) : true) {
          ctx.fillStyle = PALETTE[inner > 0.75 ? edge : light];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };
  ribbon(0.62, Math.max(6, height * 0.07), height * 0.08, "blue2", "blue1");
  ribbon(0.72, Math.max(3, height * 0.03), height * 0.06, "blue3", "blue2");
  return element;
}

interface CityWindow {
  x: number;
  y: number;
  lit: boolean;
  warm: boolean;
}

/** The night city: sky, moon, two rows of towers. Returns the canvas and its windows. */
function drawCity(width: number, height: number, rand: () => number) {
  const [element, ctx] = canvas(width, height);
  const horizon = Math.round(height * 0.62);
  gradient(ctx, 0, horizon, width, ["ink1", "ink1", "ink2", "ink3", "violet1", "red1"]);
  ctx.fillStyle = PALETTE.red1;
  ctx.fillRect(0, horizon, width, height - horizon);

  // The moon, with craters.
  // A big moon rising behind the towers, where the windows leave the wallpaper uncovered.
  const moonX = Math.round(width * 0.42);
  const moonY = Math.round(height * 0.66);
  const r = Math.max(9, Math.round(Math.min(width, height) * 0.1));
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > r + 0.3) continue;
      const lit = dx + dy < r * 0.6;
      ctx.fillStyle = PALETTE[d > r - 1 ? "gold3" : lit ? "gold4" : "gold3"];
      ctx.fillRect(moonX + dx, moonY + dy, 1, 1);
    }
  }
  ctx.fillStyle = PALETTE.gold3;
  for (const [cx, cy, cr] of [
    [-0.3, -0.2, 0.22],
    [0.25, 0.3, 0.16],
    [0.35, -0.35, 0.1],
  ] as const) {
    const s = Math.max(1, Math.round(r * cr));
    ctx.fillRect(Math.round(moonX + cx * r), Math.round(moonY + cy * r), s, s);
  }

  // Two rows of towers: far (dim, small windows) and near (taller, warmer).
  const windows: CityWindow[] = [];
  const row = (base: number, minH: number, maxH: number, body: PaletteKey, top: PaletteKey, near: boolean) => {
    let x = -Math.floor(rand() * 6);
    while (x < width) {
      const w = (near ? 12 : 8) + Math.floor(rand() * (near ? 14 : 10));
      const h = Math.round(minH + rand() * (maxH - minH));
      const y = base - h;
      ctx.fillStyle = PALETTE.ink0;
      ctx.fillRect(x - 1, y - 1, w + 2, h + 1);
      ctx.fillStyle = PALETTE[body];
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = PALETTE[top];
      ctx.fillRect(x, y, w, 1);
      // A stepped crown on some towers.
      if (rand() < 0.35 && w > 10) {
        const cw = Math.floor(w / 2);
        ctx.fillStyle = PALETTE.ink0;
        ctx.fillRect(x + Math.floor((w - cw) / 2) - 1, y - 4, cw + 2, 4);
        ctx.fillStyle = PALETTE[body];
        ctx.fillRect(x + Math.floor((w - cw) / 2), y - 3, cw, 3);
      }
      // Window grid.
      const step = near ? 3 : 2;
      for (let wy = y + 2; wy < base - 2; wy += step + (near ? 1 : 0)) {
        for (let wx = x + 2; wx < x + w - 2; wx += step) {
          if (wx < 0 || wx >= width) continue;
          const lit = rand() < (near ? 0.2 : 0.14);
          windows.push({ x: wx, y: wy, lit, warm: near || rand() < 0.4 });
          ctx.fillStyle = PALETTE[near ? "ink2" : "ink3"];
          ctx.fillRect(wx, wy, near ? 2 : 1, near ? 2 : 1);
        }
      }
      x += w + (near ? 2 + Math.floor(rand() * 5) : Math.floor(rand() * 3));
    }
  };
  row(height, height * 0.16, height * 0.3, "ink3", "ink4", false);
  const nearBase = height;
  row(nearBase, height * 0.07, height * 0.18, "ink2", "ink3", true);
  return { element, windows, moon: { x: moonX, y: moonY, r } };
}

export function setupWallpaper({ root, width, height }: SceneContext): SceneUpdate<WallpaperData> {
  const stock = spriteOf(drawStock(width, height));
  const rand = random(7);
  const city = new Container();
  const drawn = drawCity(width, height, rand);
  city.addChild(spriteOf(drawn.element));

  // Stars: some twinkle.
  const stars = new Graphics();
  const starList: { x: number; y: number; phase: number; big: boolean }[] = [];
  const skyBottom = Math.round(height * 0.45);
  for (let i = 0; i < Math.round((width * height) / 260); i++) {
    const x = Math.floor(rand() * width);
    const y = Math.floor(rand() * skyBottom);
    if (Math.hypot(x - drawn.moon.x, y - drawn.moon.y) < drawn.moon.r + 4) continue;
    starList.push({ x, y, phase: rand() * Math.PI * 2, big: rand() < 0.08 });
  }
  city.addChild(stars);

  // Clouds drifting past the moon.
  const clouds = new Container();
  const cloudShapes: { sprite: Sprite; speed: number }[] = [];
  for (let i = 0; i < 3; i++) {
    const cw = 30 + Math.floor(rand() * 30);
    const [element, ctx] = canvas(cw, 7);
    for (let y = 0; y < 7; y++) {
      const inset = Math.abs(3 - y) * 3 + Math.floor(rand() * 3);
      for (let x = inset; x < cw - inset; x++) {
        if (y === 6 || dither(x, y, 0.55 + (3 - Math.abs(3 - y)) * 0.12)) {
          ctx.fillStyle = PALETTE[y >= 5 ? "ink2" : "ink3"];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
    const sprite = spriteOf(element);
    sprite.position.set(Math.floor(rand() * width), Math.round(height * (0.08 + i * 0.1)));
    clouds.addChild(sprite);
    cloudShapes.push({ sprite, speed: 1.2 + rand() * 1.8 });
  }
  city.addChild(clouds);

  // Windows switching on and off, and a red light on the tallest roof.
  const lights = new Graphics();
  city.addChild(lights);
  const antenna = new Graphics();
  const roof = drawn.windows.reduce((best, w) => (w.y < best.y ? w : best), drawn.windows[0] ?? { x: 0, y: 0 });
  antenna.rect(roof.x, roof.y - 9, 1, 6).fill(paletteColor("ink0"));
  const beacon = new Graphics().rect(roof.x - 1, roof.y - 11, 3, 2).fill(paletteColor("red2"));
  city.addChild(antenna, beacon);

  root.addChild(stock, city);

  const drawLights = () => {
    lights.clear();
    for (const w of drawn.windows) {
      if (!w.lit) continue;
      const near = w.warm && w.y > height * 0.7;
      lights.rect(w.x, w.y, near ? 2 : 1, near ? 2 : 1).fill(paletteColor(w.warm ? (near ? "gold3" : "gold4") : "blue3"));
    }
  };
  drawLights();

  let nextFlip = 0;
  let lastStars = -1;
  return (data, frame) => {
    stock.visible = data.kind === "stock";
    city.visible = data.kind === "city";
    if (!city.visible) return;
    const t = data.reducedMotion ? 0 : frame.seconds;

    // Twinkle at a few frames a second: it should feel like pixels, not video.
    const starTick = Math.floor(t * 6);
    if (starTick !== lastStars) {
      lastStars = starTick;
      stars.clear();
      for (const s of starList) {
        const glow = Math.sin(t * 1.7 + s.phase);
        if (glow < -0.6) continue;
        const color = paletteColor(glow > 0.7 ? "paper2" : s.big ? "gold4" : "paper0");
        stars.rect(s.x, s.y, 1, 1).fill(color);
        if (s.big && glow > 0.3) {
          stars.rect(s.x - 1, s.y, 3, 1).fill(color);
          stars.rect(s.x, s.y - 1, 1, 3).fill(color);
        }
      }
    }

    for (const c of cloudShapes) {
      const span = width + c.sprite.width;
      c.sprite.x = Math.round(((((c.sprite.y * 7 + t * c.speed) % span) + span) % span) - c.sprite.width);
    }

    beacon.visible = data.reducedMotion || Math.floor(t * 1.2) % 2 === 0;

    if (!data.reducedMotion && t > nextFlip) {
      nextFlip = t + 0.35;
      const w = drawn.windows[Math.floor(Math.random() * drawn.windows.length)];
      if (w) {
        w.lit = !w.lit;
        drawLights();
      }
    }
  };
}
