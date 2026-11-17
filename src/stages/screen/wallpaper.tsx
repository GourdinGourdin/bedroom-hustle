import { memo } from "react";

/*
 * The desktop wallpaper, as one SVG that covers the desktop at any size.
 *
 * - "stock": the laptop's factory default. Polished, generic, a little sad:
 *   soft waves of indigo light.
 * - "city": the wallpaper he paid for. A city at dusk that never sleeps,
 *   because neither does he: stars, a big moon, lit windows that switch on
 *   and off, a blinking antenna.
 */

export type WallpaperKind = "stock" | "city";

const W = 1600;
const H = 1000;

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

interface Building {
  x: number;
  w: number;
  h: number;
  /** Lit windows: x, y (absolute), and whether it twinkles. */
  windows: { x: number; y: number; blink: number | null; tone: number }[];
  roof: "flat" | "step" | "spire";
}

function skyline(seed: number, base: number, minH: number, maxH: number, minW: number, maxW: number, litShare: number): Building[] {
  const r = random(seed);
  const out: Building[] = [];
  let x = -40;
  while (x < W + 40) {
    const w = minW + r() * (maxW - minW);
    const h = minH + r() ** 1.6 * (maxH - minH);
    const windows: Building["windows"] = [];
    const cols = Math.max(2, Math.floor((w - 16) / 18));
    const rows = Math.floor((h - 30) / 24);
    const gx = (w - cols * 18) / 2 + 5;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (r() > litShare) continue;
        windows.push({ x: x + gx + col * 18, y: base - h + 22 + row * 24, blink: r() < 0.06 ? r() * 9 : null, tone: r() });
      }
    }
    const roll = r();
    out.push({ x, w, h, windows, roof: roll < 0.18 ? "spire" : roll < 0.45 ? "step" : "flat" });
    x += w + 4 + r() * 10;
  }
  return out;
}

const STARS = (() => {
  const r = random(7);
  return Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * 520, r: 0.8 + r() * 1.6, d: r() * 6 }));
})();
const FAR = skyline(11, 830, 140, 330, 60, 120, 0.22);
const MID = skyline(23, 900, 160, 430, 80, 150, 0.32);
const NEAR = skyline(5, 1000, 120, 300, 110, 190, 0.38);

function Buildings({ list, fill, edge, base, still, glow }: { list: Building[]; fill: string; edge: string; base: number; still: boolean; glow: number }) {
  return (
    <g>
      {list.map((b, i) => {
        const top = base - b.h;
        return (
          <g key={i}>
            {b.roof === "step" && <rect x={b.x + b.w * 0.2} y={top - 26} width={b.w * 0.6} height={30} rx={3} fill={fill} />}
            {b.roof === "spire" && <path d={`M${b.x + b.w / 2 - 3} ${top - 70}h6l4 72h-14z`} fill={fill} />}
            <rect x={b.x} y={top} width={b.w} height={b.h + 10} rx={4} fill={fill} />
            <rect x={b.x} y={top} width={b.w} height={3} rx={1.5} fill={edge} />
            {b.windows.map((w, k) => (
              <rect
                key={k}
                x={w.x}
                y={w.y}
                width={8}
                height={11}
                rx={1.5}
                fill={w.tone < 0.78 ? "#ffcf7a" : "#9fd2ff"}
                opacity={glow * (0.55 + w.tone * 0.45)}
                className={w.blink !== null && !still ? "screen-wp-blink" : undefined}
                style={w.blink !== null && !still ? { animationDelay: `${-w.blink}s` } : undefined}
              />
            ))}
          </g>
        );
      })}
    </g>
  );
}

