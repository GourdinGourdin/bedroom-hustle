import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { CasinoLogo, CasinoWindow } from "../../casino";
import type { StageViewProps } from "../types";
import { ClaudeWindow } from "./ClaudeWindow";
import {
  DeliveryToast,
  DesktopIcon,
  MugWidget,
  MusicWidget,
  PromptDock,
  StickyNote,
  Taskbar,
  WebcamWidget,
} from "./desktop";
import type { Delivery } from "./desktop";
import { CLIENT_REPLIES } from "./scripts";
import { spamPopupDue } from "./spam";
import { SpamPopup } from "./SpamPopup";
import { useDesktopDrag } from "./useDesktopDrag";
import { Wallpaper } from "./wallpaper";
import "./screen.css";

/** Each course leaves a certificate on the desktop, under this file name. */
const CERTIFICATE_NAMES: Record<string, string> = {
  "prompt-course": "Prompting.pdf",
  "hustle-course": "Hustle.pdf",
  "excel-course": "Excel.pdf",
};

/** At most one client message every this many milliseconds, so fast gigs do not spam. */
const TOAST_GAP_MS = 9000;
const TOAST_SHOW_MS = 3600;

/**
 * The Screen stage's view: the character's laptop desktop.
 *
 * Gigs are worked in the Claude window (click it to work faster). Everything
 * bought shows up on the desktop:
 * - saved prompts light up slots in the dock above the taskbar,
 * - courses leave certificates among the icons,
 * - software changes the screen: the ad blocker shows in the tray, the
 *   Wi-Fi fills the tray's bars, the code editor adds an icon, the paid plan
 *   turns Claude's window gold,
 * - comforts change the desk: a new wallpaper, a mug, a music player, a
 *   webcam lit by the ring light; the to-do note tracks the stage goal.
 */
