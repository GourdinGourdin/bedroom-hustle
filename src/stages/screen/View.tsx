import { useEffect, useRef, useState } from "react";
import { CARDS_ICON } from "../../art";
import { CasinoWindow } from "../../casino";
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
  Wallpaper,
  WebcamWidget,
} from "./desktop";
import type { Delivery } from "./desktop";
import { claudeAppIcon, icons } from "./icons";
import { CLIENT_REPLIES } from "./scripts";
import { spamPopupDue } from "./spam";
import { SpamPopup } from "./SpamPopup";
import { CERT_ICON, DOC_ICON, FOLDER_ICON, TRASH_ICON } from "./sprites";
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
      <Wallpaper data={{ kind: has("wallpaper") ? "city" : "stock", reducedMotion }} />

      <div className="screen-desktop" onPointerDown={(event) => event.target === event.currentTarget && setSelected(null)}>
        <nav className="screen-icons" aria-label="Desktop">
          <DesktopIcon
            sprite={claudeAppIcon}
            label="Claude"
            open
            selected={selected === "claude"}
            onSelect={() => setSelected("claude")}
            onOpen={() => {
              setFront("claude");
              setClaudeMin(false);
            }}
          />
          <DesktopIcon
            sprite={CARDS_ICON}
            label="Casino"
            open={casinoOpen}
            selected={selected === "casino"}
            onSelect={() => setSelected("casino")}
            onOpen={() => (casinoOpen && front === "casino" ? setCasinoOpen(false) : openCasino())}
          />
          {has("editor") && (
            <DesktopIcon sprite={icons.editor!} label="Code" selected={selected === "code"} onSelect={() => setSelected("code")} className="screen-icon-extra" />
          )}
          {certificates.map((skill) => (
            <DesktopIcon
              key={skill.id}
              sprite={CERT_ICON}
              label={CERTIFICATE_NAMES[skill.id] ?? `${skill.id}.pdf`}
              badge={skill.level > 1 ? `×${skill.level}` : undefined}
              selected={selected === skill.id}
              onSelect={() => setSelected(skill.id)}
              className="screen-icon-extra"
            />
          ))}
          <DesktopIcon sprite={DOC_ICON} label="CV_v7.doc" selected={selected === "cv"} onSelect={() => setSelected("cv")} className="screen-icon-extra" />
          <DesktopIcon sprite={FOLDER_ICON} label="Side projects" selected={selected === "folder"} onSelect={() => setSelected("folder")} className="screen-icon-extra" />
          <DesktopIcon sprite={TRASH_ICON} label="Trash" selected={selected === "trash"} onSelect={() => setSelected("trash")} className="screen-icon-extra screen-icon-trash" />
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
            <div className="screen-casino" onPointerDown={() => setFront("casino")}>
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
