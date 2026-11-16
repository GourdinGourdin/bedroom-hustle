import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { PixelIcon, PixelScene } from "../../art";
import type { PixelSprite } from "../../art";
import type { GameView, GigView } from "../../rules/rules";
import { ProgressBar, Window, formatIncome, formatMoney, formatPayout } from "../../ui/kit";
import { icons } from "./icons";
import {
  CASSETTE_ICON,
  GIFT_ICON,
  START_BOLT,
  TRAY_BATTERY,
  TRAY_HEADPHONES,
  TRAY_MUG,
  TRAY_SHIELD,
  WEBCAM_PORTRAIT,
} from "./sprites";
import { WALLPAPER_SCALE, setupWallpaper } from "./wallpaper";
import type { WallpaperData } from "./wallpaper";

/*
 * The pieces of the desktop around the Claude window: wallpaper, icons,
 * widgets, the pop-up ad, the dock of saved prompts and the taskbar. Each
 * draws only from what it is given; none of them holds game state.
 */

// --- Wallpaper -------------------------------------------------------------

/**
 * The wallpaper scene, rebuilt at the desktop's size (in art pixels) so its
 * pixels are always WALLPAPER_SCALE screen pixels square.
 */
export function Wallpaper({ data }: { data: WallpaperData }) {
  const host = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<[number, number] | null>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const measure = () => {
      const w = Math.max(1, Math.ceil(element.clientWidth / WALLPAPER_SCALE));
      const h = Math.max(1, Math.ceil(element.clientHeight / WALLPAPER_SCALE));
      setSize((old) => (old && old[0] === w && old[1] === h ? old : [w, h]));
    };
    measure();
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(measure, 120);
    });
    observer.observe(element);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);
  return (
    <div ref={host} className="screen-wallpaper">
      {size && (
        <PixelScene key={`${size[0]}x${size[1]}`} width={size[0]} height={size[1]} fit="cover" data={data} setup={setupWallpaper} />
      )}
    </div>
  );
}

// --- Desktop icons ---------------------------------------------------------

export interface DesktopIconProps {
  sprite: PixelSprite;
  label: string;
  selected: boolean;
  /** A small count in the corner, e.g. a course's level. */
  badge?: string;
  /** Marks an app that is open. */
  open?: boolean;
  onSelect: () => void;
  onOpen?: () => void;
  className?: string;
}

/** A desktop icon: click selects it; for apps, click also opens them. */
export function DesktopIcon({ sprite, label, selected, badge, open, onSelect, onOpen, className }: DesktopIconProps) {
  return (
    <button
      type="button"
      className={["screen-icon", className].filter(Boolean).join(" ")}
      data-selected={selected || undefined}
      data-open={open || undefined}
      onClick={() => {
        onSelect();
        onOpen?.();
      }}
    >
      <span className="screen-icon-art">
        <PixelIcon sprite={sprite} scale={2} />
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
                {item.owned ? "x" : ""}
              </span>
              {item.name}
            </li>
          ))}
      </ul>
      <p className="screen-sticky-goal">
        <PixelIcon sprite={icons["real-desk"]!} scale={1} />
        <span>{goal.name.toUpperCase()}!!</span>
      </p>
      <p className="screen-sticky-sum">
        <span>{formatMoney(Math.min(view.money, goal.price))}</span>
        <span>/ {formatMoney(goal.price)}</span>
      </p>
      <ProgressBar value={goal.progress} tone="gold" size="sm" segments={12} label="Saved towards a real desk" />
    </div>
  );
}

