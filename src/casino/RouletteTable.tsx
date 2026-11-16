import { useCallback, useEffect, useRef, useState } from "react";
import { PixelIcon } from "../art";
import { Button, formatMoney } from "../ui/kit";
import { liveStake } from "./bet";
import { ChipStack, quip, ResultBanner, StakeNote } from "./parts";
import type { Mood } from "./parts";
import { betOdds, betWins, pocketColor, spinPayout } from "./roulette";
import type { RouletteBet } from "./roulette";
import { CHIPS } from "./sprites";
import { pocketAngle, Wheel } from "./Wheel";
import type { WheelPose } from "./Wheel";

interface Spin {
  id: number;
  number: number;
  stake: number;
  bet: RouletteBet;
}

interface Landed {
  id: number;
  number: number;
  amount: number;
  bet: RouletteBet;
}

const OUTSIDE: { bet: RouletteBet; label: string }[] = [
  { bet: { kind: "red" }, label: "Red" },
  { bet: { kind: "black" }, label: "Black" },
  { bet: { kind: "odd" }, label: "Odd" },
  { bet: { kind: "even" }, label: "Even" },
];

/** The number board, three rows as on a real layout: 3, 6 … 36 on top. */
const ROWS = [3, 2, 1].map((offset) => Array.from({ length: 12 }, (_, col) => col * 3 + offset));

function sameBet(a: RouletteBet, b: RouletteBet): boolean {
  return a.kind === b.kind && (a.kind !== "number" || (b.kind === "number" && a.number === b.number));
}

function betLabel(bet: RouletteBet): string {
  return bet.kind === "number" ? `number ${bet.number}` : bet.kind;
}

const START_POSE: WheelPose = { wheel: 0.4, ball: 0.4 + pocketAngle(0), ballRadius: 31.8, lit: -1, blink: false };

export interface RouletteTableProps {
  money: number;
  bet: number;
  onResult: (amount: number) => void;
  onBusyChange: (busy: boolean) => void;
  reducedMotion: boolean;
  betBar: React.ReactNode;
  /** Screen pixels per art pixel for the wheel. */
  wheelScale: number;
}

