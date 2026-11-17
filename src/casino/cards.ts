import type { Card, Rank, Suit } from "./blackjack";

/*
 * What the casino's cards and chips show: names, rank letters, suit
 * symbols and the colours in a pile of chips. Drawing is in parts.tsx.
 */

export function isRed(suit: Suit): boolean {
  return suit === "hearts" || suit === "diamonds";
}

const RANK_NAMES: Record<Rank, string> = {
  1: "Ace",
  2: "2",
  3: "3",
  4: "4",
  5: "5",
  6: "6",
  7: "7",
  8: "8",
  9: "9",
  10: "10",
  11: "Jack",
  12: "Queen",
  13: "King",
};

export function cardName(card: Card): string {
  return `${RANK_NAMES[card.rank]} of ${card.suit}`;
}

/** The rank as printed in a card's corner: A, 2 to 10, J, Q, K. */
export function rankLabel(rank: Rank): string {
  return rank === 1 ? "A" : rank === 11 ? "J" : rank === 12 ? "Q" : rank === 13 ? "K" : String(rank);
}

export const SUIT_SYMBOLS: Record<Suit, string> = {
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
  spades: "♠",
};

export type ChipColor = "red" | "blue" | "green" | "black" | "gold" | "violet";

const STACK_ORDER: readonly ChipColor[] = ["red", "blue", "green", "black", "violet", "gold"];

/**
 * The chips in a stack showing `amount`: one chip per power of ten, up to
 * eight, each a different colour as the stack grows. Purely decorative.
 */
export function chipStack(amount: number): ChipColor[] {
  if (amount < 1) return [];
  const digits = Math.floor(Math.log10(amount)) + 1;
  const count = Math.min(8, Math.max(1, digits));
  return Array.from({ length: count }, (_, i) => STACK_ORDER[Math.min(STACK_ORDER.length - 1, Math.floor(i / 1.4))]!);
}