function Widget({ title, sprite, children, className }: { title: string; sprite?: PixelSprite; children: ReactNode; className?: string }) {
  return (
    <div className={["frame", "frame-raised", "screen-widget", className].filter(Boolean).join(" ")}>
      <p className="screen-widget-title">
        {sprite && <PixelIcon sprite={sprite} scale={1} />}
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
    <Widget title="Caffeine" className="screen-mug">
      <div className="screen-mug-body">
        <span className="screen-mug-art">
          <span className="screen-steam" data-still={reducedMotion || undefined} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <PixelIcon sprite={icons.mug!} scale={3} />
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
    <Widget title="Now playing" className="screen-music">
      <div className="screen-music-body">
        <span className="screen-cassette">
          <PixelIcon sprite={CASSETTE_ICON} scale={2} />
        </span>
        <span className="screen-music-text">
          <span className="screen-track">lofi beats to automate to</span>
          <span className="screen-eq" data-still={reducedMotion || undefined} aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${-((i * 137) % 600)}ms` }} />
            ))}
          </span>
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
    <Widget title="Camera" className="screen-webcam">
      <div className="screen-cam">
        <PixelIcon sprite={WEBCAM_PORTRAIT} scale={3} />
        <span className="screen-cam-ring" aria-hidden="true" />
        <span className="screen-rec" data-still={reducedMotion || undefined}>
          REC
        </span>
      </div>
      <p className="screen-cam-caption">Lighting: founder. Room: hidden.</p>
    </Widget>
  );
}

// --- Pop-up ad -------------------------------------------------------------

const ADS = [
  { title: "!! WINNER !!", text: "You are visitor 1,000,000! Claim your FREE GPU now", cta: "CLAIM" },
  { title: "Hot offer", text: "AI agents in YOUR area want to automate you", cta: "MEET THEM" },
  { title: "Limited time", text: "Make $10K/day with this ONE prompt (gurus hate it)", cta: "LEARN MORE" },
];

/**
 * The ad that keeps popping up until the ad blocker is bought. Closing it
 * only buys half a minute.
 */
export function AdPopup({ reducedMotion }: { reducedMotion: boolean }) {
  const [hiddenUntil, setHiddenUntil] = useState(0);
  const [index, setIndex] = useState(0);
  const [, setNow] = useState(0);
  useEffect(() => {
    if (!hiddenUntil) return;
    const timer = setTimeout(() => {
      setIndex((i) => (i + 1) % ADS.length);
      setHiddenUntil(0);
      setNow(Date.now());
    }, Math.max(0, hiddenUntil - Date.now()));
    return () => clearTimeout(timer);
  }, [hiddenUntil]);
  if (hiddenUntil) return null;
  const ad = ADS[index]!;
  return (
    <div className="screen-ad" data-still={reducedMotion || undefined}>
      <Window title={ad.title} icon={GIFT_ICON} active onClose={() => setHiddenUntil(Date.now() + 30_000)}>
        <div className="screen-ad-body">
          <span className="screen-ad-gift">
            <PixelIcon sprite={GIFT_ICON} scale={2} />
          </span>
          <p>{ad.text}</p>
          <button type="button" className="screen-ad-cta" onClick={() => setIndex((i) => (i + 1) % ADS.length)}>
            {ad.cta}
          </button>
        </div>
      </Window>
    </div>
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
        {gigs.map((gig) => {
          const on = gig.agentCount > 0;
          return (
            <span
              key={gig.id}
              className="screen-dock-slot"
              data-on={on || undefined}
              title={on ? `${gig.name}: ${gig.agentCount} ${automationOne}${gig.agentCount > 1 ? "s" : ""}, ${formatIncome(gig.agentIncomePerSecond)}` : gig.name}
            >
              <PixelIcon sprite={icons[gig.id]!} scale={2} />
              {on && <span className="screen-dock-count">x{gig.agentCount}</span>}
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

/** The taskbar: start button, open apps, the saved prompts on small screens, the tray and a clock. */
export function Taskbar({ claudeFront, casinoOpen, onClaude, onCasino, adblock, goodWifi, mug, headphones, ringLight, incomePerSecond, dock }: TaskbarProps) {
  const now = useClock();
  const time = now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const day = now.toLocaleDateString("en-US", { weekday: "short" });
  return (
    <div className="screen-taskbar">
      <span className="screen-start">
        <PixelIcon sprite={START_BOLT} scale={2} />
        <span>Hustle</span>
      </span>
      <span className="screen-tasks">
        <button type="button" className="screen-task" data-front={claudeFront || undefined} onClick={onClaude}>
          Claude
        </button>
        {casinoOpen && (
          <button type="button" className="screen-task" data-front={!claudeFront || undefined} onClick={onCasino}>
            Casino
          </button>
        )}
      </span>
      <span className="screen-taskbar-dock">{dock}</span>
      <span className="screen-tray">
        {incomePerSecond > 0 && <span className="screen-tray-income">{formatIncome(incomePerSecond)}</span>}
        {adblock && <PixelIcon sprite={TRAY_SHIELD} scale={2} label="Ad blocker on" />}
        {mug && <PixelIcon sprite={TRAY_MUG} scale={2} label="Coffee" />}
        {headphones && <PixelIcon sprite={TRAY_HEADPHONES} scale={2} label="Headphones" />}
        {ringLight && <PixelIcon sprite={icons["ring-light"]!} scale={1} label="Ring light on" />}
        <span className="screen-wifi" data-bars={goodWifi ? 4 : 1} role="img" aria-label={goodWifi ? "Wi-Fi: full" : "Wi-Fi: one bar"}>
          <i />
          <i />
          <i />
          <i />
        </span>
        <PixelIcon sprite={TRAY_BATTERY} scale={2} label="Battery low" />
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
      <span className="screen-toast-head">
        <span>Client message</span>
        <span className="screen-toast-pay">+{formatPayout(delivery.payout)}</span>
      </span>
      <span className="screen-toast-text">"{delivery.client}"</span>
      <span className="screen-toast-gig">{delivery.gigName}</span>
    </div>
  );
}
