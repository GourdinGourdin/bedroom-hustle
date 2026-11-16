/**
 * Blackjack rules as pure functions. The randomness comes in as the deck
 * order: one full deck, reshuffled for every hand by the caller.
 *
 * House rules: hit and stand only, the dealer draws to 16 and stands on all
 * 17s (soft ones too), a natural pays 3:2, a tie returns the bet.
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

export interface BlackjackHand {
  /** The cards still to be drawn, top first. */
  deck: readonly Card[];
  player: readonly Card[];
  /** The dealer's cards; the second is face down until the hand is over. */
  dealer: readonly Card[];
  /** Null while the player is still deciding. */
  outcome: Outcome | null;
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

/**
 * Deals a hand from the top of `deck`: player, dealer, player, dealer. A
 * natural on either side ends the hand at once.
 */
export function dealHand(deck: readonly Card[]): BlackjackHand {
  const [p1, d1, p2, d2, ...rest] = deck;
  if (!p1 || !d1 || !p2 || !d2) throw new Error("A hand needs at least four cards");
  const player = [p1, p2];
  const dealer = [d1, d2];
  const playerNatural = isNatural(player);
  const dealerNatural = isNatural(dealer);
  let outcome: Outcome | null = null;
  if (playerNatural && dealerNatural) outcome = "push";
  else if (playerNatural) outcome = "natural";
  else if (dealerNatural) outcome = "dealerNatural";
  return { deck: rest, player, dealer, outcome };
}

/**
 * The player takes a card. Over 21 is a bust (the dealer does not draw);
 * exactly 21 stands automatically.
 */
export function hit(hand: BlackjackHand): BlackjackHand {
  if (hand.outcome) return hand;
  const [card, ...rest] = hand.deck;
  if (!card) return stand(hand);
  const next: BlackjackHand = { ...hand, deck: rest, player: [...hand.player, card] };
  const total = handValue(next.player).total;
  if (total > 21) return { ...next, outcome: "bust" };
  if (total === 21) return stand(next);
  return next;
}

/** The player stands: the dealer draws to 16, stands on 17, and the hands are compared. */
export function stand(hand: BlackjackHand): BlackjackHand {
  if (hand.outcome) return hand;
  const deck = [...hand.deck];
  const dealer = [...hand.dealer];
  while (handValue(dealer).total < 17 && deck.length > 0) dealer.push(deck.shift()!);
  const dealerTotal = handValue(dealer).total;
  const playerTotal = handValue(hand.player).total;
  let outcome: Outcome;
  if (dealerTotal > 21) outcome = "dealerBust";
  else if (playerTotal > dealerTotal) outcome = "win";
  else if (playerTotal === dealerTotal) outcome = "push";
  else outcome = "lose";
  return { deck, player: hand.player, dealer, outcome };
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
