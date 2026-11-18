import { useId } from "react";

/*
 * The casino's logo, drawn in code: an app tile of green felt in a gold rim,
 * two aces fanned out and a red chip lying in front, with gradients,
 * highlights and soft shadows for depth. Used for the desktop icon, the
 * taskbar button and the window's title bar.
 */

const SPADE =
  "M0-6.4C1.8-3.8 6.2-1.6 6.2 1.8 6.2 4.4 3.6 5.6 1.3 4.1 1.5 5.6 2.2 6.8 3.2 7.6H-3.2C-2.2 6.8-1.5 5.6-1.3 4.1-3.6 5.6-6.2 4.4-6.2 1.8-6.2-1.6-1.8-3.8 0-6.4Z";
const HEART =
  "M0 6.2C-3.8 3.4-6.8 0.8-6.8-2.2-6.8-4.8-4.6-6.4-2.6-6.1-1.4-5.9-0.5-5.1 0-4.1 0.5-5.1 1.4-5.9 2.6-6.1 4.6-6.4 6.8-4.8 6.8-2.2 6.8 0.8 3.8 3.4 0 6.2Z";

/** One playing card: a white face, the rank in the corner and a big suit in the middle. */
function LogoCard({ x, y, angle, suit, ids }: { x: number; y: number; angle: number; suit: "spade" | "heart"; ids: Record<string, string> }) {
  const ink = suit === "heart" ? "#d4203f" : "#1b1e29";
  return (
    <g transform={`rotate(${angle} ${x + 10.5} ${y + 29})`}>
      <rect x={x} y={y} width="21" height="29" rx="3" fill={`url(#${ids.card})`} stroke="#8d93a8" strokeWidth="0.8" />
      <text x={x + 2.4} y={y + 7.8} fontSize="7" fontWeight="900" fill={ink} style={{ fontFamily: "var(--font-ui)" }}>
        A
      </text>
      <path d={suit === "heart" ? HEART : SPADE} transform={`translate(${x + 11.5} ${y + 16}) scale(0.9)`} fill={ink} />
    </g>
  );
}

/** The casino logo at `size` pixels. */
export function CasinoLogo({ size = 44, className }: { size?: number; className?: string }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, "");
  const ids = {
    felt: `${raw}felt`,
    rim: `${raw}rim`,
    gloss: `${raw}gloss`,
    card: `${raw}card`,
    chip: `${raw}chip`,
    edge: `${raw}edge`,
    inner: `${raw}inner`,
    shadow: `${raw}shadow`,
    edgeClip: `${raw}edgeclip`,
  };
  // The chip lies tilted: its top is an ellipse, its thickness a band below.
  const cx = 34;
  const cy = 41.5;
  const rx = 18;
  const ry = 13.4;
  const depth = 4.4;
  return (
    <svg
      className={className ? `casino-logo ${className}` : "casino-logo"}
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={ids.felt} cx="0.5" cy="0.36" r="0.78">
          <stop offset="0" stopColor="#44cf8e" />
          <stop offset="0.55" stopColor="#1a8f5a" />
          <stop offset="1" stopColor="#0a4a30" />
        </radialGradient>
        <linearGradient id={ids.rim} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fff1b8" />
          <stop offset="0.45" stopColor="#e2ad41" />
          <stop offset="1" stopColor="#8b5a10" />
        </linearGradient>
        <linearGradient id={ids.gloss} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={ids.card} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#e1e4ee" />
        </linearGradient>
        <radialGradient id={ids.chip} cx="0.38" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#ff7b88" />
          <stop offset="0.5" stopColor="#e0213f" />
          <stop offset="1" stopColor="#97102a" />
        </radialGradient>
        <linearGradient id={ids.edge} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6d0718" />
          <stop offset="0.45" stopColor="#b3142f" />
          <stop offset="1" stopColor="#5a0513" />
        </linearGradient>
        <radialGradient id={ids.inner} cx="0.4" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#ff5c70" />
          <stop offset="1" stopColor="#b5122f" />
        </radialGradient>
        <filter id={ids.shadow} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="1.6" stdDeviation="1.4" floodColor="#000" floodOpacity="0.5" />
        </filter>
        <clipPath id={ids.edgeClip}>
          <ellipse cx={cx} cy={cy + depth} rx={rx} ry={ry} />
        </clipPath>
      </defs>

      {/* The felt tile, with a faint printed arc like a table's. */}
      <rect x="1" y="1" width="62" height="62" rx="17" fill={`url(#${ids.felt})`} />
      <path d="M7 30a25 25 0 0 0 50 0" fill="none" stroke="#d6f7e6" strokeOpacity="0.22" strokeWidth="1.2" />

      {/* Two aces, fanned. */}
      <g filter={`url(#${ids.shadow})`}>
        <LogoCard x={11} y={9} angle={-12} suit="spade" ids={ids} />
        <LogoCard x={32} y={9} angle={12} suit="heart" ids={ids} />
      </g>

      {/* The chip: thickness, top, edge inserts, inner ring, shine. */}
      <g filter={`url(#${ids.shadow})`}>
        <ellipse cx={cx} cy={cy + depth} rx={rx} ry={ry} fill={`url(#${ids.edge})`} />
        <g clipPath={`url(#${ids.edgeClip})`} fill="#f4f1ea">
          {[-14, -5, 4, 13].map((dx) => (
            <rect key={dx} x={cx + dx - 1.7} y={cy} width="3.4" height={ry + depth + 2} />
          ))}
        </g>
        <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${ids.chip})`} />
        <ellipse
          cx={cx}
          cy={cy}
          rx={rx - 2.3}
          ry={ry - 1.8}
          fill="none"
          stroke="#f8f5ee"
          strokeWidth="4"
          strokeDasharray="5.4 8.1"
          strokeDashoffset="1.8"
        />
        <ellipse cx={cx} cy={cy} rx={rx - 6.6} ry={ry - 5} fill={`url(#${ids.inner})`} stroke="#fff" strokeOpacity="0.85" strokeWidth="1" strokeDasharray="1.8 1.3" />
        <text
          x={cx}
          y={cy + 3}
          textAnchor="middle"
          fontSize="8.6"
          fontWeight="900"
          fill="#fff"
          style={{ fontFamily: "var(--font-ui)" }}
        >
          $
        </text>
        <ellipse cx={cx - 6} cy={cy - 6.6} rx="7.5" ry="3" fill="#fff" opacity="0.3" transform={`rotate(-14 ${cx - 6} ${cy - 6.6})`} />
      </g>

      {/* Glass sheen and the gold rim. */}
      <path d="M1 18A17 17 0 0 1 18 1H46A17 17 0 0 1 63 18V25C44 31 20 31 1 25Z" fill={`url(#${ids.gloss})`} />
      <rect x="1.8" y="1.8" width="60.4" height="60.4" rx="16.2" fill="none" stroke={`url(#${ids.rim})`} strokeWidth="1.6" />
    </svg>
  );
}
