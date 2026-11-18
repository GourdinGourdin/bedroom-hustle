import { BEAT, midiToHz, type BarPlan } from "./musicScore";

/**
 * The instruments that play the music's score, built from Web Audio
 * oscillators, filtered noise and two effects (a soft room reverb and a
 * dotted-eighth echo). Everything is low-passed: nothing bright or sharp, so
 * it can sit under hours of play. Works on a live or an offline audio
 * context (the offline one is how its loudness is checked).
 */

/** Relative levels of the parts, before the music volume. */
const LEVEL = {
  pad: 0.022,
  keys: 0.05,
  melody: 0.06,
  bass: 0.16,
  kick: 0.32,
  snare: 0.05,
  snareBody: 0.035,
  hat: 0.016,
};

export class MusicSynth {
  /** Sources started and not yet ended. For checking that sound starts and stops. */
  activeVoices = 0;

  private readonly dry: GainNode;
  private readonly reverb: GainNode;
  private readonly echo: GainNode;
  private readonly drums: GainNode;
  private readonly nodes: AudioNode[] = [];
  private readonly noise: AudioBuffer;

  constructor(
    private readonly ctx: BaseAudioContext,
    destination: AudioNode,
  ) {
    // Final tone: a gentle low-pass takes the edge off everything.
    const tone = this.node(ctx.createBiquadFilter());
    tone.type = "lowpass";
    tone.frequency.value = 5200;
    tone.Q.value = 0.4;
    tone.connect(destination);

    this.dry = this.node(ctx.createGain());
    this.dry.connect(tone);

    // Reverb: a convolver fed a made-up two-and-a-half-second room.
    const convolver = this.node(ctx.createConvolver());
    convolver.buffer = roomImpulse(ctx, 2.6);
    const reverbReturn = this.node(ctx.createGain());
    reverbReturn.gain.value = 0.32;
    this.reverb = this.node(ctx.createGain());
    this.reverb.connect(convolver).connect(reverbReturn).connect(tone);

    // Echo: a dotted eighth, darkening on each repeat.
    const delay = this.node(ctx.createDelay(2));
    delay.delayTime.value = BEAT * 0.75;
    const feedback = this.node(ctx.createGain());
    feedback.gain.value = 0.32;
    const darken = this.node(ctx.createBiquadFilter());
    darken.type = "lowpass";
    darken.frequency.value = 1800;
    const echoReturn = this.node(ctx.createGain());
    echoReturn.gain.value = 0.3;
    this.echo = this.node(ctx.createGain());
    this.echo.connect(delay).connect(darken).connect(feedback).connect(delay);
    darken.connect(echoReturn);
    echoReturn.connect(tone);
    echoReturn.connect(this.reverb);

    // Drums share a muffling filter, the lo-fi part of the sound.
    const muffle = this.node(ctx.createBiquadFilter());
    muffle.type = "lowpass";
    muffle.frequency.value = 3800;
    this.drums = this.node(ctx.createGain());
    this.drums.connect(muffle).connect(this.dry);

    this.noise = whiteNoise(ctx, 2);
  }

  /** Schedules one bar, starting at `start` (seconds on the context's clock). */
  scheduleBar(plan: BarPlan, start: number): void {
    const at = (beat: number) => start + beat * BEAT;
    this.pad(plan.chord.voicing, start, 4 * BEAT, plan.padBrightness);
    plan.comp.forEach((hit) =>
      plan.chord.voicing.forEach((midi, i) =>
        // A slight strum, low notes first.
        this.electricPiano(midi, at(hit.beat) + i * 0.012, hit.velocity, hit.length * BEAT, LEVEL.keys, 0.35, 0),
      ),
    );
    plan.melody.forEach((note) =>
      this.electricPiano(note.midi, at(note.beat), note.velocity, note.length * BEAT, LEVEL.melody, 0.4, 0.55),
    );
    plan.bass.forEach((note) => this.bass(note.midi, at(note.beat), note.velocity, note.length * BEAT));
    plan.kick.forEach((hit) => this.kick(at(hit.beat), hit.velocity));
    plan.snare.forEach((hit) => this.snare(at(hit.beat), hit.velocity));
    plan.hat.forEach((hit) => this.hat(at(hit.beat), hit.velocity));
  }

  /** Disconnects everything this synth made. */
  dispose(): void {
    this.nodes.forEach((node) => node.disconnect());
  }

  // --- Instruments ----------------------------------------------------------------

  /** A warm pad: two slightly detuned saws per note, through a dark filter, swelling in slowly. */
  private pad(voicing: number[], start: number, length: number, brightness: number): void {
    const { ctx } = this;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520 + 520 * brightness;
    filter.Q.value = 0.3;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.setTargetAtTime(LEVEL.pad, start, 0.45);
    gain.gain.setTargetAtTime(0, start + length, 0.5);
    filter.connect(gain);
    this.send(gain, 1, 0.5, 0);
    const end = start + length + 3;
    for (const midi of voicing) {
      for (const detune of [-7, 7]) {
        const osc = ctx.createOscillator();
        osc.type = "sawtooth";
        osc.frequency.value = midiToHz(midi);
        osc.detune.value = detune;
        osc.connect(filter);
        this.play(osc, start, end);
      }
    }
  }

