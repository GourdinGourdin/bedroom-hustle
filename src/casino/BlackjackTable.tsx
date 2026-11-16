import { useEffect, useRef, useState } from "react";
import { PixelIcon } from "../art";
import { Button, formatMoney } from "../ui/kit";
import { liveStake } from "./bet";
import { dealHand, handValue, hit, payout, shuffleDeck, stand } from "./blackjack";
import type { BlackjackHand, Card, Outcome } from "./blackjack";
import { ChipStack, PlayingCard, quip, ResultBanner, StakeNote } from "./parts";
import type { Mood } from "./parts";
import { CARD_BACK } from "./sprites";

/** One hand at the table, with how far its cards have been shown. */
interface Round {
  id: number;
  hand: BlackjackHand;
  /** The bet when the hand was dealt. */
  stake: number;
  /** How many of the four opening cards are on the table. */
  dealt: number;
  /** How many dealer cards are face up (the hole card is the second). */
  dealerUp: number;
  /** The amount reported when the hand was settled; null until then. */
  settled: number | null;
  /** The stake the hand was settled for (less than `stake` if the player spent money mid-hand). */
  settledStake: number;
}

const DEAL_MS = 230;
const DEALER_MS = 560;

const RESULT_TEXT: Record<Outcome, { title: string; mood: Mood }> = {
  natural: { title: "Blackjack!", mood: "big" },
  win: { title: "You win", mood: "win" },
  dealerBust: { title: "Dealer busts", mood: "win" },
  push: { title: "Push", mood: "push" },
  lose: { title: "Dealer wins", mood: "lose" },
  bust: { title: "Bust", mood: "lose" },
  dealerNatural: { title: "Dealer blackjack", mood: "lose" },
};

export interface BlackjackTableProps {
  money: number;
  /** The bet for the next hand, already between 1 and the money. */
  bet: number;
  onResult: (amount: number) => void;
  onBusyChange: (busy: boolean) => void;
  reducedMotion: boolean;
  betBar: React.ReactNode;
}

function Total({ cards, label }: { cards: readonly Card[]; label: string }) {
  if (cards.length === 0) return <span className="casino-seat-label">{label}</span>;
  const { total, soft } = handValue(cards);
  return (
    <span className="casino-seat-label">
      {label}
      <span className="casino-total" data-bust={total > 21 || undefined}>
        {soft && total < 21 ? `${total - 10}/${total}` : total}
      </span>
    </span>
  );
}

