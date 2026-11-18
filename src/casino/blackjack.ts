/**
 * Blackjack rules as pure functions. The randomness comes in as the deck
 * order: one full deck, reshuffled for every round by the caller.
 *
 * House rules: the dealer draws to 16 and stands on all 17s (soft ones
 * too), a natural pays 3:2, a tie returns the bet. The player may hit,
 * stand, double down on the first two cards of a hand (one more card, then
 * stand, for twice the bet) and split a pair of the same rank once per
 * round. Split aces get one card each; a two-card 21 after a split is a
 * plain 21, not a natural. Doubling after a split is allowed.
 */

export type Suit = "hearts" | "diamonds" | "clubs" | "spades";
/** 1 is the ace, 11 to 13 are jack, queen and king. */
export type Rank = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;

export interface Card {
  rank: Rank;
  suit: Suit;
}

export const SUITS: readonly Suit[] = ["hearts", "diamonds", "clubs", "spades"];
const RANKS: readonly Rank[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];

/**
 * How a hand ended. "natural" is the player's two-card 21 (pays 3:2);
 * "dealerNatural" is the dealer's, which beats any other hand.
 */
export type Outcome = "natural" | "win" | "dealerBust" | "push" | "lose" | "bust" | "dealerNatural";

/** One of the player's hands: one before a split, two after. */
export interface PlayerHand {
  cards: readonly Card[];
  /** The bets on this hand, in opening bets: 1, or 2 once doubled. */
  bets: 1 | 2;
  /** Came from a split: a two-card 21 is not a natural. */
  fromSplit: boolean;
  /** No more moves: stood, doubled, bust, on 21, or a split ace. */
  done: boolean;
  /** Null until the round is over. */
  outcome: Outcome | null;
}

/** One round at the table: the dealer's cards and the player's hands. */
export interface BlackjackRound {
  /** The cards still to be drawn, top first. */
  deck: readonly Card[];
  /** The dealer's cards; the second is face down until the round is over. */
  dealer: readonly Card[];
  hands: readonly PlayerHand[];
  /** The hand being played. */
  active: number;
  /** True once every hand has its outcome. */
  over: boolean;
}

/** A fresh 52-card deck in a fixed order. */
export function fullDeck(): Card[] {
  return SUITS.flatMap((suit) => RANKS.map((rank) => ({ rank, suit })));
}

/**
 * A full deck shuffled with `random` (a function returning numbers in
 * [0, 1), like `Math.random`). Same `random` sequence, same deck.
 */