  /** A soft electric piano: a sine with a quickly fading octave "tine" on top. */
  private electricPiano(
    midi: number,
    start: number,
    velocity: number,
    length: number,
    level: number,
    reverb: number,
    echo: number,
  ): void {
    const { ctx } = this;
    const peak = level * velocity;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, start);
    out.gain.linearRampToValueAtTime(peak, start + 0.008);
    out.gain.setTargetAtTime(peak * 0.35, start + 0.008, 0.6);
    out.gain.setTargetAtTime(0, start + length, 0.22);
    this.send(out, 1, reverb, echo);

    const body = ctx.createOscillator();
    body.type = "sine";
    body.frequency.value = midiToHz(midi);
    body.connect(out);

    const tine = ctx.createOscillator();
    tine.type = "sine";
    tine.frequency.value = midiToHz(midi) * 2;
    tine.detune.value = 4;
    const tineGain = ctx.createGain();
    tineGain.gain.setValueAtTime(0.0001, start);
    tineGain.gain.exponentialRampToValueAtTime(0.32, start + 0.006);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.5);
    tine.connect(tineGain).connect(out);

    const end = start + length + 1.4;
    this.play(body, start, end);
    this.play(tine, start, Math.min(end, start + 0.55));
  }

  /** A round bass: a filtered triangle, with enough overtone to be heard on laptop speakers. */
  private bass(midi: number, start: number, velocity: number, length: number): void {
    const { ctx } = this;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = midiToHz(midi);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    const peak = LEVEL.bass * velocity;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.025);
    gain.gain.setTargetAtTime(peak * 0.6, start + 0.025, 0.4);
    gain.gain.setTargetAtTime(0, start + length, 0.1);
    osc.connect(filter).connect(gain);
    this.send(gain, 1, 0, 0);
    this.play(osc, start, start + length + 0.8);
  }

  /** A soft, low kick: a sine dropping in pitch. */
  private kick(start: number, velocity: number): void {
    const { ctx } = this;
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(115, start);
    osc.frequency.exponentialRampToValueAtTime(46, start + 0.1);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(LEVEL.kick * velocity, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
    osc.connect(gain).connect(this.drums);
    this.play(osc, start, start + 0.45);
  }

  /** A brushed snare: band-passed noise and a short low body. */
  private snare(start: number, velocity: number): void {
    const { ctx } = this;
    const source = this.noiseSource();
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1600;
    band.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(LEVEL.snare * velocity, start + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);
    source.connect(band).connect(gain).connect(this.drums);
    gain.connect(this.reverb);
    this.play(source, start, start + 0.26);

    const body = ctx.createOscillator();
    body.type = "sine";
    body.frequency.value = 185;
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, start);
    bodyGain.gain.exponentialRampToValueAtTime(LEVEL.snareBody * velocity, start + 0.004);
    bodyGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
    body.connect(bodyGain).connect(this.drums);
    this.play(body, start, start + 0.12);
  }

  /** A quiet closed hat: a tick of high noise. */
  private hat(start: number, velocity: number): void {
    const { ctx } = this;
    const source = this.noiseSource();
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 6500;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(LEVEL.hat * velocity, start + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.05);
    source.connect(high).connect(gain).connect(this.drums);
    this.play(source, start, start + 0.06);
  }

  // --- Plumbing ----------------------------------------------------------------------

  /** Sends a part to the mix, the reverb and the echo, each at its own amount. */
  private send(node: AudioNode, dry: number, reverb: number, echo: number): void {
    const route = (target: AudioNode, amount: number) => {
      if (amount <= 0) return;
      if (amount === 1) {
        node.connect(target);
        return;
      }
      const gain = this.ctx.createGain();
      gain.gain.value = amount;
      node.connect(gain).connect(target);
    };
    route(this.dry, dry);
    route(this.reverb, reverb);
    route(this.echo, echo);
  }

  /** Starts and stops a source, counting it while it plays. */
  private play(source: AudioScheduledSourceNode, start: number, stop: number): void {
    this.activeVoices++;
    source.onended = () => {
      this.activeVoices--;
      source.disconnect();
    };
    if (source instanceof AudioBufferSourceNode) {
      const buffer = source.buffer!;
      source.start(start, Math.random() * (buffer.duration - 0.5));
    } else {
      source.start(start);
    }
    source.stop(stop);
  }

  private noiseSource(): AudioBufferSourceNode {
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    return source;
  }

  private node<T extends AudioNode>(node: T): T {
    this.nodes.push(node);
    return node;
  }
}

function whiteNoise(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

/** A soft room: stereo noise fading away, darker as it fades. */
function roomImpulse(ctx: BaseAudioContext, seconds: number): AudioBuffer {
  const length = Math.ceil(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    let smooth = 0;
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      // Smoothing more as the tail goes on: the high end dies first, like a real room.
      const k = 0.15 + 0.8 * progress;
      smooth = smooth * k + (Math.random() * 2 - 1) * (1 - k);
      data[i] = smooth * (1 - progress) ** 2.5 * 1.6;
    }
  }
  return buffer;
}
