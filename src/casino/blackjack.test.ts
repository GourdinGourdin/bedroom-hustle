import { describe, expect, it } from "vitest";
import {
  betUnits,
  canDouble,
  canSplit,
  dealRound,
  double,
  finishRound,
  fullDeck,
  handValue,
  hit,
  payout,
  settle,
  shuffleDeck,
  split,
  stand,
} from "./blackjack";
import type { BlackjackRound, Card, Rank } from "./blackjack";

/** Cards by rank only (suits don't matter to the rules). */
function cards(...ranks: Rank[]): Card[] {
  return ranks.map((rank) => ({ rank, suit: "spades" }));
}

/**
 * A deck in deal order: player, dealer, player, dealer, then the draws.
 * `stacked([10, 9], [7, 10], 5)` gives the player 10 and 9, the dealer 7 and
 * 10, and 5 as the next card.
 */
function stacked(player: [Rank, Rank], dealer: [Rank, Rank], ...draws: Rank[]): Card[] {
  return cards(player[0], dealer[0], player[1], dealer[1], ...draws);
}

const ranks = (cs: readonly Card[]) => cs.map((c) => c.rank);
/** The first (and before a split, only) hand of the round. */
const first = (round: BlackjackRound) => round.hands[0]!;

describe("deck", () => {
  it("has 52 different cards", () => {
    const deck = fullDeck();
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((c) => `${c.rank}${c.suit}`)).size).toBe(52);
  });

  it("shuffles with the randomness it is given, keeping every card", () => {
    const deck = shuffleDeck(() => 0);
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((c) => `${c.rank}${c.suit}`)).size).toBe(52);
    expect(shuffleDeck(() => 0.5)).toEqual(shuffleDeck(() => 0.5));
  });
});

describe("hand value", () => {
  it("counts faces as 10 and an ace as 11 when it fits", () => {
    expect(handValue(cards(13, 12))).toEqual({ total: 20, soft: false });
    expect(handValue(cards(1, 6))).toEqual({ total: 17, soft: true });
    expect(handValue(cards(1, 6, 10))).toEqual({ total: 17, soft: false });
    expect(handValue(cards(1, 1, 9))).toEqual({ total: 21, soft: true });
    expect(handValue(cards(1, 1, 1, 1, 10, 10))).toEqual({ total: 24, soft: false });
  });
});

