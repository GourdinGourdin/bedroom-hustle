import { useState } from "react";
import type { ReactNode } from "react";
import { PixelIcon } from "../art";
import { Button, formatMoney, formatSignedMoney } from "../ui/kit";
import type { Card } from "./blackjack";
import { clampBet, maxBet, quickBet } from "./bet";
import { CARD_BACK, CHIPS, cardName, cardSprite, chipStack } from "./sprites";

/** A playing card, face up or face down. Plays a deal or flip animation when it appears. */
export function PlayingCard({ card, faceUp, motion }: { card: Card; faceUp: boolean; motion: "deal" | "flip" | "none" }) {
  return (
    <span className="casino-card" data-motion={motion}>
      <PixelIcon sprite={faceUp ? cardSprite(card) : CARD_BACK} scale={3} label={faceUp ? cardName(card) : "Face-down card"} />
    </span>
  );
}

/** A pile of chips for a bet: more chips, and richer colours, for bigger bets. */
export function ChipStack({ amount, label }: { amount: number; label?: ReactNode }) {
  const chips = chipStack(amount);
  return (
    <span className="casino-stack">
      <span className="casino-stack-chips" aria-hidden="true">
        {chips.length === 0 && <span className="casino-stack-empty" />}
        {chips.map((color, i) => (
          <PixelIcon key={i} sprite={CHIPS[color]} scale={3} className="casino-stack-chip" />
        ))}
      </span>
      {label !== undefined && <span className="casino-stack-label">{label}</span>}
    </span>
  );
}

export interface BetBarProps {
  money: number;
  /** The bet asked for (kept between 1 and the money when shown). */
  bet: number;
  setBet: (bet: number) => void;
  /** True while a game is in progress: the bet is fixed. */
  locked: boolean;
}

/** Picks the bet: a typed amount from 1 to the money in hand, or 10%, 50%, all in. */
export function BetBar({ money, bet, setBet, locked }: BetBarProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const max = maxBet(money);
  const shown = clampBet(bet, money);
  const broke = max < 1;
  return (
    <div className="casino-bet" data-locked={locked || undefined}>
      <label className="casino-bet-field">
        <span className="casino-caps">Bet</span>
        <span className="casino-bet-input frame frame-inset">
          <span aria-hidden="true">$</span>
          <input
            type="text"
            inputMode="numeric"
            aria-label={`Bet, from $1 to ${formatMoney(max)}`}
            value={draft ?? (broke ? "0" : String(shown))}
            disabled={locked || broke}
            onChange={(event) => {
              const digits = event.target.value.replace(/[^0-9]/g, "").slice(0, 15);
              setDraft(digits);
              if (digits) setBet(Number(digits));
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(event) => {
              if (event.key === "Enter") (event.target as HTMLInputElement).blur();
            }}
          />
        </span>
      </label>
      <div className="casino-quick">
        <Button size="sm" disabled={locked || broke} onClick={() => setBet(quickBet(0.1, money))}>
          10%
        </Button>
        <Button size="sm" disabled={locked || broke} onClick={() => setBet(quickBet(0.5, money))}>
          50%
        </Button>
        <Button size="sm" variant="danger" disabled={locked || broke} onClick={() => setBet(quickBet(1, money))}>
          All in
        </Button>
      </div>
    </div>
  );
}

export type Mood = "win" | "big" | "lose" | "push";

/** The win/lose moment: a plaque over the table. */
export function ResultBanner({
  mood,
  title,
  amount,
  quip,
  onDismiss,
}: {
  mood: Mood;
  title: string;
  amount: number;
  quip: string;
  onDismiss?: () => void;
}) {
  return (
    <div className="casino-banner" data-mood={mood} role="status" onClick={onDismiss}>
      <span className="casino-banner-title">{title}</span>
      <span className="casino-banner-amount">{amount === 0 ? "Bet returned" : formatSignedMoney(amount)}</span>
      <span className="casino-banner-quip">{quip}</span>
    </div>
  );
}

const QUIPS: Record<Mood, readonly string[]> = {
  big: ["Pure skill. Put it on LinkedIn.", "Screenshot this for the thread.", "This is what conviction looks like."],
  win: ["Up only.", "You are basically a quant now.", "Compounding, but faster.", "Alpha, allegedly."],
  lose: [
    "The house thanks you for your liquidity.",
    "Think of it as a learning expense.",
    "Variance. Definitely variance.",
    "Your edge is still in beta.",
  ],
  push: ["Net zero. Very carbon neutral.", "A perfectly hedged position.", "Nothing gained, nothing learned."],
};

/** A quip for the result: picked by the game count, so it changes every game. */
export function quip(mood: Mood, game: number): string {
  const lines = QUIPS[mood];
  return lines[game % lines.length]!;
}

/** A note shown when the player spent money mid-game and the stake shrank. */
export function StakeNote({ stake, asked }: { stake: number; asked: number }) {
  if (stake >= asked) return null;
  return (
    <p className="casino-stake-note">
      You spent some of the stake: this game now plays for {formatMoney(stake)}.
    </p>
  );
}
