/**
 * The game's sound effects, all made in the browser with the Web Audio API:
 * no audio files. Nothing is created before the player's first tap, click or
 * key press (browsers block audio before that, and the page should never
 * surprise anyone), and the mute choice is kept in its own storage key,
 * apart from the save, so a save reset leaves it alone.
 */

export type SoundEffect =
  | "gigPaid"
  | "purchase"
  | "milestone"
  | "stageChange"
  | "casinoWin"
  | "casinoLoss"
  | "reviewGood"
  | "reviewOkay"
  | "reviewBad";

/**
 * Sound is switched off for now, at the owner's request: no audio is ever
 * created and the mute button is hidden. Set to true to bring it all back.
 */
export const SOUND_ENABLED = false;

/** Where the mute choice lives in browser storage, apart from the save. */
export const MUTE_KEY = "ai-game.muted";

/** Overall loudness. Effects are meant to sit quietly under play. */
const MASTER_VOLUME = 0.5;

export function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

function writeMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
}

let muted = readMuted();
let context: AudioContext | null = null;
let master: GainNode | null = null;
const listeners = new Set<(muted: boolean) => void>();

export function isMuted(): boolean {
  return muted;
}

export function setMuted(next: boolean): void {
  muted = next;
  writeMuted(next);
  if (master && context) master.gain.setTargetAtTime(next ? 0 : MASTER_VOLUME, context.currentTime, 0.01);
  listeners.forEach((listener) => listener(next));
}

export function onMutedChange(listener: (muted: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The audio context, once the player has made a gesture; null before. For checks in the browser. */
export function audioContext(): AudioContext | null {
  return context;
}

/**
 * Creates the audio context inside the player's first gesture, so the browser
 * allows it to start. Before that, every effect is silently skipped.
 */
function unlock(): void {
  if (!context) {
    const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return;
    context = new Context();
    const compressor = context.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 4;
    master = context.createGain();
    master.gain.value = muted ? 0 : MASTER_VOLUME;
    master.connect(compressor).connect(context.destination);
  }
  if (context.state === "suspended") void context.resume();
}

const GESTURES = ["pointerdown", "keydown", "touchend"] as const;

/** Starts listening for the first gesture. Safe to call more than once. */
export function installAudioUnlock(): () => void {
  if (!SOUND_ENABLED || typeof window === "undefined") return () => {};
  GESTURES.forEach((type) => window.addEventListener(type, unlock, { capture: true }));
  return () => GESTURES.forEach((type) => window.removeEventListener(type, unlock, { capture: true }));
}

/** Plays a named effect, unless muted or no gesture has happened yet. */
export function play(effect: SoundEffect): void {
  if (!SOUND_ENABLED || muted || !context || !master || context.state !== "running") return;
  EFFECTS[effect](context, master, context.currentTime + 0.005);
}

// --- Building blocks -----------------------------------------------------------

/** Note frequencies (equal temperament, A4 = 440 Hz). */
const NOTE = {
  C4: 261.63,
  E4: 329.63,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
  G6: 1567.98,
  B6: 1975.53,
};

interface ToneOptions {
  type?: OscillatorType;
  /** Peak loudness, 0 to 1 before the master volume. */
  peak?: number;
  attack?: number;
  /** Time for the sound to fade out after the attack. */
  decay?: number;
  /** Frequency to slide to by the end, for sweeps. */
  slideTo?: number;
  /** A low-pass filter cutoff, to soften bright waveforms. */
  lowpass?: number;
}

/** One enveloped note: fast attack, exponential fade. The node stops itself. */
function tone(ctx: AudioContext, out: AudioNode, frequency: number, at: number, options: ToneOptions = {}): void {
  const { type = "sine", peak = 0.2, attack = 0.005, decay = 0.15, slideTo, lowpass } = options;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + attack + decay);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
  let last: AudioNode = osc;
  if (lowpass) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = lowpass;
    last = last.connect(filter);
  }
  last.connect(gain).connect(out);
  osc.start(at);
  osc.stop(at + attack + decay + 0.02);
}

