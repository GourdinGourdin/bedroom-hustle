import { useEffect, useState } from "react";
import type { PointerEvent as ReactPointerEvent, ReactNode } from "react";
import type { GameView, GigView } from "../../rules/rules";
import { ProgressBar, formatIncome, formatMoney, formatPayout } from "../../ui/kit";
import { CasinoLogo } from "../../casino";
import { AppTile, GIG_GLYPHS, Glyph } from "./glyphs";
import type { GlyphName, TileTone } from "./glyphs";

/*
 * The pieces of the desktop around the Claude window: icons, widgets, the
 * dock of saved prompts and the taskbar. Each draws only from what it is
 * given; none of them holds game state.
 */

// --- Desktop icons ---------------------------------------------------------

export interface DesktopIconProps {
  glyph: GlyphName;
  tone: TileTone;
  label: string;
  selected: boolean;
  /** A small count in the corner, e.g. a course's level. */
  badge?: string;
  /** Marks an app that is open. */
  open?: boolean;
  onSelect: () => void;
  onOpen?: () => void;
  className?: string;
  /** Custom art in place of the glyph tile (the casino's logo). */
  art?: ReactNode;
  /** For dragging the icon around the desktop. */
  itemRef?: (el: HTMLElement | null) => void;
  onPress?: (event: ReactPointerEvent) => void;
}

/** A desktop icon: click selects it; for apps, click also opens them. It can be dragged; a drag is not a click. */
export function DesktopIcon({ glyph, tone, label, selected, badge, open, onSelect, onOpen, className, art, itemRef, onPress }: DesktopIconProps) {
  return (
    <button
      type="button"
      ref={itemRef}
      className={["screen-icon", className].filter(Boolean).join(" ")}
      data-selected={selected || undefined}
      data-open={open || undefined}
      onPointerDown={onPress}
      onClick={() => {
        onSelect();
        onOpen?.();
      }}
    >
      <span className="screen-icon-art">
        {art ?? <AppTile glyph={glyph} tone={tone} />}
        {badge && <span className="screen-icon-badge">{badge}</span>}
      </span>
      <span className="screen-icon-label">{label}</span>
    </button>
  );
}

// --- Widgets ---------------------------------------------------------------

