import { describe, expect, it } from "vitest";
import { MUSIC_KEY, readMusicOn } from "./music";
import {
  BAR,
  CYCLE_BARS,
  INTRO_BARS,
  MELODY_POOL,
  PROGRESSION,
  melodyNotesFor,
  planBar,
  sectionOf,
} from "./musicScore";

describe("the music's score", () => {
  it("is slow: a bar lasts over three seconds", () => {
    expect(BAR).toBeGreaterThan(3);
  });

  it("opens with a drumless intro, then cycles through two grooves and a breakdown forever", () => {
    expect(sectionOf(0)).toBe("intro");
    expect(sectionOf(INTRO_BARS - 1)).toBe("intro");
    expect(sectionOf(INTRO_BARS)).toBe("grooveA");
    expect(sectionOf(INTRO_BARS + 8)).toBe("grooveB");
    expect(sectionOf(INTRO_BARS + 16)).toBe("breakdown");
    expect(sectionOf(INTRO_BARS + CYCLE_BARS)).toBe("grooveA");
    expect(sectionOf(INTRO_BARS + 100 * CYCLE_BARS + 17)).toBe("breakdown");
  });

  it("never leaves a bar empty: the pad and piano play every bar, so the loop has no gap", () => {
    for (let bar = 0; bar < INTRO_BARS + 3 * CYCLE_BARS; bar++) {
      const plan = planBar(bar);
      expect(plan.chord.voicing.length).toBeGreaterThan(0);
      expect(plan.comp.length).toBeGreaterThan(0);
      expect(plan.comp[0]!.beat).toBe(0);
    }
  });

  it("keeps the drums out of the intro and the breakdown, and in both grooves", () => {
    for (let bar = 0; bar < INTRO_BARS + CYCLE_BARS; bar++) {
      const plan = planBar(bar);
      const grooving = plan.section === "grooveA" || plan.section === "grooveB";
      expect(plan.kick.length > 0).toBe(grooving);
      expect(plan.snare.length > 0).toBe(grooving);
    }
  });

  it("brings the bass in halfway through the intro", () => {
    expect(planBar(0).bass).toEqual([]);
    expect(planBar(4).bass.length).toBeGreaterThan(0);
  });

  it("is the same bar for the same number, but varies from one cycle to the next", () => {
    expect(planBar(40)).toEqual(planBar(40));
    const melodies = new Set(
      Array.from({ length: 6 }, (_, cycle) => JSON.stringify(planBar(INTRO_BARS + 2 + cycle * CYCLE_BARS).melody)),
    );
    expect(melodies.size).toBeGreaterThan(1);
  });

  it("only plays melody notes that sit well over the chord, and keeps everything inside the bar", () => {
    for (let bar = 0; bar < INTRO_BARS + 2 * CYCLE_BARS; bar++) {
      const plan = planBar(bar);
      const allowed = melodyNotesFor(plan.chord);
      for (const note of plan.melody) {
        expect(allowed).toContain(note.midi);
        expect(note.beat).toBeGreaterThanOrEqual(0);
        expect(note.beat).toBeLessThan(4);
      }
      for (const hit of [...plan.comp, ...plan.kick, ...plan.snare, ...plan.hat, ...plan.bass]) {
        expect(hit.beat).toBeGreaterThanOrEqual(0);
        expect(hit.beat).toBeLessThan(4);
        expect(hit.velocity).toBeGreaterThan(0);
        expect(hit.velocity).toBeLessThanOrEqual(1);
      }
    }
  });

  it("drops the clashing note over a chord (F over Em7), but keeps a chord's own root", () => {
    const em7 = PROGRESSION.find((chord) => chord.name === "Em7")!;
    const fmaj9 = PROGRESSION.find((chord) => chord.name === "Fmaj9")!;
    expect(melodyNotesFor(em7)).not.toContain(77);
    expect(melodyNotesFor(fmaj9)).toContain(77);
    PROGRESSION.forEach((chord) => expect(melodyNotesFor(chord).length).toBeGreaterThanOrEqual(3));
    expect(MELODY_POOL.length).toBeGreaterThan(0);
  });
});

describe("the music switch", () => {
  it("is on unless the player turned it off, and lives in its own storage key, apart from the save", () => {
    // No browser storage here: the default is on.
    expect(readMusicOn()).toBe(true);
    expect(MUSIC_KEY).not.toMatch(/save/i);
  });
});