/** A short filtered noise burst: a click, a shuffle, a stamp. */
function noise(ctx: AudioContext, out: AudioNode, at: number, { peak = 0.15, decay = 0.05, band = 3000, q = 1 } = {}): void {
  const length = Math.ceil(ctx.sampleRate * (decay + 0.02));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = band;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(peak, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  source.connect(filter).connect(gain).connect(out);
  source.start(at);
  source.stop(at + decay + 0.02);
}

// --- The effects -----------------------------------------------------------------
// Each has its own shape so they are easy to tell apart: a tiny high blip for
// pay, a click and two notes for buying, a climbing arpeggio for a milestone,
// a warm swelling chord for a new stage, a bright run up or a sliding "wah"
// down for the casino, and a stamp with a verdict for a review.

type Effect = (ctx: AudioContext, out: AudioNode, at: number) => void;

const EFFECTS: Record<SoundEffect, Effect> = {
  /** A tiny coin blip, a fifth up. Very short and quiet: it can repeat often. */
  gigPaid(ctx, out, at) {
    tone(ctx, out, NOTE.E6, at, { type: "triangle", peak: 0.07, decay: 0.04 });
    tone(ctx, out, NOTE.B6, at + 0.045, { type: "triangle", peak: 0.06, decay: 0.09 });
  },

  /** A register click, then two plucked notes a fourth apart. */
  purchase(ctx, out, at) {
    noise(ctx, out, at, { peak: 0.12, decay: 0.03, band: 4500, q: 2 });
    tone(ctx, out, NOTE.G5, at + 0.02, { type: "square", peak: 0.06, decay: 0.08, lowpass: 2600 });
    tone(ctx, out, NOTE.C6, at + 0.09, { type: "square", peak: 0.06, decay: 0.16, lowpass: 2600 });
  },

  /** A climbing major arpeggio with a soft sparkle on top. */
  milestone(ctx, out, at) {
    [NOTE.C5, NOTE.E5, NOTE.G5, NOTE.C6].forEach((note, i) =>
      tone(ctx, out, note, at + i * 0.07, { type: "triangle", peak: 0.12, decay: 0.25 }),
    );
    tone(ctx, out, NOTE.G6, at + 0.28, { type: "sine", peak: 0.05, decay: 0.35 });
  },

  /** A warm chord swelling in and ringing out, with the top note arriving last. */
  stageChange(ctx, out, at) {
    [NOTE.C4, NOTE.G4, NOTE.C5].forEach((note) =>
      tone(ctx, out, note, at, { type: "sine", peak: 0.1, attack: 0.06, decay: 1.1 }),
    );
    tone(ctx, out, NOTE.E5, at + 0.12, { type: "triangle", peak: 0.08, attack: 0.04, decay: 0.9 });
    tone(ctx, out, NOTE.G5, at + 0.24, { type: "triangle", peak: 0.07, attack: 0.04, decay: 0.9 });
    tone(ctx, out, NOTE.C6, at + 0.36, { type: "triangle", peak: 0.07, attack: 0.04, decay: 1.0 });
  },

  /** A quick bright run up a major chord, ending on a held high note. */
  casinoWin(ctx, out, at) {
    [NOTE.G5, NOTE.B5, NOTE.D6].forEach((note, i) =>
      tone(ctx, out, note, at + i * 0.055, { type: "square", peak: 0.05, decay: 0.08, lowpass: 3500 }),
    );
    tone(ctx, out, NOTE.G6, at + 0.165, { type: "square", peak: 0.05, decay: 0.3, lowpass: 3500 });
  },

  /** A muffled two-step "wah wah" sliding down. */
  casinoLoss(ctx, out, at) {
    tone(ctx, out, 330, at, { type: "sawtooth", peak: 0.08, attack: 0.02, decay: 0.18, slideTo: 290, lowpass: 900 });
    tone(ctx, out, 277, at + 0.22, { type: "sawtooth", peak: 0.08, attack: 0.02, decay: 0.38, slideTo: 165, lowpass: 700 });
  },

  /** The stamp, then a bright rising fifth. */
  reviewGood(ctx, out, at) {
    stamp(ctx, out, at);
    tone(ctx, out, NOTE.C6, at + 0.12, { type: "triangle", peak: 0.11, decay: 0.15 });
    tone(ctx, out, NOTE.G6, at + 0.22, { type: "triangle", peak: 0.1, decay: 0.4 });
  },

  /** The stamp, then a level, polite pair of notes. */
  reviewOkay(ctx, out, at) {
    stamp(ctx, out, at);
    tone(ctx, out, NOTE.A5, at + 0.12, { type: "triangle", peak: 0.09, decay: 0.12 });
    tone(ctx, out, NOTE.A5, at + 0.24, { type: "triangle", peak: 0.08, decay: 0.25 });
  },

  /** The stamp, then a soft falling third. */
  reviewBad(ctx, out, at) {
    stamp(ctx, out, at);
    tone(ctx, out, NOTE.E5, at + 0.12, { type: "triangle", peak: 0.08, decay: 0.18 });
    tone(ctx, out, NOTE.C5, at + 0.26, { type: "triangle", peak: 0.08, decay: 0.4 });
  },
};

/** A rubber-stamp thud: a low falling pitch and a dull click. */
function stamp(ctx: AudioContext, out: AudioNode, at: number): void {
  tone(ctx, out, 150, at, { type: "sine", peak: 0.25, decay: 0.1, slideTo: 60 });
  noise(ctx, out, at, { peak: 0.1, decay: 0.04, band: 900, q: 0.8 });
}