/** The blackjack table: felt, dealer and player hands, the bet, hit and stand. */
export function BlackjackTable({ money, bet, onResult, onBusyChange, reducedMotion, betBar }: BlackjackTableProps) {
  const [round, setRound] = useState<Round | null>(null);
  const roundRef = useRef(round);
  roundRef.current = round;
  const moneyRef = useRef(money);
  moneyRef.current = money;
  const resultRef = useRef(onResult);
  resultRef.current = onResult;
  const nextId = useRef(1);

  const busy = round !== null && round.settled === null;
  useEffect(() => onBusyChange(busy), [busy, onBusyChange]);

  // Step the reveal: opening cards one by one, then the dealer's cards, then settle.
  useEffect(() => {
    if (!round || round.settled !== null) return;
    const { hand } = round;
    let next: (() => void) | null = null;
    let wait = 0;
    if (round.dealt < 4) {
      next = () => setRound((r) => r && { ...r, dealt: reducedMotion ? 4 : r.dealt + 1 });
      wait = reducedMotion ? 0 : DEAL_MS;
    } else if (hand.outcome && round.dealerUp < hand.dealer.length) {
      next = () =>
        setRound((r) => r && { ...r, dealerUp: reducedMotion ? hand.dealer.length : r.dealerUp + 1 });
      wait = reducedMotion ? 0 : round.dealerUp === 1 ? 380 : DEALER_MS;
    } else if (hand.outcome) {
      const outcome = hand.outcome;
      next = () => {
        const settledStake = liveStake(round.stake, moneyRef.current);
        const amount = payout(outcome, settledStake);
        resultRef.current(amount);
        setRound((r) => r && { ...r, settled: amount, settledStake });
      };
      wait = reducedMotion ? 0 : 250;
    }
    if (!next) return;
    const timer = setTimeout(next, wait);
    return () => clearTimeout(timer);
  }, [round, reducedMotion]);

  // Closing the window mid-hand stands and settles it, so a bad hand can't be walked away from.
  useEffect(
    () => () => {
      const r = roundRef.current;
      if (!r || r.settled !== null) return;
      const hand = r.hand.outcome ? r.hand : stand(r.hand);
      resultRef.current(payout(hand.outcome!, liveStake(r.stake, moneyRef.current)));
    },
    [],
  );

  const deal = () => {
    if (bet < 1 || busy) return;
    const hand = dealHand(shuffleDeck(Math.random));
    setRound({
      id: nextId.current++,
      hand,
      stake: bet,
      dealt: reducedMotion ? 4 : 0,
      dealerUp: 1,
      settled: null,
      settledStake: bet,
    });
  };

  const playing = round !== null && round.dealt >= 4 && round.hand.outcome === null;
  const act = (move: typeof hit) => setRound((r) => (r && !r.hand.outcome ? { ...r, hand: move(r.hand) } : r));

  const hand = round?.hand;
  const playerCards = hand ? hand.player.filter((_, i) => (i === 0 ? round.dealt >= 1 : i === 1 ? round.dealt >= 3 : true)) : [];
  const dealerCards = hand
    ? hand.dealer
        .map((card, i) => ({ card, i }))
        .filter(({ i }) => (i === 0 ? round.dealt >= 2 : i === 1 ? round.dealt >= 4 : i < round.dealerUp))
    : [];
  const dealerFaceUp = dealerCards.filter(({ i }) => i < (round?.dealerUp ?? 0)).map(({ card }) => card);
  const stake = !round ? bet : round.settled !== null ? round.settledStake : liveStake(round.stake, money);
  const result = round?.settled != null && round.hand.outcome ? RESULT_TEXT[round.hand.outcome] : null;
  const motion = reducedMotion ? "none" : "deal";

  return (
    <div className="casino-game">
      <div className="casino-felt casino-felt-bj" data-mood={result?.mood}>
        <div className="casino-shoe" aria-hidden="true">
          <PixelIcon sprite={CARD_BACK} scale={2} />
          <PixelIcon sprite={CARD_BACK} scale={2} />
          <PixelIcon sprite={CARD_BACK} scale={2} />
        </div>

        <div className="casino-seat">
          <Total cards={dealerFaceUp} label="Dealer" />
          <div className="casino-hand" data-count={dealerCards.length}>
            {dealerCards.map(({ card, i }) => {
              const up = i < (round?.dealerUp ?? 0);
              return (
                <PlayingCard
                  key={`${round!.id}-d${i}-${up}`}
                  card={card}
                  faceUp={up}
                  motion={reducedMotion ? "none" : up && i === 1 ? "flip" : "deal"}
                />
              );
            })}
            {dealerCards.length === 0 && <span className="casino-hand-slot" />}
          </div>
        </div>

        <div className="casino-middle">
          {result && round ? (
            <ResultBanner
              mood={result.mood}
              title={result.title}
              amount={round.settled!}
              quip={quip(result.mood, round.id)}
            />
          ) : (
            <div className="casino-print" aria-hidden="true">
              <span className="casino-print-main">Blackjack pays 3 to 2</span>
              <span className="casino-print-sub">Dealer stands on all 17s</span>
            </div>
          )}
        </div>

        <div className="casino-seat casino-seat-player">
          <div className="casino-hand" data-count={playerCards.length}>
            {playerCards.map((card, i) => (
              <PlayingCard key={`${round!.id}-p${i}`} card={card} faceUp motion={motion} />
            ))}
            {playerCards.length === 0 && <span className="casino-hand-slot" />}
          </div>
          <div className="casino-seat-foot">
            <Total cards={playerCards} label="You" />
            <span className="casino-spot">
              <ChipStack amount={stake} label={formatMoney(stake)} />
            </span>
          </div>
        </div>

      </div>

      {round && busy && <StakeNote stake={stake} asked={round.stake} />}

      <div className="casino-rail">
        {busy ? (
          <div className="casino-actions">
            <Button size="lg" variant="buy" disabled={!playing} onClick={() => act(hit)}>
              Hit
            </Button>
            <Button size="lg" variant="danger" disabled={!playing} onClick={() => act(stand)}>
              Stand
            </Button>
          </div>
        ) : (
          <>
            {betBar}
            <div className="casino-actions">
              <Button size="lg" variant="primary" disabled={bet < 1} onClick={deal}>
                {bet < 1 ? "Need $1 to play" : round ? `Deal again · ${formatMoney(bet)}` : `Deal · ${formatMoney(bet)}`}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
