/**
 * The background music's score: what plays in each bar, worked out from the
 * bar number alone (no audio here, so it can be tested). The synth in
 * `musicSynth.ts` turns a bar's plan into sound.
 *
 * The piece is a slow lo-fi loop in F major at 72 beats a minute: eight
 * jazzy seventh chords stepping down the scale (Fmaj9, Em7, Dm9, Cmaj9,
 * Bbmaj9, Am7, Gm9, C9sus), played by a soft filtered pad and an
 * electric-piano, a round bass, a quiet brushed beat and a sparse melody
 * with an echo. It is arranged in sections so hours of it never feel like
 * one short loop: an eight-bar intro without drums, then a 24-bar cycle of
 * two groove sections and a drumless breakdown. The melody and the comping
 * rhythm are drawn from a seeded random generator, different in each cycle,
 * so phrases rarely repeat exactly; the chords never change.
 */

export const BPM = 72;
/** One beat, in seconds. */
export const BEAT = 60 / BPM;
/** One bar of four beats, in seconds. */
export const BAR = 4 * BEAT;
/** Off-beat eighths land this far into the beat (0.5 would be straight): a gentle swing. */
export const SWING = 0.58;
/** Bars of the intro, played once at the start. */
export const INTRO_BARS = 8;
/** Bars of the cycle that follows the intro and repeats forever. */
export const CYCLE_BARS = 24;

export interface Chord {
  name: string;
  /** The bass note (MIDI). */
  bass: number;
  /** The pad and piano voicing (MIDI), close voiced around middle C. */
  voicing: number[];
}

/** MIDI note numbers: C4 (middle C) is 60. */
const F2 = 41, E2 = 40, D2 = 38, C3 = 48, Bb2 = 46, A2 = 45, G2 = 43;
const E3 = 52, F3 = 53, G3 = 55, A3 = 57, Bb3 = 58, B3 = 59, C4 = 60, D4 = 62, E4 = 64, F4 = 65, G4 = 67;

/** The progression, one chord a bar, with smooth voice leading from each chord to the next. */
export const PROGRESSION: readonly Chord[] = [
  { name: "Fmaj9", bass: F2, voicing: [A3, C4, E4, G4] },
  { name: "Em7", bass: E2, voicing: [G3, B3, D4, E4] },
  { name: "Dm9", bass: D2, voicing: [F3, A3, C4, E4] },
  { name: "Cmaj9", bass: C3, voicing: [E3, G3, B3, D4] },
  { name: "Bbmaj9", bass: Bb2, voicing: [F3, A3, C4, D4] },
  { name: "Am7", bass: A2, voicing: [G3, A3, C4, E4] },
  { name: "Gm9", bass: G2, voicing: [F3, A3, Bb3, D4] },
  { name: "C9sus", bass: C3, voicing: [G3, Bb3, D4, F4] },
];

/** The melody's notes: F major pentatonic (F G A C D), from A4 up to A5. */
export const MELODY_POOL: readonly number[] = [69, 72, 74, 77, 79, 81];

export type Section = "intro" | "grooveA" | "grooveB" | "breakdown";

export interface Hit {
  /** When, in beats from the start of the bar (swing already applied). */
  beat: number;
  /** How loud, 0 to 1. */
  velocity: number;
}

export interface NoteEvent extends Hit {
  midi: number;
  /** How long it is held, in beats. */
  length: number;
}

export interface BarPlan {
  bar: number;
  section: Section;
  chord: Chord;
  /** How open the pad's filter is, 0 (dark) to 1 (brighter), drifting slowly over the cycle. */
  padBrightness: number;
  /** Electric-piano chord hits: each plays the whole voicing. */
  comp: (Hit & { length: number })[];
  bass: NoteEvent[];
  kick: Hit[];
  snare: Hit[];
  hat: Hit[];
  melody: NoteEvent[];
}

/** Where a bar falls in the arrangement. */
export function sectionOf(bar: number): Section {
  if (bar < INTRO_BARS) return "intro";
  const inCycle = (bar - INTRO_BARS) % CYCLE_BARS;
  if (inCycle < 8) return "grooveA";
  if (inCycle < 16) return "grooveB";
  return "breakdown";
}

/** The beat an eighth note lands on, 0 to 7 in a bar, with swing. */
export function eighth(index: number): number {
  return Math.floor(index / 2) + (index % 2 === 1 ? SWING : 0);
}

