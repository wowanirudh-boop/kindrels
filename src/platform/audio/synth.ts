/**
 * The synth voices (track A1): pulse with a chosen duty, triangle, sine, noise, a soft pad and
 * a small drum kit, each shaped by an ADSR envelope. Every note is a handful of short-lived
 * Web Audio nodes scheduled on the audio clock; they disconnect themselves when they end.
 * Works on any `BaseAudioContext`, so an `OfflineAudioContext` renders the same sound.
 */
import type { DrumHit, Envelope, PulseDuty, SfxLayer, VoiceDef } from '../../contracts/audio';
import { freqOf } from './score';

/** Harmonics in the band-limited pulse tables (enough for brightness, no aliasing at the top). */
const PULSE_HARMONICS = 40;

const pulseCache = new WeakMap<BaseAudioContext, Map<number, PeriodicWave>>();
const noiseCache = new WeakMap<BaseAudioContext, AudioBuffer>();

/** A band-limited pulse wave of the given duty (Fourier series of a rectangular wave). */
export function pulseWave(ctx: BaseAudioContext, duty: PulseDuty): PeriodicWave {
  let byDuty = pulseCache.get(ctx);
  if (!byDuty) {
    byDuty = new Map();
    pulseCache.set(ctx, byDuty);
  }
  let wave = byDuty.get(duty);
  if (!wave) {
    const real = new Float32Array(PULSE_HARMONICS + 1);
    const imag = new Float32Array(PULSE_HARMONICS + 1);
    for (let n = 1; n <= PULSE_HARMONICS; n++) real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    wave = ctx.createPeriodicWave(real, imag);
    byDuty.set(duty, wave);
  }
  return wave;
}

/** One second of white noise, from a fixed linear-congruential sequence (same every run). */
export function noiseBuffer(ctx: BaseAudioContext): AudioBuffer {
  let buf = noiseCache.get(ctx);
  if (!buf) {
    buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let x = 0x2545f491;
    for (let i = 0; i < data.length; i++) {
      x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
      data[i] = x / 0x80000000 - 1;
    }
    noiseCache.set(ctx, buf);
  }
  return buf;
}

/** Envelope level at `t` seconds into a note (before release). */
export function envelopeAt(env: Envelope, t: number): number {
  if (t <= 0) return 0;
  if (t < env.a) return t / env.a;
  if (t < env.a + env.d) return 1 - (1 - env.s) * ((t - env.a) / env.d);
  return env.s;
}

/** Shapes `g.gain` with the envelope for a note of `dur` seconds; returns when it is silent. */
export function applyEnvelope(g: AudioParam, env: Envelope, peak: number, t: number, dur: number): number {
  const a = Math.max(0.002, env.a);
  const d = Math.max(0.002, env.d);
  const r = Math.max(0.01, env.r);
  const e = { ...env, a, d };
  g.setValueAtTime(0, t);
  if (dur <= a) {
    g.linearRampToValueAtTime(peak * envelopeAt(e, dur), t + dur);
  } else {
    g.linearRampToValueAtTime(peak, t + a);
    if (dur <= a + d) g.linearRampToValueAtTime(peak * envelopeAt(e, dur), t + dur);
    else {
      g.linearRampToValueAtTime(peak * env.s, t + a + d);
      g.setValueAtTime(peak * env.s, t + dur);
    }
  }
  g.linearRampToValueAtTime(0, t + dur + r);
  return t + dur + r;
}

function cleanup(src: AudioScheduledSourceNode, nodes: AudioNode[]): void {
  src.onended = () => {
    for (const n of nodes) n.disconnect();
  };
}

function oscillator(ctx: BaseAudioContext, voice: VoiceDef | SfxLayer, freq: number): OscillatorNode {
  const osc = ctx.createOscillator();
  if (voice.wave === 'pulse') osc.setPeriodicWave(pulseWave(ctx, voice.duty ?? 0.5));
  else osc.type = voice.wave === 'triangle' ? 'triangle' : voice.wave === 'pad' ? 'sawtooth' : 'sine';
  osc.frequency.value = freq;
  return osc;
}

function noiseSource(ctx: BaseAudioContext, t: number): AudioBufferSourceNode {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  src.loop = true;
  // Start at a different place each time so repeated hits do not sound identical.
  src.loopStart = 0;
  src.start(t, (t * 7.31) % 0.9);
  return src;
}

/**
 * Plays one note of a voice into `out` at time `t` for `dur` seconds. `midi` is the pitch
 * (ignored by the drum kit, which uses `drum`); `vel` scales the level (0..1).
 */