/** The roulette table: the wheel, the betting board, the result. */
export function RouletteTable({ money, bet, onResult, onBusyChange, reducedMotion, betBar, wheelScale }: RouletteTableProps) {
  const [choice, setChoice] = useState<RouletteBet>({ kind: "red" });
  const [spin, setSpin] = useState<Spin | null>(null);
  const [pose, setPose] = useState<WheelPose>(START_POSE);
  const [last, setLast] = useState<Landed | null>(null);
  const [history, setHistory] = useState<number[]>([]);
  const [banner, setBanner] = useState(false);
  const spinRef = useRef(spin);
  spinRef.current = spin;
  const moneyRef = useRef(money);
  moneyRef.current = money;
  const resultRef = useRef(onResult);
  resultRef.current = onResult;
  const reported = useRef(0);
  const nextId = useRef(1);

  const busy = spin !== null;
  useEffect(() => onBusyChange(busy), [busy, onBusyChange]);

  const settle = (s: Spin): number => {
    const amount = spinPayout(s.bet, s.number, liveStake(s.stake, moneyRef.current));
    if (reported.current !== s.id) {
      reported.current = s.id;
      resultRef.current(amount);
    }
    return amount;
  };

  const onLanded = useCallback((landed: WheelPose) => {
    const s = spinRef.current;
    if (!s) return;
    const amount = settle(s);
    setPose(landed);
    setLast({ id: s.id, number: s.number, amount, bet: s.bet });
    setHistory((h) => [s.number, ...h].slice(0, 12));
    setBanner(true);
    setSpin(null);
  }, []);

  // Closing the window mid-spin settles the spin: the ball was already thrown.
  useEffect(
    () => () => {
      const s = spinRef.current;
      if (s) settle(s);
    },
    [],
  );

  // The win/lose plaque stays a moment, then clears the board for the next bet.
  useEffect(() => {
    if (!banner) return;
    const timer = setTimeout(() => setBanner(false), 2600);
    return () => clearTimeout(timer);
  }, [banner]);

  const throwBall = () => {
    if (bet < 1 || busy) return;
    const number = Math.floor(Math.random() * 37);
    setLast(null);
    setBanner(false);
    setPose((p) => ({ ...p, lit: -1 }));
    setSpin({ id: nextId.current++, number, stake: bet, bet: choice });
  };

  const stake = spin ? liveStake(spin.stake, money) : bet;
  const active = spin?.bet ?? last?.bet ?? choice;
  const shownBet = spin ? spin.bet : choice;
  const mood: Mood | null = last ? (last.amount > 0 ? (last.bet.kind === "number" ? "big" : "win") : "lose") : null;
  const winning = last?.number ?? null;

  const chipOn = (bet: RouletteBet) =>
    sameBet(shownBet, bet) ? <PixelIcon sprite={CHIPS.gold} scale={2} className="casino-cell-chip" /> : null;

  const cell = (n: number) => (
    <button
      key={n}
      type="button"
      className="casino-cell"
      data-color={pocketColor(n)}
      data-picked={sameBet(active, { kind: "number", number: n }) || undefined}
      data-hit={winning === n || undefined}
      disabled={busy}
      onClick={() => setChoice({ kind: "number", number: n })}
      aria-label={`Bet on ${n}, pays 35 to 1`}
      aria-pressed={sameBet(choice, { kind: "number", number: n })}
    >
      <span>{n}</span>
      {chipOn({ kind: "number", number: n })}
    </button>
  );

  return (
    <div className="casino-game">
      <div className="casino-felt casino-felt-rl" data-mood={mood ?? undefined}>
        <div className="casino-wheel-area">
          <div className="casino-wheel-frame">
            <Wheel
              rest={pose}
              spin={spin ? { number: spin.number, id: spin.id } : null}
              onLanded={onLanded}
              reducedMotion={reducedMotion}
              scale={wheelScale}
            />
            <span className="casino-wheel-pointer" aria-hidden="true" />
          </div>
          <div className="casino-readout">
            <div className="casino-plaque frame frame-inset" data-color={last ? pocketColor(last.number) : undefined}>
              {spin ? (
                <span className="casino-plaque-spin">No more bets</span>
              ) : last ? (
                <>
                  <span className="casino-plaque-num">{last.number}</span>
                  <span className="casino-plaque-sub">
                    {last.number === 0 ? "Zero" : `${pocketColor(last.number)} · ${last.number % 2 ? "odd" : "even"}`}
                  </span>
                </>
              ) : (
                <span className="casino-plaque-spin">Place your bet</span>
              )}
            </div>
            <ol className="casino-history" aria-label="Last numbers">
              {history.map((n, i) => (
                <li key={`${history.length - i}`} data-color={pocketColor(n)}>
                  {n}
                </li>
              ))}
              {history.length === 0 && <li className="casino-history-empty">History</li>}
            </ol>
            <span className="casino-spot">
              <ChipStack amount={stake} label={`${formatMoney(stake)} on ${shownBet.kind === "number" ? shownBet.number : shownBet.kind}`} />
            </span>
          </div>
        </div>

        <div className="casino-board" role="group" aria-label="Betting board">
          <div className="casino-numbers">
            <button
              type="button"
              className="casino-cell casino-cell-zero"
              data-color="green"
              data-picked={sameBet(active, { kind: "number", number: 0 }) || undefined}
              data-hit={winning === 0 || undefined}
              disabled={busy}
              onClick={() => setChoice({ kind: "number", number: 0 })}
              aria-label="Bet on 0, pays 35 to 1"
              aria-pressed={sameBet(choice, { kind: "number", number: 0 })}
            >
              <span>0</span>
              {chipOn({ kind: "number", number: 0 })}
            </button>
            {ROWS.map((row) => row.map(cell))}
          </div>
          <div className="casino-outside">
            {OUTSIDE.map(({ bet: b, label }) => (
              <button
                key={label}
                type="button"
                className="casino-cell casino-cell-out"
                data-kind={b.kind}
                data-picked={sameBet(active, b) || undefined}
                data-hit={(last && winning !== null && betWins(b, winning)) || undefined}
                disabled={busy}
                onClick={() => setChoice(b)}
                aria-pressed={sameBet(choice, b)}
              >
                {(b.kind === "red" || b.kind === "black") && <span className="casino-diamond" data-kind={b.kind} />}
                <span>{label}</span>
                <span className="casino-odds">{betOdds(b)}:1</span>
                {chipOn(b)}
              </button>
            ))}
          </div>
          <p className="casino-board-note">Single number pays 35:1 · Zero loses red, black, odd and even</p>
        </div>

        {banner && last && mood && (
          <ResultBanner
            onDismiss={() => setBanner(false)}
            mood={mood}
            title={last.amount > 0 ? (last.bet.kind === "number" ? "Straight up!" : "Winner") : "House wins"}
            amount={last.amount}
            quip={quip(mood, last.id)}
          />
        )}
      </div>

      {spin && <StakeNote stake={stake} asked={spin.stake} />}

      <div className="casino-rail">
        {!busy && betBar}
        <div className="casino-actions">
          <Button size="lg" variant="primary" disabled={busy || bet < 1} onClick={throwBall}>
            {busy ? "Spinning…" : bet < 1 ? "Need $1 to play" : `Spin · ${formatMoney(bet)} on ${betLabel(choice)}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
