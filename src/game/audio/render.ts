/**
 * Offline rendering (track A1): plays a piece through the same voices into an
 * `OfflineAudioContext`, for listen checks and the browser timing test. Test-hook builds only.
 */
import { MUSIC } from '../../../content/audio/music';
import { SFX, type SfxId } from '../../../content/audio/sfx';
import { compileSong, playLayer, playVoice, SongCursor } from '../../platform/audio';
import { Mixer } from '../../platform/audio/mixer';

export interface RenderStats {
  seconds: number;
  sampleRate: number;
  peak: number;
  rms: number;
  /** Notes scheduled, and the first few note start times (s). */
  notes: number;
  starts: number[];
  /** Start times (s) of 10 ms windows whose level jumps sharply: heard onsets. */
  onsets: number[];
  /** The render as a 16-bit mono WAV, base64 (only when asked). */
  wav?: string;
}

function wavBase64(data: Float32Array, rate: number): string {
  const buf = new ArrayBuffer(44 + data.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i));
  };
  str(0, 'RIFF');
  v.setUint32(4, 36 + data.length * 2, true);
  str(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, 'data');
  v.setUint32(40, data.length * 2, true);
  for (let i = 0; i < data.length; i++)
    v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, data[i] as number)) * 0x7fff, true);
  let bin = '';
  const bytes = new Uint8Array(buf);
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}

/** Renders a music piece (`id` in MUSIC) or an effect (`sfx:<id>`) for `seconds`. */
export async function renderOffline(id: string, seconds: number, withWav = false): Promise<RenderStats> {
  const rate = 22050;
  const ctx = new OfflineAudioContext(1, Math.ceil(rate * seconds), rate);
  const mixer = new Mixer(ctx);
  mixer.set({ music: 100, sfx: 100, muted: false });
  let notes = 0;
  const starts: number[] = [];
  if (id.startsWith('sfx:')) {
    const def = SFX[id.slice(4) as SfxId];
    if (!def) throw new Error(`no effect ${id}`);
    for (const l of def.layers) playLayer(ctx, mixer.sfx, l, 0);
    notes = def.layers.length;
  } else {
    const song = MUSIC[id];
    if (!song) throw new Error(`no music ${id}`);
    const cursor = new SongCursor(compileSong(song), 0);
    const channels = new Map<string, GainNode>();
    for (const [name, v] of Object.entries(song.voices)) {
      const g = ctx.createGain();
      g.gain.value = v.gain;
      g.connect(mixer.music);
      channels.set(name, g);
    }
    for (const n of cursor.take(seconds)) {
      const voice = song.voices[n.channel];
      const out = channels.get(n.channel);
      if (!voice || !out) continue;
      notes++;
      if (starts.length < 32 && !starts.includes(n.time)) starts.push(n.time);
      if (n.drum) playVoice(ctx, out, voice, { drum: n.drum }, n.time, n.dur);
      else for (const m of n.midi) playVoice(ctx, out, voice, { midi: m }, n.time, n.dur);
    }
  }
  const data = (await ctx.startRendering()).getChannelData(0);
  let peak = 0;
  let sum = 0;
  for (const x of data) {
    const a = Math.abs(x);
    if (a > peak) peak = a;
    sum += x * x;
  }
  const win = Math.round(rate * 0.01);
  const onsets: number[] = [];
  let prev = 0;
  for (let i = 0; i + win <= data.length && onsets.length < 64; i += win) {
    let e = 0;
    for (let j = i; j < i + win; j++) e += (data[j] as number) ** 2;
    e = Math.sqrt(e / win);
    if (e > 0.01 && e > prev * 2.5) onsets.push(i / rate);
    prev = e;
  }
  return {
    seconds,
    sampleRate: rate,
    peak,
    rms: Math.sqrt(sum / data.length),
    notes,
    starts,
    onsets,
    ...(withWav ? { wav: wavBase64(data, rate) } : {}),
  };
}
