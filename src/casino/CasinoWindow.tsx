import { useEffect, useRef, useState } from "react";
import { Window, formatMoney, formatSignedMoney } from "../ui/kit";
import { clampBet, quickBet } from "./bet";
import { BlackjackTable } from "./BlackjackTable";
import { BetBar, Chip } from "./parts";
import { RouletteTable } from "./RouletteTable";
import "./casino.css";

/**
 * The casino's fixed entry point. The Screen stage opens this window from its
 * desktop; the casino talks to the game only through these props.
 */
export interface CasinoWindowProps {
  /** The money in hand: the most the player can bet. */
  money: number;
  /**
   * Reports one finished game: the signed amount won (positive) or lost
   * (negative). The rules apply it and track it as the casino net.
   */
  onResult: (amount: number) => void;
  /** Closes the window. */
  onClose: () => void;
  /** True when the player asked for less motion: skip card and wheel animations. */
  reducedMotion: boolean;
}

type Game = "blackjack" | "roulette";

/** The window's own width, to size the wheel by whole pixel steps. */
function useWidth(): [React.RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/**
 * The casino: blackjack and roulette for in-game money. The bet is never
 * more than the money in hand; each finished game reports one signed amount
 * through `onResult`.
 */
export function CasinoWindow({ money, onResult, onClose, reducedMotion }: CasinoWindowProps) {
  const [game, setGame] = useState<Game>("blackjack");
  const [bet, setBet] = useState(() => quickBet(0.1, money));
  const [busy, setBusy] = useState(false);
  const [net, setNet] = useState(0);
  const [ref, width] = useWidth();

  const shownBet = clampBet(bet, money);
  const report = (amount: number) => {
    setNet((n) => n + amount);
    onResult(amount);
  };
  const betBar = <BetBar money={money} bet={bet} setBet={setBet} locked={busy} />;
  const shared = { money, bet: shownBet, onResult: report, onBusyChange: setBusy, reducedMotion, betBar };

  return (
    <Window
      title={
        <>
          <span className="casino-title-chip" aria-hidden="true">
            <Chip color="red" />
          </span>
          Casino
        </>
      }
      onClose={onClose}
      className="casino-window"
    >
      <div className="casino" ref={ref} data-motion={reducedMotion ? "reduced" : "full"}>
        <header className="casino-marquee">
          <span className="casino-bulbs" aria-hidden="true" />
          <div className="casino-marquee-inner">
            <Chip color="red" />
            <div className="casino-marquee-text">
              <span className="casino-name">High Variance Club</span>
              <span className="casino-tagline">Diversify your income streams</span>
            </div>
            <Chip color="gold" />
          </div>
        </header>

        <div className="casino-bar">
          <nav className="casino-tabs" role="tablist" aria-label="Games">
            {(["blackjack", "roulette"] as const).map((id) => (
              <button
                key={id}
                type="button"
                role="tab"
                className="casino-tab"
                aria-selected={game === id}
                disabled={busy && game !== id}
                onClick={() => setGame(id)}
              >
                {id === "blackjack" ? "Blackjack" : "Roulette"}
              </button>
            ))}
          </nav>
          <div className="casino-wallet">
            <span className="casino-caps">Wallet</span>
            <span className="casino-wallet-money">{formatMoney(money)}</span>
            {net !== 0 && (
              <span className="casino-wallet-net" data-up={net > 0 || undefined} title="Won or lost this visit">
                {formatSignedMoney(net)}
              </span>
            )}
          </div>
        </div>

        {game === "blackjack" ? (
          <BlackjackTable key="bj" {...shared} />
        ) : (
          <RouletteTable key="rl" {...shared} wheelSize={width >= 520 ? 264 : width >= 380 ? 196 : 176} />
        )}

        <p className="casino-fine">In-game money only. The house edge is real; the money is not.</p>
      </div>
    </Window>
  );
}