/** The goal as a sticky note: the comforts so far, ticked, and the desk he is saving for. */
export function StickyNote({ view }: { view: GameView }) {
  const goal = view.goal;
  return (
    <div className="screen-sticky">
      <span className="screen-sticky-tape" aria-hidden="true" />
      <p className="screen-sticky-title">To do</p>
      <ul className="screen-sticky-list">
        {view.lifestyle
          .filter((item) => !item.goal)
          .map((item) => (
            <li key={item.id} data-done={item.owned || undefined}>
              <span className="screen-check" aria-hidden="true">
                {item.owned && (
                  <svg viewBox="0 0 12 12" width="10" height="10">
                    <path d="M2.5 6.2 5 8.6l4.6-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </span>
              <span className="screen-sticky-text">{item.name}</span>
            </li>
          ))}
      </ul>
      <p className="screen-sticky-goal">{goal.name}!!</p>
      <p className="screen-sticky-sum">
        <span>{formatMoney(Math.min(view.money, goal.price))}</span>
        <span>of {formatMoney(goal.price)}</span>
      </p>
      <ProgressBar value={goal.progress} tone="gold" size="sm" label="Saved towards a real desk" />
    </div>
  );
}

function Widget({ title, glyph, children, className }: { title: string; glyph?: GlyphName; children: ReactNode; className?: string }) {
  return (
    <div className={["screen-widget", className].filter(Boolean).join(" ")}>
      <p className="screen-widget-title">
        {glyph && <Glyph name={glyph} size={14} />}
        {title}
      </p>
      {children}
    </div>
  );
}

/** The CEO mug, steaming, with a count of cups that only goes up. */
export function MugWidget({ playedSeconds, reducedMotion }: { playedSeconds: number; reducedMotion: boolean }) {
  const cups = 1 + Math.floor(playedSeconds / 420);
  return (
    <Widget title="Caffeine" glyph="mug" className="screen-mug">
      <div className="screen-mug-body">
        <span className="screen-mug-art" aria-hidden="true">
          <span className="screen-steam" data-still={reducedMotion || undefined}>
            <i />
            <i />
            <i />
          </span>
          <svg viewBox="0 0 48 44" width="48" height="44">
            <path d="M36 16h3.5a6 6 0 0 1 0 12H35" fill="none" stroke="#e9ecf3" strokeWidth="3.4" />
            <path d="M7 12h30v18a11 11 0 0 1-11 11h-8A11 11 0 0 1 7 30z" fill="#f4f1ea" />
            <path d="M7 12h30v4H7z" fill="#5a3a22" opacity="0.85" />
            <text x="22" y="31.5" textAnchor="middle" fontFamily="var(--font-ui)" fontWeight="900" fontSize="9" fill="#2a2f40">
              CEO
            </text>
          </svg>
        </span>
        <span className="screen-mug-text">
          <span className="screen-big-num">#{cups}</span>
          <span>cup today. Says CEO on it.</span>
        </span>
      </div>
    </Widget>
  );
}

/** The music player the headphones came with: lo-fi to automate to. */
export function MusicWidget({ seconds, reducedMotion }: { seconds: number; reducedMotion: boolean }) {
  const length = 154;
  const at = Math.floor(seconds) % length;
  const time = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return (
    <Widget title="Now playing" glyph="headphones" className="screen-music">
      <div className="screen-music-body">
        <span className="screen-album" aria-hidden="true">
          <Glyph name="music" size={22} />
        </span>
        <span className="screen-music-text">
          <span className="screen-track">lofi beats to automate to</span>
          <span className="screen-artist">Chillhop for founders</span>
        </span>
        <span className="screen-eq" data-still={reducedMotion || undefined} aria-hidden="true">
          {Array.from({ length: 5 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${-((i * 137) % 600)}ms` }} />
          ))}
        </span>
      </div>
      <span className="screen-music-time">
        <span>{time(at)}</span>
        <span className="screen-music-line">
          <span style={{ width: `${(at / length) * 100}%` }} />
        </span>
        <span>{time(length)}</span>
      </span>
    </Widget>
  );
}

/** The webcam preview, now that the ring light makes him look like a founder. */
export function WebcamWidget({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Widget title="Camera" glyph="camera" className="screen-webcam">
      <div className="screen-cam">
        <svg viewBox="0 0 160 96" preserveAspectRatio="xMidYMid slice" width="100%" height="100%" aria-hidden="true">
          <defs>
            <radialGradient id="cam-light" cx="0.5" cy="0.35" r="0.7">
              <stop offset="0" stopColor="#4a5168" />
              <stop offset="1" stopColor="#1a1d27" />
            </radialGradient>
          </defs>
          <rect width="160" height="96" fill="url(#cam-light)" />
          <rect x="18" y="20" width="26" height="34" rx="3" fill="#2c3142" />
          <path d="M44 96c2-22 16-30 36-30s34 8 36 30z" fill="#e2733f" />
          <rect x="72" y="56" width="16" height="12" rx="4" fill="#e9b48a" />
          <ellipse cx="80" cy="42" rx="17" ry="19" fill="#f2c39b" />
          <path d="M62 40c0-14 8-21 18-21s19 6 18 21c-4-6-10-9-18-9s-13 3-18 9z" fill="#3b2a22" />
          <circle cx="74" cy="44" r="1.8" fill="#2a1d18" />
          <circle cx="86" cy="44" r="1.8" fill="#2a1d18" />
          <path d="M75 52q5 4 10 0" fill="none" stroke="#a5574a" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="74.6" cy="43.4" r="0.6" fill="#fff" />
          <circle cx="86.6" cy="43.4" r="0.6" fill="#fff" />
        </svg>
        <span className="screen-cam-ring" aria-hidden="true" />
        <span className="screen-rec" data-still={reducedMotion || undefined}>
          REC
        </span>
      </div>
      <p className="screen-cam-caption">Lighting: founder. Room: hidden.</p>
    </Widget>
  );
}

// --- Dock of saved prompts -------------------------------------------------

/**
 * Saved prompts, pinned: one slot per microtask. A slot lights up once a
 * prompt is saved for it, shows how many and runs a little progress bar
 * each time they re-run the gig.
 */
export function PromptDock({ gigs, automationOne }: { gigs: GigView[]; automationOne: string }) {
  const anySaved = gigs.some((gig) => gig.agentCount > 0);
  return (
    <div className="screen-dock" data-empty={!anySaved || undefined}>
      <span className="screen-dock-label">{anySaved ? "Saved prompts" : `No ${automationOne}s yet`}</span>
      <div className="screen-dock-slots">
        {gigs.map((gig, i) => {
          const on = gig.agentCount > 0;
          return (
            <span
              key={gig.id}
              className="screen-dock-slot"
              data-on={on || undefined}
              title={on ? `${gig.name}: ${gig.agentCount} ${automationOne}${gig.agentCount > 1 ? "s" : ""}, ${formatIncome(gig.agentIncomePerSecond)}` : gig.name}
            >
              <AppTile glyph={GIG_GLYPHS[gig.id] ?? "doc"} tone={`gig${Math.min(i, 4)}` as TileTone} size={34} />
              {on && <span className="screen-dock-count">×{gig.agentCount}</span>}
              {on && (
                <span className="screen-dock-run">
                  <span style={{ transform: `scaleX(${gig.agentProgress})` }} />
                </span>
              )}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// --- Taskbar ---------------------------------------------------------------

function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

export interface TaskbarProps {
  claudeFront: boolean;
  casinoOpen: boolean;
  onClaude: () => void;
  onCasino: () => void;
  adblock: boolean;
  goodWifi: boolean;
  mug: boolean;
  headphones: boolean;
  ringLight: boolean;
  incomePerSecond: number;
  /** Shown inside the taskbar on narrow screens. */
  dock: ReactNode;
}

/** Wi-Fi as three arcs and a dot; one bar lights only the dot and the first arc. */
function WifiIcon({ full }: { full: boolean }) {
  const dim = "currentColor";
  return (
    <svg className="screen-wifi" viewBox="0 0 24 24" width="18" height="18" role="img" aria-label={full ? "Wi-Fi: full" : "Wi-Fi: one bar"} data-bars={full ? 4 : 1}>
      <g fill="none" stroke={dim} strokeWidth="2.2" strokeLinecap="round">
        <path d="M2.5 9a14 14 0 0 1 19 0" opacity={full ? 1 : 0.25} />
        <path d="M5.8 12.5a9.4 9.4 0 0 1 12.4 0" opacity={full ? 1 : 0.25} />
        <path d="M9.1 16a4.6 4.6 0 0 1 5.8 0" />
      </g>
      <circle cx="12" cy="19.2" r="1.6" fill={dim} />
    </svg>
  );
}

/** The taskbar: start button, open apps, the saved prompts on small screens, the tray and a clock. */
export function Taskbar({ claudeFront, casinoOpen, onClaude, onCasino, adblock, goodWifi, mug, headphones, ringLight, incomePerSecond, dock }: TaskbarProps) {
  const now = useClock();
  const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const day = now.toLocaleDateString("en-US", { weekday: "short" });
  return (
    <div className="screen-taskbar">
      <span className="screen-start">
        <AppTile glyph="bolt" tone="start" size={26} />
        <span>Hustle</span>
      </span>
      <span className="screen-tasks">
        <button type="button" className="screen-task" data-front={claudeFront || undefined} onClick={onClaude}>
          <AppTile glyph="claude" tone="claude" size={20} />
          Claude
        </button>
        {casinoOpen && (
          <button type="button" className="screen-task" data-front={!claudeFront || undefined} onClick={onCasino}>
            <CasinoLogo size={20} />
            Casino
          </button>
        )}
      </span>
      <span className="screen-taskbar-dock">{dock}</span>
      <span className="screen-tray">
        {incomePerSecond > 0 && <span className="screen-tray-income">{formatIncome(incomePerSecond)}</span>}
        {adblock && <Glyph name="shield" size={17} label="Ad blocker on" className="screen-tray-icon screen-tray-shield" />}
        {mug && <Glyph name="mug" size={17} label="Coffee" className="screen-tray-icon" />}
        {headphones && <Glyph name="headphones" size={17} label="Headphones" className="screen-tray-icon" />}
        {ringLight && <Glyph name="ring" size={17} label="Ring light on" className="screen-tray-icon screen-tray-ring" />}
        <WifiIcon full={goodWifi} />
        <Glyph name="battery" size={20} label="Battery low" className="screen-tray-icon screen-tray-battery" />
        <span className="screen-clock">
          <span>{day}</span>
          <span className="screen-clock-time">{time}</span>
        </span>
      </span>
    </div>
  );
}

// --- Delivery toast --------------------------------------------------------

export interface Delivery {
  id: number;
  client: string;
  gigName: string;
  payout: number;
}

/** A notification when a microtask is delivered: what the client said. */
export function DeliveryToast({ delivery }: { delivery: Delivery }) {
  return (
    <div className="screen-toast" key={delivery.id} role="status">
      <AppTile glyph="email" tone="doc" size={34} />
      <span className="screen-toast-body">
        <span className="screen-toast-head">
          <span>Client message</span>
          <span className="screen-toast-pay">+{formatPayout(delivery.payout)}</span>
        </span>
        <span className="screen-toast-text">"{delivery.client}"</span>
        <span className="screen-toast-gig">{delivery.gigName}</span>
      </span>
    </div>
  );
}