describe("blackjack round", () => {
  it("deals player, dealer, player, dealer from the top of the deck", () => {
    const round = dealRound(stacked([10, 9], [7, 10], 5));
    expect(round.hands).toHaveLength(1);
    expect(ranks(first(round).cards)).toEqual([10, 9]);
    expect(ranks(round.dealer)).toEqual([7, 10]);
    expect(first(round).outcome).toBeNull();
    expect(round.over).toBe(false);
  });

  it("pays a natural 3:2 at once", () => {
    const round = dealRound(stacked([1, 13], [9, 8]));
    expect(round.over).toBe(true);
    expect(first(round).outcome).toBe("natural");
    expect(payout("natural", 100)).toBe(150);
    expect(settle(round, 100)).toBe(150);
  });

  it("returns the bet when both have a natural", () => {
    const round = dealRound(stacked([1, 10], [1, 12]));
    expect(first(round).outcome).toBe("push");
    expect(settle(round, 100)).toBe(0);
  });

  it("loses at once to a dealer natural", () => {
    const round = dealRound(stacked([10, 9], [1, 11]));
    expect(first(round).outcome).toBe("dealerNatural");
    expect(settle(round, 100)).toBe(-100);
  });

  it("busts when a hit goes over 21, without the dealer drawing", () => {
    const round = hit(dealRound(stacked([10, 6], [7, 10], 9, 2)));
    expect(first(round).outcome).toBe("bust");
    expect(handValue(first(round).cards).total).toBe(25);
    expect(round.dealer).toHaveLength(2);
    expect(settle(round, 40)).toBe(-40);
  });

  it("lets the player hit and stay under 21", () => {
    let round = dealRound(stacked([2, 3], [10, 7], 4, 5));
    round = hit(round);
    expect(round.over).toBe(false);
    round = hit(round);
    expect(handValue(first(round).cards).total).toBe(14);
    expect(round.over).toBe(false);
  });

  it("stands for the player on 21 reached by hitting", () => {
    const round = hit(dealRound(stacked([10, 5], [10, 7], 6)));
    expect(handValue(first(round).cards).total).toBe(21);
    expect(first(round).outcome).toBe("win");
  });

  it("has the dealer draw to 16 and stop at 17", () => {
    const round = stand(dealRound(stacked([10, 8], [2, 3], 4, 5, 3, 10)));
    // Dealer: 2 + 3 + 4 + 5 = 14, + 3 = 17, stands: the 10 stays in the deck.
    expect(ranks(round.dealer)).toEqual([2, 3, 4, 5, 3]);
    expect(first(round).outcome).toBe("win");
    expect(settle(round, 100)).toBe(100);
  });

  it("has the dealer stand on a soft 17", () => {
    const round = stand(dealRound(stacked([10, 9], [1, 6], 10)));
    expect(round.dealer).toHaveLength(2);
    expect(first(round).outcome).toBe("win");
  });

  it("has the dealer draw on 16", () => {
    const round = stand(dealRound(stacked([10, 7], [10, 6], 5)));
    expect(handValue(round.dealer).total).toBe(21);
    expect(first(round).outcome).toBe("lose");
    expect(settle(round, 100)).toBe(-100);
  });

  it("wins when the dealer busts", () => {
    const round = stand(dealRound(stacked([10, 2], [10, 6], 9)));
    expect(first(round).outcome).toBe("dealerBust");
    expect(settle(round, 100)).toBe(100);
  });

  it("returns the bet on a tie", () => {
    const round = stand(dealRound(stacked([10, 8], [9, 9])));
    expect(first(round).outcome).toBe("push");
    expect(settle(round, 100)).toBe(0);
  });

  it("ignores every move once the round is over", () => {
    const done = dealRound(stacked([1, 13], [9, 8], 5));
    expect(hit(done)).toBe(done);
    expect(stand(done)).toBe(done);
    expect(double(done)).toBe(done);
    expect(split(done)).toBe(done);
  });

  it("is played with a whole shuffled deck", () => {
    const round = dealRound(shuffleDeck(() => 0.3));
    expect(first(round).cards.length + round.dealer.length + round.deck.length).toBe(52);
  });

  it("finishes an unfinished round by standing every hand left", () => {
    const round = finishRound(split(dealRound(stacked([8, 8], [10, 7], 2, 3))));
    expect(round.over).toBe(true);
    expect(round.hands.map((h) => h.outcome)).toEqual(["lose", "lose"]);
    expect(settle(round, 10)).toBe(-20);
  });
});

describe("double down", () => {
  it("doubles the bet, takes exactly one card and stands", () => {
    const start = dealRound(stacked([6, 5], [10, 7], 10, 4));
    expect(canDouble(start)).toBe(true);
    const round = double(start);
    expect(ranks(first(round).cards)).toEqual([6, 5, 10]);
    expect(first(round).bets).toBe(2);
    expect(betUnits(round)).toBe(2);
    expect(round.over).toBe(true);
    // The dealer stands on 17; the 4 stays in the deck.
    expect(ranks(round.dealer)).toEqual([10, 7]);
    expect(first(round).outcome).toBe("win");
    expect(settle(round, 100)).toBe(200);
  });

  it("stands after the one card even on a low total", () => {
    const round = double(dealRound(stacked([2, 3], [10, 8], 2)));
    expect(first(round).cards).toHaveLength(3);
    expect(first(round).outcome).toBe("lose");
    expect(settle(round, 50)).toBe(-100);
  });

  it("loses double the bet on a bust, without the dealer drawing", () => {
    const round = double(dealRound(stacked([10, 4], [10, 6], 9, 5)));
    expect(first(round).outcome).toBe("bust");
    expect(round.dealer).toHaveLength(2);
    expect(settle(round, 30)).toBe(-60);
  });

  it("is only allowed on the first two cards of a hand", () => {
    const hitOnce = hit(dealRound(stacked([2, 3], [10, 7], 4, 5)));
    expect(canDouble(hitOnce)).toBe(false);
    expect(double(hitOnce)).toBe(hitOnce);
  });
});

