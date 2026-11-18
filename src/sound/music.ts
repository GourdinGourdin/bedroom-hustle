/**
 * The background music player: the calm lo-fi loop (score in
 * `musicScore.ts`, instruments in `musicSynth.ts`), made live in the browser
 * with the Web Audio API. No audio files.
 *
 * - Separate from the sound effects: it has its own audio context and its
 *   own on/off switch, and plays even though effects are switched off.
 * - Nothing is created before the player's first tap, click or key press, so
 *   the page never surprises anyone (and browsers would block it anyway).
 * - The choice is kept in its own storage key, apart from the save, so a
 *   save reset leaves it alone. Music is on unless the player turned it off.
 * - It fades out and the audio is suspended while the tab is hidden, and
 *   picks up where it left off when the tab comes back.
 * - Bars are scheduled a little ahead of time on the audio clock, so the
 *   loop is seamless and never has a gap between repeats.
 */
import { BAR, planBar } from "./musicScore";
import { MusicSynth } from "./musicSynth";

/** Where the on/off choice lives in browser storage, apart from the save. */
export const MUSIC_KEY = "ai-hustle.music";

/** The music's overall loudness: background level, well under the game. */
export const MUSIC_VOLUME = 0.55;

/** How far ahead bars are scheduled, and how often the scheduler looks. */
const LOOKAHEAD_S = 1.5;
const TICK_MS = 250;

export function readMusicOn(): boolean {
  try {
    return localStorage.getItem(MUSIC_KEY) !== "off";
  } catch {
    return true;
  }
}

function writeMusicOn(on: boolean): void {
  try {
    localStorage.setItem(MUSIC_KEY, on ? "on" : "off");
  } catch {
    // Storage blocked: the choice lasts for this visit only.
  }
}

interface Session {
  synth: MusicSynth;
  bus: GainNode;
  bar: number;
  nextBarTime: number;
  timer: number;
}

let on = readMusicOn();
let gestureSeen = false;
let context: AudioContext | null = null;
let master: GainNode | null = null;
let session: Session | null = null;
let suspendTimer = 0;
const listeners = new Set<(on: boolean) => void>();

export function isMusicOn(): boolean {
  return on;
}

/** Turns the music on or off, at once, and remembers the choice. */
export function setMusicOn(next: boolean): void {
  on = next;
  writeMusicOn(next);
  listeners.forEach((listener) => listener(next));
  if (next) {
    gestureSeen = true; // the switch itself is pressed by the player
    start();
  } else {
    stop();
  }
}

export function onMusicChange(listener: (on: boolean) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** What the player is doing right now. For checks in the browser. */
export function musicStatus() {
  return {
    on,
    gestureSeen,
    context: context?.state ?? "none",
    playing: session !== null,
    bar: session?.bar ?? 0,
    activeVoices: session?.synth.activeVoices ?? 0,
    volume: master?.gain.value ?? 0,
  };
}

/** The master chain: the music volume, then a gentle limiter so nothing ever jumps out. */
function masterChain(ctx: BaseAudioContext): GainNode {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.knee.value = 12;
  limiter.ratio.value = 3;
  limiter.attack.value = 0.01;
  limiter.release.value = 0.3;
  const gain = ctx.createGain();
  gain.gain.value = MUSIC_VOLUME;
  gain.connect(limiter).connect(ctx.destination);
  return gain;
}

function createContext(): AudioContext | null {
  if (context) return context;
  const Context = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Context) return null;
  context = new Context({ latencyHint: "playback" });
  master = masterChain(context);
  return context;
}

function start(): void {
  if (!on || !gestureSeen || document.hidden) return;
  const ctx = createContext();
  if (!ctx || !master) return;
  window.clearTimeout(suspendTimer);
  if (ctx.state !== "running") void ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(MUSIC_VOLUME, ctx.currentTime, 0.05);
  if (session) return;

  const bus = ctx.createGain();
  bus.gain.setValueAtTime(0, ctx.currentTime);
  bus.gain.setTargetAtTime(1, ctx.currentTime, 0.3);
  bus.connect(master);
  const synth = new MusicSynth(ctx, bus);
  const current: Session = { synth, bus, bar: 0, nextBarTime: ctx.currentTime + 0.1, timer: 0 };
  current.timer = window.setInterval(() => tick(current), TICK_MS);
  session = current;
  tick(current);
}

/** Schedules every bar that starts within the lookahead. */
function tick(current: Session): void {
  const ctx = context;
  if (!ctx || ctx.state !== "running" || session !== current) return;
  // If the page was frozen long enough to fall behind, pick up from now rather than rushing the missed bars.
  if (current.nextBarTime < ctx.currentTime) current.nextBarTime = ctx.currentTime + 0.05;
  while (current.nextBarTime < ctx.currentTime + LOOKAHEAD_S) {
    current.synth.scheduleBar(planBar(current.bar), current.nextBarTime);
    current.bar++;
    current.nextBarTime += BAR;
  }
}

/** Fades the music out quickly, drops what was scheduled, and lets the audio sleep. */
function stop(): void {
  const ctx = context;
  const old = session;
  session = null;
  if (!ctx || !old) return;
  window.clearInterval(old.timer);
  old.bus.gain.cancelScheduledValues(ctx.currentTime);
  old.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
  window.setTimeout(() => {
    old.bus.disconnect();
    old.synth.dispose();
    if (!session) void ctx.suspend();
  }, 300);
}

/** Fades out and suspends while the tab is hidden; resumes where it was when it comes back. */
function onVisibilityChange(): void {
  const ctx = context;
  if (document.hidden) {
    if (!ctx || !master || ctx.state !== "running") return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.06);
    window.clearTimeout(suspendTimer);
    suspendTimer = window.setTimeout(() => {
      if (document.hidden) void ctx.suspend();
    }, 300);
  } else if (on && gestureSeen) {
    if (session && ctx && master) {
      window.clearTimeout(suspendTimer);
      void ctx.resume();
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(0, ctx.currentTime);
      master.gain.setTargetAtTime(MUSIC_VOLUME, ctx.currentTime, 0.4);
    } else {
      start();
    }
  }
}

/** The first gesture: a tap or click (pointer up, or touch end, so mobile browsers allow audio) or a key. */
const GESTURES = ["pointerup", "touchend", "keydown", "click"] as const;

function onGesture(): void {
  gestureSeen = true;
  if (on) start();
  if (context?.state === "running" || !on) removeGestureListeners();
}

function removeGestureListeners(): void {
  GESTURES.forEach((type) => window.removeEventListener(type, onGesture, { capture: true }));
}

/** Starts listening for the first gesture and for the tab being hidden. Safe to call more than once. */
export function installMusic(): () => void {
  if (typeof window === "undefined") return () => {};
  GESTURES.forEach((type) => window.addEventListener(type, onGesture, { capture: true }));
  document.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    removeGestureListeners();
    document.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

/**
 * Renders the first `seconds` of the music, starting at `fromBar`, into an
 * audio buffer without playing it, through the same master chain. Used to
 * measure its loudness and check it has no gaps; not used by the game.
 */
export async function renderMusic(seconds: number, fromBar = 0, sampleRate = 44100): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate);
  const synth = new MusicSynth(ctx, masterChain(ctx));
  for (let bar = fromBar, time = 0; time < seconds; bar++, time += BAR) synth.scheduleBar(planBar(bar), time);
  return ctx.startRendering();
}