function City({ still }: { still: boolean }) {
  const tallest = NEAR.reduce((a, b) => (b.h > a.h ? b : a), NEAR[0]!);
  return (
    <>
      <defs>
        <linearGradient id="wp-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1030" />
          <stop offset="0.45" stopColor="#2a2463" />
          <stop offset="0.75" stopColor="#7b3f7f" />
          <stop offset="1" stopColor="#e07a6a" />
        </linearGradient>
        <radialGradient id="wp-moon-glow">
          <stop offset="0" stopColor="#ffe6c4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe6c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="wp-haze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f08a6f" stopOpacity="0" />
          <stop offset="1" stopColor="#f08a6f" stopOpacity="0.35" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill="url(#wp-sky)" />
      {STARS.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#fff"
          opacity={0.35 + (s.r - 0.8) * 0.35}
          className={!still && i % 4 === 0 ? "screen-wp-twinkle" : undefined}
          style={!still && i % 4 === 0 ? { animationDelay: `${-s.d}s` } : undefined}
        />
      ))}
      <circle cx={1180} cy={300} r={230} fill="url(#wp-moon-glow)" />
      <circle cx={1180} cy={300} r={92} fill="#ffe9cc" />
      <circle cx={1150} cy={280} r={16} fill="#f3d6b0" opacity="0.7" />
      <circle cx={1208} cy={330} r={11} fill="#f3d6b0" opacity="0.6" />
      <circle cx={1196} cy={262} r={7} fill="#f3d6b0" opacity="0.6" />
      <rect y={560} width={W} height={440} fill="url(#wp-haze)" />
      <Buildings list={FAR} fill="#3a2f62" edge="#5a4a86" base={830} still={still} glow={0.5} />
      <Buildings list={MID} fill="#251e45" edge="#3d3268" base={900} still={still} glow={0.8} />
      <Buildings list={NEAR} fill="#14112a" edge="#2a2450" base={1000} still={still} glow={1} />
      <rect x={tallest.x + tallest.w / 2 - 2} y={1000 - tallest.h - 60} width={4} height={60} fill="#14112a" />
      <circle cx={tallest.x + tallest.w / 2} cy={1000 - tallest.h - 62} r={5} fill="#ff4d6a" className={still ? undefined : "screen-wp-beacon"} />
    </>
  );
}

function Stock() {
  return (
    <>
      <defs>
        <linearGradient id="wp-base" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#141a3a" />
          <stop offset="1" stopColor="#0c0f22" />
        </linearGradient>
        <linearGradient id="wp-wave1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3f5ee8" />
          <stop offset="1" stopColor="#8a5cf0" />
        </linearGradient>
        <linearGradient id="wp-wave2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a3ea8" />
          <stop offset="1" stopColor="#5b3fb0" />
        </linearGradient>
        <linearGradient id="wp-wave3" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4f9dff" />
          <stop offset="0.6" stopColor="#7f6cff" />
          <stop offset="1" stopColor="#d77ad8" />
        </linearGradient>
        <filter id="wp-soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="18" />
        </filter>
      </defs>
      <rect width={W} height={H} fill="url(#wp-base)" />
      <g filter="url(#wp-soft)">
        <path d="M-100 620C200 480 520 760 860 600s620-320 900-140V1100H-100z" fill="url(#wp-wave2)" opacity="0.75" />
        <path d="M-100 760C260 600 560 860 900 720s560-260 860-100V1100H-100z" fill="url(#wp-wave1)" opacity="0.7" />
      </g>
      <path d="M-100 860C240 760 600 940 940 830s520-210 760-120V1100H-100z" fill="url(#wp-wave3)" opacity="0.55" />
      <path d="M-100 940C260 860 640 1000 980 920s480-150 720-90V1100H-100z" fill="#0c0f22" opacity="0.6" />
    </>
  );
}

/** The wallpaper, covering its box. */
export const Wallpaper = memo(function Wallpaper({ kind, still }: { kind: WallpaperKind; still: boolean }) {
  return (
    <div className="screen-wallpaper" data-kind={kind} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" width="100%" height="100%">
        {kind === "city" ? <City still={still} /> : <Stock />}
      </svg>
    </div>
  );
});