describe("split", () => {
  it("is only allowed on two cards of the same rank", () => {
    expect(canSplit(dealRound(stacked([8, 8], [10, 7])))).toBe(true);
    expect(canSplit(dealRound(stacked([13, 13], [10, 7])))).toBe(true);
    expect(canSplit(dealRound(stacked([13, 12], [10, 7])))).toBe(false);
    expect(canSplit(dealRound(stacked([8, 9], [10, 7])))).toBe(false);
    const notPair = dealRound(stacked([8, 9], [10, 7]));
    expect(split(notPair)).toBe(notPair);
  });

  it("is not allowed after a hit", () => {
    // 2 and 2, hit a 2: three cards, no split.
    const round = hit(dealRound(stacked([2, 2], [10, 7], 2)));
    expect(canSplit(round)).toBe(false);
  });

  it("makes two hands with one bet each, played in turn", () => {
    let round = split(dealRound(stacked([8, 8], [10, 7], 3, 9, 10)));
    expect(round.hands).toHaveLength(2);
    expect(betUnits(round)).toBe(2);
    // The first hand gets its second card at once; the second waits its turn.
    expect(ranks(round.hands[0]!.cards)).toEqual([8, 3]);
    expect(ranks(round.hands[1]!.cards)).toEqual([8]);
    expect(round.active).toBe(0);

    round = stand(round);
    expect(round.active).toBe(1);
    expect(ranks(round.hands[1]!.cards)).toEqual([8, 9]);
    expect(round.over).toBe(false);

    round = stand(round);
    expect(round.over).toBe(true);
    // 11 and 17 against the dealer's 17.
    expect(round.hands.map((h) => h.outcome)).toEqual(["lose", "push"]);
    expect(settle(round, 100)).toBe(-100);
  });

  it("settles each hand separately", () => {
    // Hand one: 10 + 10 = 20 wins; hand two: 10 + 6 + 9 busts.
    let round = split(dealRound(stacked([10, 10], [10, 8], 10, 6, 9)));
    round = stand(round);
    round = hit(round);
    expect(round.over).toBe(true);
    expect(round.hands.map((h) => h.outcome)).toEqual(["win", "bust"]);
    expect(settle(round, 100)).toBe(0);
  });

  it("allows one split per round", () => {
    const round = split(dealRound(stacked([8, 8], [10, 7], 8, 8)));
    expect(ranks(round.hands[0]!.cards)).toEqual([8, 8]);
    expect(canSplit(round)).toBe(false);
  });

  it("allows a double on a split hand's first two cards", () => {
    let round = split(dealRound(stacked([8, 8], [10, 7], 3, 10, 2, 5)));
    expect(canDouble(round)).toBe(true);
    round = double(round); // 8 + 3 + 10 = 21, doubled
    expect(round.hands[0]!.bets).toBe(2);
    expect(round.active).toBe(1);
    expect(ranks(round.hands[1]!.cards)).toEqual([8, 2]);
    expect(canDouble(round)).toBe(true);
    round = hit(round); // 8 + 2 + 5 = 15
    expect(canDouble(round)).toBe(false);
    round = stand(round);
    expect(round.hands.map((h) => h.outcome)).toEqual(["win", "lose"]);
    expect(betUnits(round)).toBe(3);
    expect(settle(round, 100)).toBe(100);
  });

  it("gives split aces one card each and plays the dealer at once", () => {
    const round = split(dealRound(stacked([1, 1], [10, 7], 13, 5)));
    expect(ranks(round.hands[0]!.cards)).toEqual([1, 13]);
    expect(ranks(round.hands[1]!.cards)).toEqual([1, 5]);
    expect(round.over).toBe(true);
    // A two-card 21 after a split is a plain win, paid 1:1, not a natural.
    expect(round.hands.map((h) => h.outcome)).toEqual(["win", "lose"]);
    expect(settle(round, 100)).toBe(0);
  });

  it("stands a split hand on 21 and moves to the next", () => {
    const round = split(dealRound(stacked([10, 10], [10, 7], 1, 4)));
    expect(round.hands[0]!.done).toBe(true);
    expect(round.active).toBe(1);
    expect(ranks(round.hands[1]!.cards)).toEqual([10, 4]);
  });

  it("does not draw for the dealer when every hand is bust", () => {
    let round = split(dealRound(stacked([10, 10], [10, 6], 5, 9, 4, 8, 3)));
    round = hit(round); // 10 + 5 + 9 = 24
    round = hit(round); // 10 + 4 + 8 = 22
    expect(round.over).toBe(true);
    expect(round.dealer).toHaveLength(2);
    expect(settle(round, 10)).toBe(-20);
  });
});
