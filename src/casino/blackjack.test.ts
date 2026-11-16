import { describe, expect, it } from "vitest";
import { dealHand, fullDeck, handValue, hit, payout, shuffleDeck, stand } from "./blackjack";
import type { Card, Rank } from "./blackjack";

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

describe("blackjack hand", () => {
  it("deals player, dealer, player, dealer from the top of the deck", () => {
    const hand = dealHand(stacked([10, 9], [7, 10], 5));
    expect(hand.player.map((c) => c.rank)).toEqual([10, 9]);
    expect(hand.dealer.map((c) => c.rank)).toEqual([7, 10]);
    expect(hand.outcome).toBeNull();
  });

  it("pays a natural 3:2 at once", () => {
    const hand = dealHand(stacked([1, 13], [9, 8]));
    expect(hand.outcome).toBe("natural");
    expect(payout(hand.outcome!, 100)).toBe(150);
  });

  it("returns the bet when both have a natural", () => {
    const hand = dealHand(stacked([1, 10], [1, 12]));
    expect(hand.outcome).toBe("push");
    expect(payout(hand.outcome!, 100)).toBe(0);
  });

  it("loses at once to a dealer natural", () => {
    const hand = dealHand(stacked([10, 9], [1, 11]));
    expect(hand.outcome).toBe("dealerNatural");
    expect(payout(hand.outcome!, 100)).toBe(-100);
  });

  it("busts when a hit goes over 21, without the dealer drawing", () => {
    let hand = dealHand(stacked([10, 6], [7, 10], 9, 2));
    hand = hit(hand);
    expect(hand.outcome).toBe("bust");
    expect(handValue(hand.player).total).toBe(25);
    expect(hand.dealer).toHaveLength(2);
    expect(payout(hand.outcome!, 40)).toBe(-40);
  });

  it("lets the player hit and stay under 21", () => {
    let hand = dealHand(stacked([2, 3], [10, 7], 4, 5));
    hand = hit(hand);
    expect(hand.outcome).toBeNull();
    hand = hit(hand);
    expect(handValue(hand.player).total).toBe(14);
    expect(hand.outcome).toBeNull();
  });

  it("stands for the player on 21 reached by hitting", () => {
    const hand = hit(dealHand(stacked([10, 5], [10, 7], 6)));
    expect(handValue(hand.player).total).toBe(21);
    expect(hand.outcome).toBe("win");
  });

  it("has the dealer draw to 16 and stop at 17", () => {
    const hand = stand(dealHand(stacked([10, 8], [2, 3], 4, 5, 3, 10)));
    // Dealer: 2 + 3 + 4 + 5 = 14, + 3 = 17, stands: the 10 stays in the deck.
    expect(hand.dealer.map((c) => c.rank)).toEqual([2, 3, 4, 5, 3]);
    expect(handValue(hand.dealer).total).toBe(17);
    expect(hand.outcome).toBe("win");
    expect(payout(hand.outcome!, 100)).toBe(100);
  });

  it("has the dealer stand on a soft 17", () => {
    const hand = stand(dealHand(stacked([10, 9], [1, 6], 10)));
    expect(hand.dealer).toHaveLength(2);
    expect(hand.outcome).toBe("win");
  });

  it("has the dealer draw on 16", () => {
    const hand = stand(dealHand(stacked([10, 7], [10, 6], 5)));
    expect(handValue(hand.dealer).total).toBe(21);
    expect(hand.outcome).toBe("lose");
    expect(payout(hand.outcome!, 100)).toBe(-100);
  });

  it("wins when the dealer busts", () => {
    const hand = stand(dealHand(stacked([10, 2], [10, 6], 9)));
    expect(hand.outcome).toBe("dealerBust");
    expect(payout(hand.outcome!, 100)).toBe(100);
  });

  it("returns the bet on a tie", () => {
    const hand = stand(dealHand(stacked([10, 8], [9, 9])));
    expect(hand.outcome).toBe("push");
    expect(payout(hand.outcome!, 100)).toBe(0);
  });

  it("ignores hit and stand once the hand is over", () => {
    const done = dealHand(stacked([1, 13], [9, 8], 5));
    expect(hit(done)).toBe(done);
    expect(stand(done)).toBe(done);
  });

  it("is played with a whole shuffled deck", () => {
    const hand = dealHand(shuffleDeck(() => 0.3));
    expect(hand.player.length + hand.dealer.length + hand.deck.length).toBe(52);
  });
});