export function shuffleDeck(random: () => number): Card[] {
  const deck = fullDeck();
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

/** The best total of a hand, and whether an ace in it still counts as 11. */
export function handValue(cards: readonly Card[]): { total: number; soft: boolean } {
  let total = 0;
  let aces = 0;
  for (const card of cards) {
    if (card.rank === 1) aces++;
    total += Math.min(card.rank, 10);
  }
  const soft = aces > 0 && total + 10 <= 21;
  return { total: soft ? total + 10 : total, soft };
}

function isNatural(cards: readonly Card[]): boolean {
  return cards.length === 2 && handValue(cards).total === 21;
}

function newHand(cards: readonly Card[], fromSplit = false): PlayerHand {
  return { cards, bets: 1, fromSplit, done: false, outcome: null };
}

/**
 * Deals a round from the top of `deck`: player, dealer, player, dealer. A
 * natural on either side ends the round at once.
 */
export function dealRound(deck: readonly Card[]): BlackjackRound {
  const [p1, d1, p2, d2, ...rest] = deck;
  if (!p1 || !d1 || !p2 || !d2) throw new Error("A round needs at least four cards");
  const player = [p1, p2];
  const dealer = [d1, d2];
  const playerNatural = isNatural(player);
  const dealerNatural = isNatural(dealer);
  let outcome: Outcome | null = null;
  if (playerNatural && dealerNatural) outcome = "push";
  else if (playerNatural) outcome = "natural";
  else if (dealerNatural) outcome = "dealerNatural";
  const hand = newHand(player);
  return {
    deck: rest,
    dealer,
    hands: [outcome ? { ...hand, done: true, outcome } : hand],
    active: 0,
    over: outcome !== null,
  };
}

/** The hand being played, or null once the round is over. */
export function activeHand(round: BlackjackRound): PlayerHand | null {
  return round.over ? null : (round.hands[round.active] ?? null);
}

/** The bets on the table, in opening bets: 1 to 4. */
export function betUnits(round: BlackjackRound): number {
  return round.hands.reduce((sum, hand) => sum + hand.bets, 0);
}

/** True when the hand being played may double down: its first two cards, not yet doubled. */
export function canDouble(round: BlackjackRound): boolean {
  const hand = activeHand(round);
  return !!hand && !hand.done && hand.cards.length === 2;
}

/** True when the hand being played is a pair of the same rank and the round has not split yet. */
export function canSplit(round: BlackjackRound): boolean {
  const hand = activeHand(round);
  return (
    !!hand &&
    !hand.done &&
    round.hands.length === 1 &&
    hand.cards.length === 2 &&
    hand.cards[0]!.rank === hand.cards[1]!.rank
  );
}

/** Draws the top card of the deck; null when the deck is empty. */
function draw(deck: readonly Card[]): [Card | null, readonly Card[]] {
  const [card, ...rest] = deck;
  return card ? [card, rest] : [null, deck];
}

function withHand(round: BlackjackRound, hand: PlayerHand, deck = round.deck): BlackjackRound {
  const hands = round.hands.map((h, i) => (i === round.active ? hand : h));
  return { ...round, deck, hands };
}

/**
 * Moves on from a finished hand: the next split hand gets its second card
 * and is played, or, with every hand done, the dealer plays.
 */
function advance(round: BlackjackRound): BlackjackRound {
  let next = round;
  while (!next.over && next.hands[next.active]!.done) {
    const index = next.active + 1;
    const hand = next.hands[index];
    if (!hand) return playDealer(next);
    next = { ...next, active: index };
    if (hand.cards.length < 2) {
      const [card, deck] = draw(next.deck);
      next = withHand(next, card ? settleIf21({ ...hand, cards: [...hand.cards, card] }) : hand, deck);
    }
  }
  return next;
}

/** A hand on 21 or over has no more moves. */
function settleIf21(hand: PlayerHand): PlayerHand {
  return handValue(hand.cards).total >= 21 ? { ...hand, done: true } : hand;
}

/**
 * The dealer draws to 16, stands on 17, and every hand gets its outcome. If
 * every hand is bust, the dealer does not draw.
 */
function playDealer(round: BlackjackRound): BlackjackRound {
  const alive = round.hands.some((hand) => handValue(hand.cards).total <= 21);
  const deck = [...round.deck];
  const dealer = [...round.dealer];
  if (alive) while (handValue(dealer).total < 17 && deck.length > 0) dealer.push(deck.shift()!);
  const dealerTotal = handValue(dealer).total;
  const hands = round.hands.map((hand): PlayerHand => {
    const total = handValue(hand.cards).total;
    let outcome: Outcome;
    if (total > 21) outcome = "bust";
    else if (dealerTotal > 21) outcome = "dealerBust";
    else if (total > dealerTotal) outcome = "win";
    else if (total === dealerTotal) outcome = "push";
    else outcome = "lose";
    return { ...hand, done: true, outcome };
  });
  return { ...round, deck, dealer, hands, over: true };
}

/**
 * The player takes a card on the hand being played. Over 21 is a bust;
 * exactly 21 stands automatically.
 */
export function hit(round: BlackjackRound): BlackjackRound {
  const hand = activeHand(round);
  if (!hand || hand.done) return round;
  const [card, deck] = draw(round.deck);
  if (!card) return stand(round);
  return advance(withHand(round, settleIf21({ ...hand, cards: [...hand.cards, card] }), deck));
}

/** The player stands on the hand being played; after the last hand, the dealer plays. */
export function stand(round: BlackjackRound): BlackjackRound {
  const hand = activeHand(round);
  if (!hand) return round;
  return advance(withHand(round, { ...hand, done: true }));
}

/** Double down: twice the bet on the hand being played, exactly one more card, then stand. */
export function double(round: BlackjackRound): BlackjackRound {
  if (!canDouble(round)) return round;
  const hand = activeHand(round)!;
  const [card, deck] = draw(round.deck);
  const cards = card ? [...hand.cards, card] : hand.cards;
  return advance(withHand(round, { ...hand, cards, bets: 2, done: true }, deck));
}

/**
 * Split a pair into two hands, each with the opening bet, played in turn.
 * The first hand gets its second card now, the second when its turn comes.
 * Split aces get one card each and no more moves.
 */
export function split(round: BlackjackRound): BlackjackRound {
  if (!canSplit(round)) return round;
  const [a, b] = activeHand(round)!.cards as [Card, Card];
  const aces = a.rank === 1;
  let deck = round.deck;
  const deal = (card: Card): PlayerHand => {
    const [next, rest] = draw(deck);
    deck = rest;
    const hand = newHand(next ? [card, next] : [card], true);
    return aces ? { ...hand, done: true } : settleIf21(hand);
  };
  const one = deal(a);
  const two = aces ? deal(b) : newHand([b], true);
  return advance({ ...round, deck, hands: [one, two], active: 0 });
}

/** Ends an unfinished round as if the player stood on every hand left. */
export function finishRound(round: BlackjackRound): BlackjackRound {
  let next = round;
  while (!next.over) next = stand(next);
  return next;
}

/** The signed amount a finished hand moves for a bet of `stake`. */
export function payout(outcome: Outcome, stake: number): number {
  switch (outcome) {
    case "natural":
      return stake * 1.5;
    case "win":
    case "dealerBust":
      return stake;
    case "push":
      return 0;
    case "lose":
    case "bust":
    case "dealerNatural":
      return -stake;
  }
}

/** The signed amount a finished round moves: each hand settled on its own bets. */
export function settle(round: BlackjackRound, stake: number): number {
  return round.hands.reduce((sum, hand) => sum + (hand.outcome ? payout(hand.outcome, stake * hand.bets) : 0), 0);
}
