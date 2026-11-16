import { useState } from "react";
import { CARDS_ICON } from "../art";
import { Button, Window, formatMoney, formatSignedMoney } from "../ui/kit";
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

/**
 * Placeholder from the foundation ticket: one double-or-nothing coin flip so
 * the money flow works end to end. The casino ticket replaces the body with
 * blackjack and roulette.
 */
export function CasinoWindow({ money, onResult, onClose }: CasinoWindowProps) {
  const [last, setLast] = useState<number | null>(null);
  const bet = Math.floor(money * 0.1);

  return (
    <Window title="Casino" icon={CARDS_ICON} onClose={onClose}>
      <div className="casino-placeholder">
        <p className="casino-note">Blackjack and roulette are being built. For now: a coin flip for 10% of your money.</p>
        <Button
          variant="primary"
          disabled={bet < 1}
          onClick={() => {
            const amount = Math.random() < 0.5 ? bet : -bet;
            setLast(amount);
            onResult(amount);
          }}
        >
          Flip for {formatMoney(bet)}
        </Button>
        {last !== null && (
          <p className="casino-result" data-won={last > 0}>
            {last > 0 ? "You won" : "You lost"} {formatSignedMoney(last)}
          </p>
        )}
      </div>
    </Window>
  );
}
