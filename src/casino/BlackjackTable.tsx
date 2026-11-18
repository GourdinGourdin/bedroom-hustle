import { useEffect, useRef, useState } from "react";
import { Button, formatMoney } from "../ui/kit";
import { canAddStake, liveStake } from "./bet";
import {
  betUnits,
  canDouble,
  canSplit,
  dealRound,
  double,
  finishRound,
  handValue,
  hit,
  settle,
  shuffleDeck,
  split,
  stand,
} from "./blackjack";
import type { BlackjackRound, Card, Outcome, PlayerHand } from "./blackjack";
import { CardBack, ChipStack, PlayingCard, quip, ResultBanner, StakeNote } from "./parts";
import type { Mood } from "./parts";

/** One round at the table, with how far its cards have been shown. */
interface Seat {
  id: number;
  round: BlackjackRound;
  /** The opening bet when the round was dealt. */
  stake: number;
  /** How many of the four opening cards are on the table. */
  dealt: number;
  /** How many dealer cards are face up (the hole card is the second). */
  dealerUp: number;
  /** The amount reported when the round was settled; null until then. */
  settled: number | null;
  /** The opening bet the round was settled for (less than `stake` if the player spent money mid-round). */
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

/** The short tag a split hand wears once the round is over. */
const HAND_TAG: Record<Outcome, string> = {
  natural: "Blackjack",
  win: "Win",
  dealerBust: "Win",
  push: "Push",
  lose: "Lose",
  bust: "Bust",
  dealerNatural: "Lose",
};

/** The banner for a whole round: one hand reads as before; a split sums up both. */
function roundResult(round: BlackjackRound, amount: number): { title: string; mood: Mood } {
  if (round.hands.length === 1) {
    const doubled = round.hands[0]!.bets === 2;
    const text = RESULT_TEXT[round.hands[0]!.outcome!];
    return doubled && text.mood === "win" ? { title: "Double win", mood: "big" } : text;
  }
  if (amount > 0) return { title: "Split pays", mood: "win" };
  if (amount < 0) return { title: "Split loses", mood: "lose" };
  return { title: "Split evens out", mood: "push" };
}

export interface BlackjackTableProps {
  money: number;
  /** The bet for the next hand, already between 1 and the money. */
  bet: number;
  onResult: (amount: number) => void;
  onBusyChange: (busy: boolean) => void;
  reducedMotion: boolean;
  betBar: React.ReactNode;
}

function Total({ cards, label }: { cards: readonly Card[]; label?: string }) {
  if (cards.length === 0) return label ? <span className="casino-seat-label">{label}</span> : null;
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

/** One of the player's hands: its cards, total and the chips riding on it. */
function HandSpot({
  seatId,
  index,
  hand,
  cards,
  stake,
  label,
  active,
  waiting,
  settled,
  motion,
}: {
  seatId: number;
  index: number;
  hand: PlayerHand;
  cards: readonly Card[];
  stake: number;
  label?: string;
  /** The hand being played, when there are two. */
  active: boolean;
  /** The other hand of a split, waiting its turn or already played. */
  waiting: boolean;
  settled: boolean;
  motion: "deal" | "none";
}) {
  const amount = stake * hand.bets;
  const outcome = settled ? hand.outcome : null;
  return (
    <div
      className="casino-spot-hand"
      data-active={active || undefined}
      data-waiting={waiting || undefined}
      data-outcome={outcome ?? undefined}
    >
      <div className="casino-hand" data-count={cards.length}>
        {cards.map((card, i) => (
          <PlayingCard
            key={`${seatId}-h${index}-${i}`}
            card={card}
            faceUp
            motion={motion}
            sideways={hand.bets === 2 && i === 2}
          />
        ))}
        {cards.length === 0 && <span className="casino-hand-slot" />}
      </div>
      <div className="casino-seat-foot">
        <span className="casino-hand-score">
          <Total cards={cards} label={label} />
          {outcome && label === undefined && <span className="casino-hand-tag">{HAND_TAG[outcome]}</span>}
        </span>
        <span className="casino-spot">
          <ChipStack amount={amount} label={hand.bets === 2 ? `${formatMoney(amount)} · doubled` : formatMoney(amount)} />
        </span>
      </div>
    </div>
  );
}

/** The blackjack table: felt, dealer and player hands, the bet, and the moves. */
export function BlackjackTable({ money, bet, onResult, onBusyChange, reducedMotion, betBar }: BlackjackTableProps) {
  const [seat, setSeat] = useState<Seat | null>(null);
  const seatRef = useRef(seat);
  seatRef.current = seat;
  const moneyRef = useRef(money);
  moneyRef.current = money;
  const resultRef = useRef(onResult);
  resultRef.current = onResult;
  const nextId = useRef(1);

  const busy = seat !== null && seat.settled === null;
  useEffect(() => onBusyChange(busy), [busy, onBusyChange]);

  // Step the reveal: opening cards one by one, then the dealer's cards, then settle.
  useEffect(() => {
    if (!seat || seat.settled !== null) return;
    const { round } = seat;
    let next: (() => void) | null = null;
    let wait = 0;
    if (seat.dealt < 4) {
      next = () => setSeat((s) => s && { ...s, dealt: reducedMotion ? 4 : s.dealt + 1 });
      wait = reducedMotion ? 0 : DEAL_MS;
    } else if (round.over && seat.dealerUp < round.dealer.length) {
      next = () => setSeat((s) => s && { ...s, dealerUp: reducedMotion ? round.dealer.length : s.dealerUp + 1 });
      wait = reducedMotion ? 0 : seat.dealerUp === 1 ? 380 : DEALER_MS;
    } else if (round.over) {
      next = () => {
        const settledStake = liveStake(seat.stake, moneyRef.current, betUnits(round));
        const amount = settle(round, settledStake);
        resultRef.current(amount);
        setSeat((s) => s && { ...s, settled: amount, settledStake });
      };
      wait = reducedMotion ? 0 : 250;
    }
    if (!next) return;
    const timer = setTimeout(next, wait);
    return () => clearTimeout(timer);
  }, [seat, reducedMotion]);

  // Closing the window mid-round stands every hand and settles, so a bad hand can't be walked away from.
  useEffect(
    () => () => {
      const s = seatRef.current;
      if (!s || s.settled !== null) return;
      const round = finishRound(s.round);
      resultRef.current(settle(round, liveStake(s.stake, moneyRef.current, betUnits(round))));
    },
    [],
  );

  const deal = () => {
    if (bet < 1 || busy) return;
    const round = dealRound(shuffleDeck(Math.random));
    setSeat({
      id: nextId.current++,
      round,
      stake: bet,
      dealt: reducedMotion ? 4 : 0,
      dealerUp: 1,
      settled: null,
      settledStake: bet,
    });
  };

  const round = seat?.round;
  const playing = seat !== null && seat.dealt >= 4 && !seat.round.over;
  const units = round ? betUnits(round) : 1;
  // The money check covers the extra stake: both moves put one more opening bet on the table.
  const affordExtra = seat !== null && canAddStake(seat.stake, units, money);
  const showDouble = playing && canDouble(round!) && affordExtra;
  const showSplit = playing && canSplit(round!) && affordExtra;
  const act = (move: (r: BlackjackRound) => BlackjackRound) =>
    setSeat((s) => (s && !s.round.over ? { ...s, round: move(s.round) } : s));

  const dealerCards = round
    ? round.dealer
        .map((card, i) => ({ card, i }))
        .filter(({ i }) => (i === 0 ? seat!.dealt >= 2 : i === 1 ? seat!.dealt >= 4 : i < seat!.dealerUp))
    : [];
  const dealerFaceUp = dealerCards.filter(({ i }) => i < (seat?.dealerUp ?? 0)).map(({ card }) => card);
  /** The opening bet as it stands: shrunk if the player spent money mid-round. */
  const stake = !seat ? bet : seat.settled !== null ? seat.settledStake : liveStake(seat.stake, money, units);
  const result = seat?.settled != null && round ? roundResult(round, seat.settled) : null;
  const motion = reducedMotion ? "none" : "deal";
  const splitRound = round !== undefined && round.hands.length > 1;
  /** The cards of a hand on the table: the opening two appear with the deal. */
  const shownCards = (hand: PlayerHand, index: number) =>
    index === 0 && !splitRound
      ? hand.cards.filter((_, i) => (i === 0 ? seat!.dealt >= 1 : i === 1 ? seat!.dealt >= 3 : true))
      : hand.cards;

  return (
    <div className="casino-game">
      <div className="casino-felt casino-felt-bj" data-mood={result?.mood}>
        <div className="casino-shoe" aria-hidden="true">
          <CardBack small />
          <CardBack small />
          <CardBack small />
        </div>

        <div className="casino-seat">
          <Total cards={dealerFaceUp} label="Dealer" />
          <div className="casino-hand" data-count={dealerCards.length}>
            {dealerCards.map(({ card, i }) => {
              const up = i < (seat?.dealerUp ?? 0);
              return (
                <PlayingCard
                  key={`${seat!.id}-d${i}-${up}`}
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
          {result && seat ? (
            <ResultBanner mood={result.mood} title={result.title} amount={seat.settled!} quip={quip(result.mood, seat.id)} />
          ) : (
            <div className="casino-print" aria-hidden="true">
              <span className="casino-print-main">Blackjack pays 3 to 2</span>
              <span className="casino-print-sub">Dealer stands on all 17s</span>
            </div>
          )}
        </div>

        <div className="casino-seat casino-seat-player" data-split={splitRound || undefined}>
          {round && seat ? (
            <div className="casino-spots">
              {round.hands.map((hand, index) => (
                <HandSpot
                  key={index}
                  seatId={seat.id}
                  index={index}
                  hand={hand}
                  cards={shownCards(hand, index)}
                  stake={stake}
                  label={splitRound ? undefined : "You"}
                  active={splitRound && playing && round.active === index}
                  waiting={splitRound && playing && round.active !== index}
                  settled={seat.settled !== null}
                  motion={motion}
                />
              ))}
            </div>
          ) : (
            <div className="casino-spot-hand">
              <div className="casino-hand" data-count={0}>
                <span className="casino-hand-slot" />
              </div>
              <div className="casino-seat-foot">
                <span className="casino-seat-label">You</span>
                <span className="casino-spot">
                  <ChipStack amount={stake} label={formatMoney(stake)} />
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {seat && busy && <StakeNote stake={stake} asked={seat.stake} />}

      <div className="casino-rail">
        {busy ? (
          <div className="casino-actions">
            <Button size="lg" variant="buy" disabled={!playing} onClick={() => act(hit)}>
              Hit
            </Button>
            <Button size="lg" variant="danger" disabled={!playing} onClick={() => act(stand)}>
              Stand
            </Button>
            {showDouble && (
              <Button size="lg" className="casino-move" onClick={() => act(double)} title={`Double the bet to ${formatMoney(seat!.stake * 2)}, take one card, then stand`}>
                Double
                <span className="casino-move-cost">+{formatMoney(seat!.stake)}</span>
              </Button>
            )}
            {showSplit && (
              <Button size="lg" className="casino-move" onClick={() => act(split)} title={`Split the pair into two hands of ${formatMoney(seat!.stake)} each`}>
                Split
                <span className="casino-move-cost">+{formatMoney(seat!.stake)}</span>
              </Button>
            )}
          </div>
        ) : (
          <>
            {betBar}
            <div className="casino-actions">
              <Button size="lg" variant="primary" disabled={bet < 1} onClick={deal}>
                {bet < 1 ? "Need $1 to play" : seat ? `Deal again · ${formatMoney(bet)}` : `Deal · ${formatMoney(bet)}`}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