export function ScreenView({ view, act, reducedMotion }: StageViewProps) {
  const [casinoOpen, setCasinoOpen] = useState(false);
  const [front, setFront] = useState<"claude" | "casino">("claude");
  const [claudeMin, setClaudeMin] = useRememberedFlag("screen-claude-min");
  const [selected, setSelected] = useState<string | null>(null);
  // The spam pop-up appears once per game. The rules remember it at once, so
  // the view keeps it open itself until the player closes it.
  const [spamOpen, setSpamOpen] = useState(false);
  const spamDue = spamPopupDue(view);
  useEffect(() => {
    if (!spamDue) return;
    setSpamOpen(true);
    act({ type: "spamPopupShown" });
  }, [spamDue, act]);
  const desktopRef = useRef<HTMLDivElement>(null);
  const drag = useDesktopDrag(desktopRef);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  /** Drag props for the desktop icon `id`: starting a drag selects it, like on a real desktop. */
  const iconDrag = (id: string) => ({
    itemRef: drag.itemRef(`icon-${id}`, "icon"),
    onPress: (event: ReactPointerEvent) => drag.press(`icon-${id}`, event, { onStart: () => setSelected(id) }),
  });
  const claudeId = claudeMin ? "claude-min" : "claude";
  const delivery = useDeliveries(view.stats.handGigsCompleted, view.currentGig?.name ?? "", view.currentGig?.payout ?? 0);

  const has = (id: string) => view.equipment.some((item) => item.id === id && item.owned) || view.lifestyle.some((item) => item.id === id && item.owned);
  const adblock = has("adblock");
  const goodWifi = has("wifi");
  const pro = has("pro-plan");
  const mug = has("mug");
  const headphones = has("headphones");
  const ringLight = has("ring-light");

  const openCasino = () => {
    setCasinoOpen(true);
    setFront("casino");
  };
  const dock = <PromptDock gigs={view.gigs} automationOne={view.stage.labels.automationOne} />;
  const certificates = view.skills.filter((skill) => skill.level > 0);

  return (
    <div className="screen-view" data-pro={pro || undefined}>
      <Wallpaper kind={has("wallpaper") ? "city" : "stock"} still={reducedMotion} />

      <div
        className="screen-desktop"
        ref={desktopRef}
        onPointerDown={(event) => {
          if (isBackground(event.target, event.currentTarget)) setSelected(null);
          setMenu(null);
        }}
        onContextMenu={(event) => {
          if (!isBackground(event.target, event.currentTarget)) return;
          event.preventDefault();
          const box = event.currentTarget.getBoundingClientRect();
          setMenu({
            x: Math.min(event.clientX - box.left, box.width - MENU_WIDTH - 8),
            y: Math.min(event.clientY - box.top, box.height - 48),
          });
        }}
      >
        <nav className="screen-icons" aria-label="Desktop">
          <DesktopIcon
            glyph="claude"
            tone="claude"
            label="Claude"
            open
            selected={selected === "claude"}
            onSelect={() => setSelected("claude")}
            {...iconDrag("claude")}
            onOpen={() => {
              setFront("claude");
              setClaudeMin(false);
            }}
          />
          <DesktopIcon
            glyph="cards"
            tone="casino"
            art={<CasinoLogo size={44} className="screen-icon-logo" />}
            label="Casino"
            open={casinoOpen}
            selected={selected === "casino"}
            onSelect={() => setSelected("casino")}
            {...iconDrag("casino")}
            onOpen={() => (casinoOpen && front === "casino" ? setCasinoOpen(false) : openCasino())}
          />
          {has("editor") && (
            <DesktopIcon glyph="code" tone="code" label="Code" selected={selected === "code"} onSelect={() => setSelected("code")} className="screen-icon-extra" {...iconDrag("code")} />
          )}
          {certificates.map((skill) => (
            <DesktopIcon
              key={skill.id}
              glyph="cert"
              tone="cert"
              label={CERTIFICATE_NAMES[skill.id] ?? `${skill.id}.pdf`}
              badge={skill.level > 1 ? `×${skill.level}` : undefined}
              selected={selected === skill.id}
              onSelect={() => setSelected(skill.id)}
              className="screen-icon-extra"
              {...iconDrag(skill.id)}
            />
          ))}
          <DesktopIcon glyph="doc" tone="doc" label="CV_v7.doc" selected={selected === "cv"} onSelect={() => setSelected("cv")} className="screen-icon-extra" {...iconDrag("cv")} />
          <DesktopIcon glyph="folder" tone="folder" label="Side projects" selected={selected === "folder"} onSelect={() => setSelected("folder")} className="screen-icon-extra" {...iconDrag("folder")} />
          <DesktopIcon glyph="trash" tone="trash" label="Trash" selected={selected === "trash"} onSelect={() => setSelected("trash")} className="screen-icon-extra screen-icon-trash" {...iconDrag("trash")} />
        </nav>

        <aside className="screen-widgets">
          <StickyNote view={view} />
          {mug && <MugWidget playedSeconds={view.stats.playedSeconds} reducedMotion={reducedMotion} />}
          {headphones && <MusicWidget seconds={view.stats.playedSeconds} reducedMotion={reducedMotion} />}
          {ringLight && <WebcamWidget reducedMotion={reducedMotion} />}
        </aside>

        <div className="screen-main" data-front={front}>
          <ClaudeWindow
            gig={view.currentGig}
            startable={view.gigs.filter((gig) => gig.unlocked)}
            handCompleted={view.stats.handGigsCompleted}
            pro={pro}
            goodWifi={goodWifi}
            active={front === "claude"}
            gigNoun={view.stage.labels.gig}
            reducedMotion={reducedMotion}
            act={act}
            onFocus={() => setFront("claude")}
            minimised={claudeMin}
            onToggleMinimised={() => setClaudeMin(!claudeMin)}
            itemRef={drag.itemRef(claudeId, "window")}
            onTitlePress={(event, tap) => drag.press(claudeId, event, { onTap: tap })}
          />
          {spamOpen && (
            <SpamPopup
              money={view.money}
              adblock={adblock}
              reducedMotion={reducedMotion}
              onScam={() => act({ type: "spamPopupScam" })}
              onClose={() => setSpamOpen(false)}
            />
          )}
          {casinoOpen && (
            <div
              className="screen-casino"
              ref={drag.itemRef("casino", "window")}
              onPointerDown={(event) => {
                setFront("casino");
                const target = event.target as Element;
                if (target.closest(".window-bar") && !target.closest("button")) drag.press("casino", event);
              }}
            >
              <CasinoWindow
                money={view.money}
                onResult={(amount) => act({ type: "casinoResult", amount })}
                onClose={() => {
                  setCasinoOpen(false);
                  setFront("claude");
                }}
                reducedMotion={reducedMotion}
              />
            </div>
          )}
        </div>

        <div className="screen-dock-wrap">{dock}</div>
        {menu && (
          <div className="screen-menu" role="menu" style={{ left: menu.x, top: menu.y }} onPointerDown={(event) => event.stopPropagation()}>
            <button
              type="button"
              role="menuitem"
              className="screen-menu-item"
              onClick={() => {
                drag.tidy();
                setMenu(null);
              }}
            >
              Tidy up desktop
            </button>
          </div>
        )}
        {delivery && <DeliveryToast delivery={delivery} />}
      </div>

      <Taskbar
        claudeFront={front === "claude" || !casinoOpen}
        casinoOpen={casinoOpen}
        onClaude={() => {
          // As on a real taskbar: the front window minimises, any other comes forward.
          if (front === "claude" || !casinoOpen) setClaudeMin(!claudeMin);
          else {
            setFront("claude");
            setClaudeMin(false);
          }
        }}
        onCasino={() => setFront("casino")}
        adblock={adblock}
        goodWifi={goodWifi}
        mug={mug}
        headphones={headphones}
        ringLight={ringLight}
        incomePerSecond={view.incomePerSecond}
        dock={dock}
      />
    </div>
  );
}

