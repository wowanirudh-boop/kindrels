/**
 * The score compiler (track A1): turns a `SongDef`'s note text into timed note events, and
 * checks it (bar lengths, pitches, loop point). Pure: no Web Audio here, so the timing and the
 * song data are tested in Node.
 */
import { DRUM_HITS, type DrumHit, type SongDef } from '../../contracts/audio';

export interface ScoreNote {
  channel: string;
  /** Start and length in steps from the start of the song. */
  step: number;
  len: number;
  /** MIDI note numbers (a chord has several); empty for a drum hit. */
  midi: number[];
  drum?: DrumHit;
}

export interface CompiledSong {
  song: SongDef;
  notes: ScoreNote[];
  /** Seconds per step. */
  stepSec: number;
  stepsPerBar: number;
  /** Where the loop restarts and where the song ends, in steps. */
  loopStep: number | null;
  endStep: number;
}

const SEMITONE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const PITCH = /^([A-G])(#|b)?(-?\d)$/;

/** MIDI number of a pitch name (`C4` = 60, `A4` = 69), or null when it is not one. */
export function midiOf(name: string): number | null {
  const m = PITCH.exec(name);
  if (!m) return null;
  const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
  return 12 * (Number(m[3]) + 1) + (SEMITONE[m[1] as string] as number) + acc;
}

/** Equal temperament, A4 = 440 Hz. */
export function freqOf(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12);
}

interface Token {
  kind: 'note' | 'rest' | 'tie' | 'bar';
  len: number;
  midi: number[];
  drum?: DrumHit;
}

function parseToken(raw: string, drums: boolean, where: string, errors: string[]): Token | null {
  if (raw === '|') return { kind: 'bar', len: 0, midi: [] };
  const [head, lenText] = raw.split(':') as [string, string | undefined];
  const len = lenText === undefined ? 1 : Number(lenText);
  if (!Number.isInteger(len) || len < 1) {
    errors.push(`${where}: bad length in "${raw}"`);
    return null;
  }
  if (head === 'r') return { kind: 'rest', len, midi: [] };
  if (head === '~') return { kind: 'tie', len, midi: [] };
  if (drums) {
    if (!(DRUM_HITS as readonly string[]).includes(head)) {
      errors.push(`${where}: unknown drum "${head}"`);
      return null;
    }
    return { kind: 'note', len, midi: [], drum: head as DrumHit };
  }
  const midi: number[] = [];
  for (const p of head.split('+')) {
    const n = midiOf(p);
    if (n === null || n < 24 || n > 108) {
      errors.push(`${where}: bad pitch "${p}"`);
      return null;
    }
    midi.push(n);
  }
  return { kind: 'note', len, midi };
}

/** Checks a song and returns its problems (empty when it is sound). */
export function checkSong(song: SongDef): string[] {
  return compile(song).errors;
}

/** Compiles a song; throws on the first problem (`checkSong` lists them all). */
export function compileSong(song: SongDef): CompiledSong {
  const r = compile(song);
  if (r.errors.length) throw new Error(`song ${song.id}: ${r.errors.join('; ')}`);
  return r.compiled;
}

function compile(song: SongDef): { compiled: CompiledSong; errors: string[] } {
  const errors: string[] = [];
  const stepsPerBar = song.beatsPerBar * song.stepsPerBeat;
  const stepSec = 60 / song.bpm / song.stepsPerBeat;
  const notes: ScoreNote[] = [];
  if (!(song.bpm >= 40 && song.bpm <= 260)) errors.push(`tempo ${song.bpm} is out of range`);
  if (!song.order.length) errors.push('no sections in order');
  if (song.loopFrom !== null && !(song.loopFrom >= 0 && song.loopFrom < song.order.length))
    errors.push(`loopFrom ${song.loopFrom} is outside order`);
  for (const [ch, def] of Object.entries(song.voices))
    if (!(def.gain > 0 && def.gain <= 1)) errors.push(`voice ${ch}: gain ${def.gain} out of 0..1`);

  // Bars per section: every channel of a section must agree.
  const sectionBars = new Map<string, number>();
  const parsed = new Map<string, Map<string, Token[]>>();
  for (const [name, section] of Object.entries(song.sections)) {
    const byChannel = new Map<string, Token[]>();
    let bars: number | null = null;
    for (const [ch, text] of Object.entries(section)) {
      const voice = song.voices[ch];
      const where = `${name}.${ch}`;
      if (!voice) {
        errors.push(`${where}: no voice "${ch}"`);
        continue;
      }
      const tokens: Token[] = [];
      for (const raw of text.trim().split(/\s+/)) {
        const t = parseToken(raw, voice.wave === 'drums', where, errors);
        if (t) tokens.push(t);
      }
      // Bar lengths.
      let inBar = 0;
      let count = 0;
      const closeBar = () => {
        if (inBar !== stepsPerBar)
          errors.push(`${where}: bar ${count + 1} has ${inBar} steps, not ${stepsPerBar}`);
        count++;
        inBar = 0;
      };
      for (const t of tokens) {
        if (t.kind === 'bar') closeBar();
        else inBar += t.len;
      }
      if (inBar > 0) closeBar();
      if (tokens[0]?.kind === 'tie') errors.push(`${where}: starts with a tie`);
      if (bars !== null && bars !== count)
        errors.push(`${where}: ${count} bars, other channels have ${bars}`);
      bars ??= count;
      byChannel.set(ch, tokens);
    }
    sectionBars.set(name, bars ?? 0);
    parsed.set(name, byChannel);
  }

  let at = 0;
  let loopStep: number | null = null;
  song.order.forEach((name, i) => {
    if (song.loopFrom === i) loopStep = at;
    const byChannel = parsed.get(name);
    if (!byChannel) {
      errors.push(`order[${i}]: no section "${name}"`);
      return;
    }
    for (const [ch, tokens] of byChannel) {
      let step = at;
      let last: ScoreNote | null = null;
      for (const t of tokens) {
        if (t.kind === 'bar') continue;
        if (t.kind === 'note') {
          last = { channel: ch, step, len: t.len, midi: t.midi, ...(t.drum ? { drum: t.drum } : {}) };
          notes.push(last);
        } else if (t.kind === 'tie' && last) last.len += t.len;
        else last = null;
        step += t.len;
      }
    }
    at += (sectionBars.get(name) ?? 0) * stepsPerBar;
  });
  notes.sort((a, b) => a.step - b.step || (a.channel < b.channel ? -1 : 1));
  return { compiled: { song, notes, stepSec, stepsPerBar, loopStep, endStep: at }, errors };
}

/** A song's length in seconds: the whole piece, and its loop alone (null for a one-shot). */
export function songSeconds(c: CompiledSong): { total: number; loop: number | null } {
  return {
    total: c.endStep * c.stepSec,
    loop: c.loopStep === null ? null : (c.endStep - c.loopStep) * c.stepSec,
  };
}