/** A small seeded random generator (mulberry32): the same seed always gives the same numbers. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Comping rhythms, as eighth-note positions: always the downbeat, then one or two pushes. */
const COMP_PATTERNS: readonly number[][] = [[0, 3], [0, 5], [0, 3, 6], [0, 6], [0]];

/** Everything that plays in one bar. */
export function planBar(bar: number): BarPlan {
  const section = sectionOf(bar);
  const chord = PROGRESSION[bar % PROGRESSION.length]!;
  const random = seededRandom(bar * 7919 + 101);
  const inCycle = bar < INTRO_BARS ? bar : (bar - INTRO_BARS) % CYCLE_BARS;
  const drums = section === "grooveA" || section === "grooveB";

  // Electric piano: a sustained downbeat in the intro, a gently pushed rhythm after.
  const pattern = section === "intro" ? [0] : COMP_PATTERNS[Math.floor(random() * COMP_PATTERNS.length)]!;
  const comp = pattern.map((position, i) => {
    const next = i + 1 < pattern.length ? eighth(pattern[i + 1]!) : 4;
    const beat = eighth(position);
    return { beat, velocity: (i === 0 ? 0.6 : 0.42) + random() * 0.08, length: Math.max(0.5, next - beat - 0.1) };
  });

  // Bass: absent for the first half of the intro; the root, then the root or fifth on a push.
  const bass: NoteEvent[] = [];
  if (!(section === "intro" && bar < 4)) {
    bass.push({ beat: 0, midi: chord.bass, velocity: 0.8, length: 2.2 });
    const second = random() < 0.5 ? 5 : 6;
    bass.push({ beat: eighth(second), midi: chord.bass + (random() < 0.3 ? 7 : 0), velocity: 0.6, length: 4 - eighth(second) - 0.15 });
  }

  // Drums: kick on one and three (sometimes a push before three), soft snare on two and four, swung hats.
  const kick: Hit[] = [];
  const snare: Hit[] = [];
  const hat: Hit[] = [];
  if (drums) {
    kick.push({ beat: 0, velocity: 0.9 }, { beat: 2, velocity: 0.75 });
    if (random() < 0.35) kick.push({ beat: eighth(3), velocity: 0.45 });
    snare.push({ beat: 1, velocity: 0.7 }, { beat: 3, velocity: 0.75 });
  }
  // Hats run through both grooves, and come back softly for the last four bars of the breakdown to lead into the next groove.
  if (drums || (section === "breakdown" && inCycle >= 20)) {
    const soft = section === "breakdown" ? 0.55 : 1;
    for (let i = 0; i < 8; i++) {
      const base = i % 2 === 1 ? 0.55 : 0.32;
      hat.push({ beat: eighth(i), velocity: (base + random() * 0.12) * soft });
    }
  }

  // Melody: sparse notes from the pentatonic pool, moving mostly by step, resting at the end of each four-bar phrase.
  const melody: NoteEvent[] = [];
  if (section !== "intro") {
    const pool = melodyNotesFor(chord);
    const chance = section === "breakdown" ? 0.16 : 0.3;
    const lastEighth = inCycle % 4 === 3 ? 3 : 8;
    let index = Math.floor(random() * pool.length);
    for (let i = 0; i < lastEighth; i++) {
      if (random() >= chance) continue;
      index = Math.min(pool.length - 1, Math.max(0, index + Math.floor(random() * 5) - 2));
      melody.push({ beat: eighth(i), midi: pool[index]!, velocity: 0.4 + random() * 0.18, length: 0.9 + random() * 0.8 });
      i++; // leave at least an eighth of space after each note
    }
  }

  const padBrightness = 0.5 + 0.5 * Math.sin((inCycle / CYCLE_BARS) * Math.PI * 2);
  return { bar, section, chord, padBrightness, comp, bass, kick, snare, hat, melody };
}

/**
 * The melody notes that sit well over a chord: the pentatonic pool, minus
 * any note a half step above one of the chord's notes (the one clash that
 * sounds wrong rather than jazzy), unless it is itself in the chord.
 */
export function melodyNotesFor(chord: Chord): number[] {
  const tones = new Set([chord.bass, ...chord.voicing].map((midi) => midi % 12));
  return MELODY_POOL.filter((midi) => tones.has(midi % 12) || !tones.has((midi + 11) % 12));
}

/** A MIDI note's frequency in hertz (A4 = 69 = 440 Hz). */
export function midiToHz(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}