/** The width of the desktop's right-click menu, to keep it on screen. */
const MENU_WIDTH = 180;

/** True for a press on the empty desktop, not on an icon, window or widget. */
function isBackground(target: EventTarget, desktop: Element): boolean {
  return target === desktop || (target instanceof Element && target.matches(".screen-main, .screen-icons, .screen-widgets, .screen-dock-wrap"));
}

/**
 * A client message each time a microtask is delivered by hand, at most one
 * every few seconds, shown for a moment.
 */
function useDeliveries(handCompleted: number, gigName: string, payout: number): Delivery | null {
  const [delivery, setDelivery] = useState<Delivery | null>(null);
  const previous = useRef(handCompleted);
  const lastShown = useRef(0);
  useEffect(() => {
    const before = previous.current;
    previous.current = handCompleted;
    if (handCompleted <= before || !gigName) return;
    const now = Date.now();
    if (now - lastShown.current < TOAST_GAP_MS) return;
    lastShown.current = now;
    setDelivery({ id: handCompleted, client: CLIENT_REPLIES[handCompleted % CLIENT_REPLIES.length]!, gigName, payout });
  }, [handCompleted, gigName, payout]);
  useEffect(() => {
    if (!delivery) return;
    const timer = setTimeout(() => setDelivery(null), TOAST_SHOW_MS);
    return () => clearTimeout(timer);
  }, [delivery]);
  return delivery;
}

/** A view preference kept in this browser only; works (unremembered) without storage. */
function useRememberedFlag(key: string): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  });
  const set = (next: boolean) => {
    setOn(next);
    try {
      localStorage.setItem(key, next ? "1" : "0");
    } catch {
      // Storage blocked: the choice lasts until reload.
    }
  };
  return [on, set];
}
