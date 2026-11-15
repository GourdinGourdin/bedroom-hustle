import { describe, expect, it } from "vitest";
import { advance, applyAction, createGame, readGame } from "./rules";
import type { BalanceTable } from "./rules";

// A small fixed balance table with round numbers, independent of the real economy.
const balance: BalanceTable = {
  tapSeconds: 1,
  gigs: [{ id: "post", name: "Test post", durationSeconds: 10, payout: 5 }],
};

const started = () => applyAction(balance, createGame(), { type: "startGig", gigId: "post" });

describe("the first gig", () => {
  it("pays its payout when its duration has passed", () => {
    const game = advance(balance, started(), 10);
    expect(readGame(balance, game).money).toBe(5);
  });

  it("pays nothing before its duration has passed", () => {
    const game = advance(balance, started(), 9);
    expect(readGame(balance, game).money).toBe(0);
  });

  it("restarts on its own after completing, and pays again", () => {
    let game = advance(balance, started(), 10);
    game = advance(balance, game, 10);
    expect(readGame(balance, game).money).toBe(10);
  });

  it("completes several times in one long stretch and keeps the leftover time", () => {
    let game = advance(balance, started(), 25);
    expect(readGame(balance, game).money).toBe(10);
    game = advance(balance, game, 5);
    expect(readGame(balance, game).money).toBe(15);
  });
});

describe("tapping", () => {
  it("speeds up the character's gig by the tap strength", () => {
    let game = advance(balance, started(), 8);
    game = applyAction(balance, game, { type: "tap" });
    game = applyAction(balance, game, { type: "tap" });
    expect(readGame(balance, game).money).toBe(5);
  });

  it("does nothing when the character has no gig", () => {
    const game = applyAction(balance, createGame(), { type: "tap" });
    expect(readGame(balance, advance(balance, game, 100)).money).toBe(0);
  });
});

describe("reading the game", () => {
  it("lists the first gig with its payout and duration, idle in a new game", () => {
    const view = readGame(balance, createGame());
    expect(view.gigs).toEqual([
      { id: "post", name: "Test post", payout: 5, durationSeconds: 10, working: false, progress: 0 },
    ]);
  });

  it("shows how far along the character's gig is", () => {
    const view = readGame(balance, advance(balance, started(), 4));
    expect(view.gigs[0]).toMatchObject({ working: true, progress: 0.4 });
  });

  it("keeps the progress when the gig already being worked is started again", () => {
    let game = advance(balance, started(), 4);
    game = applyAction(balance, game, { type: "startGig", gigId: "post" });
    expect(readGame(balance, game).gigs[0]?.progress).toBe(0.4);
  });

  it("ignores starting a gig that does not exist", () => {
    const game = applyAction(balance, createGame(), { type: "startGig", gigId: "nope" });
    expect(readGame(balance, game).gigs[0]?.working).toBe(false);
  });
});