export function playVoice(
  ctx: BaseAudioContext,
  out: AudioNode,
  voice: VoiceDef,
  note: { midi?: number; drum?: DrumHit },
  t: number,
  dur: number,
  vel = 1,
): void {
  if (voice.wave === 'drums') {
    if (note.drum) playDrum(ctx, out, note.drum, t, vel);
    return;
  }
  const freq = freqOf(note.midi ?? 69);
  const amp = ctx.createGain();
  amp.connect(out);
  const nodes: AudioNode[] = [amp];
  const end = applyEnvelope(amp.gain, voice.env, vel, t, dur);

  if (voice.wave === 'noise') {
    const src = noiseSource(ctx, t);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = freq;
    bp.Q.value = 1.2;
    src.connect(bp).connect(amp);
    src.stop(end + 0.02);
    cleanup(src, [src, bp, ...nodes]);
    return;
  }

  const oscs: OscillatorNode[] = [oscillator(ctx, voice, freq)];
  let sink: AudioNode = amp;
  if (voice.wave === 'pad') {
    const second = oscillator(ctx, voice, freq);
    const spread = voice.detune ?? 8;
    (oscs[0] as OscillatorNode).detune.value = -spread;
    second.detune.value = spread;
    oscs.push(second);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = voice.cutoff ?? 1800;
    lp.Q.value = 0.3;
    lp.connect(amp);
    nodes.push(lp);
    sink = lp;
    // Two saws are loud: halve each.
    const half = ctx.createGain();
    half.gain.value = 0.5;
    half.connect(sink);
    nodes.push(half);
    sink = half;
  } else if (voice.detune) {
    const second = oscillator(ctx, voice, freq);
    second.detune.value = voice.detune;
    oscs.push(second);
    const half = ctx.createGain();
    half.gain.value = 0.5;
    half.connect(amp);
    nodes.push(half);
    sink = half;
  }
  for (const o of oscs) o.connect(sink);

  const vib = voice.vibrato;
  if (vib && dur > (vib.delay ?? 0)) {
    const lfo = ctx.createOscillator();
    lfo.frequency.value = vib.rate;
    const depth = ctx.createGain();
    const from = t + (vib.delay ?? 0);
    depth.gain.setValueAtTime(0, t);
    depth.gain.setValueAtTime(0, from);
    depth.gain.linearRampToValueAtTime(vib.depth, from + 0.15);
    lfo.connect(depth);
    for (const o of oscs) depth.connect(o.detune);
    lfo.start(t);
    lfo.stop(end + 0.02);
    cleanup(lfo, [lfo, depth]);
  }
  for (const o of oscs) {
    o.start(t);
    o.stop(end + 0.02);
  }
  cleanup(oscs[0] as OscillatorNode, [...oscs, ...nodes]);
}

/** The drum kit: a pitched sine thump for kick and tom, filtered noise for snare and hats. */
export function playDrum(ctx: BaseAudioContext, out: AudioNode, hit: DrumHit, t: number, vel = 1): void {
  const amp = ctx.createGain();
  amp.connect(out);
  if (hit === 'k' || hit === 't') {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const [f0, f1, len] = hit === 'k' ? [140, 42, 0.16] : [210, 110, 0.2];
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(f1, t + len * 0.8);
    amp.gain.setValueAtTime(0.0001, t);
    amp.gain.linearRampToValueAtTime(vel * (hit === 'k' ? 1 : 0.7), t + 0.004);
    amp.gain.exponentialRampToValueAtTime(0.0005, t + len);
    osc.connect(amp);
    osc.start(t);
    osc.stop(t + len + 0.02);
    cleanup(osc, [osc, amp]);
    return;
  }
  const src = noiseSource(ctx, t);
  const filter = ctx.createBiquadFilter();
  const [type, cut, len, level] =
    hit === 's'
      ? (['bandpass', 1800, 0.13, 0.55] as const)
      : hit === 'h'
        ? (['highpass', 7000, 0.04, 0.28] as const)
        : (['highpass', 6000, 0.22, 0.22] as const);
  filter.type = type;
  filter.frequency.value = cut;
  if (type === 'bandpass') filter.Q.value = 0.7;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.linearRampToValueAtTime(vel * level, t + 0.002);
  amp.gain.exponentialRampToValueAtTime(0.0005, t + len);
  src.connect(filter).connect(amp);
  src.stop(t + len + 0.02);
  const nodes: AudioNode[] = [src, filter, amp];
  if (hit === 's') {
    // A short tonal body under the snare's noise.
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(190, t);
    body.frequency.exponentialRampToValueAtTime(120, t + 0.06);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime(vel * 0.35, t);
    bg.gain.exponentialRampToValueAtTime(0.0005, t + 0.07);
    body.connect(bg).connect(out);
    body.start(t);
    body.stop(t + 0.09);
    cleanup(body, [body, bg]);
  }
  cleanup(src, nodes);
}

/** Plays one sound-effect layer into `out`, starting `t0 + layer.at`. */
export function playLayer(ctx: BaseAudioContext, out: AudioNode, layer: SfxLayer, t0: number): number {
  const t = t0 + layer.at;
  const a = layer.a ?? 0.004;
  const r = layer.r ?? 0.03;
  const amp = ctx.createGain();
  amp.connect(out);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(layer.gain, t + a);
  amp.gain.setValueAtTime(layer.gain, t + Math.max(a, layer.dur));
  amp.gain.linearRampToValueAtTime(0, t + Math.max(a, layer.dur) + r);
  const end = t + Math.max(a, layer.dur) + r;
  let src: AudioScheduledSourceNode;
  let param: AudioParam;
  const nodes: AudioNode[] = [amp];
  if (layer.wave === 'noise') {
    const n = noiseSource(ctx, t);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 0.9;
    bp.frequency.value = layer.freq;
    n.connect(bp).connect(amp);
    nodes.push(bp);
    src = n;
    param = bp.frequency;
  } else {
    const osc = oscillator(ctx, layer, layer.freq);
    osc.connect(amp);
    osc.start(t);
    src = osc;
    param = osc.frequency;
  }
  if (layer.to !== undefined) {
    param.setValueAtTime(layer.freq, t);
    param.exponentialRampToValueAtTime(Math.max(1, layer.to), t + Math.max(a, layer.dur));
  }
  src.stop(end + 0.02);
  nodes.push(src);
  cleanup(src, nodes);
  return end;
}
