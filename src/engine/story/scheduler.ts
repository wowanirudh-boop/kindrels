/**
 * The rival-beat scheduler (story draft §3.7, generalised). Each rival has beats 1–3, and
 * each beat plays in one standard expedition. The schedule is keyed to the expedition index
 * (1 for the first standard region played, 2 for the second, ...), never to a region, so a
 * rival's arc has the same shape in every region order.
 *
 * The draft's fixed rotation ({i, i+1, i+2} mod 5) only fits five rivals. Here every rival
 * gets three distinct indices (beat b at the b-th), chosen by a seeded search that
 * - keeps every index's load between `minPerIndex` and `maxPerIndex` (by default the floor
 *   and ceiling of 3·rivals / indices, so 3, 5 and 7 rivals spread evenly);
 * - honours ordering constraints (`ScheduleConstraint`, the shape REVIEW.md D8 needs);
 * - keeps beats already played (`pinned`, read back from the beat flags of a save).
 * Within an expedition the present rivals take the region's slots in roster order.
 */
import type { FlagId, RivalId } from '../../contracts/ids';
import type { Rng } from '../../contracts/rng';
import type { ChapterDef, GlobalChapter, RivalSlot } from '../../contracts/story';
import type { FlagState } from '../../contracts/world';
import { BEATS, BEATS_PER_RIVAL, type BeatNo, type ScheduleConstraint } from './types';

/** The label of the stream the scheduler forks from the caller's generator. */
export const SCHEDULER_STREAM = 'story:rivals';

export interface ScheduledBeat {
  rivalId: RivalId;
  beat: BeatNo;
  /** 1-based expedition index among the standard regions. */
  index: number;
  slot: RivalSlot;
}

export interface RivalSchedule {
  indexCount: number;
  /** Sorted by index, then slot order, then roster order. */
  beats: readonly ScheduledBeat[];
}

export interface PinnedBeat {
  rivalId: RivalId;
  beat: BeatNo;
  index: number;
}

export interface ScheduleInput {
  rivals: readonly RivalId[];
  /** The number of standard regions (expedition indices 1..indexCount). */
  indexCount: number;
  slots: readonly RivalSlot[];
  constraints: readonly ScheduleConstraint[];
  chapters: readonly ChapterDef[];
  pinned?: readonly PinnedBeat[];
  minPerIndex?: number;
  maxPerIndex?: number;
}

/** The flag the runtime sets when a rival beat plays; its value is the expedition index. */
export function rivalBeatFlag(rivalId: RivalId, beat: BeatNo): FlagId {
  return `rival-${rivalId}-beat-${beat}` as FlagId;
}

/** Beats already played, read back from the beat flags (for a schedule rebuilt after a load). */
export function pinnedFromFlags(rivals: readonly RivalId[], flags: FlagState): PinnedBeat[] {
  const out: PinnedBeat[] = [];
  for (const rivalId of rivals)
    for (const beat of BEATS) {
      const v = flags[rivalBeatFlag(rivalId, beat)];
      if (typeof v === 'number' && v > 0) out.push({ rivalId, beat, index: v });
    }
  return out;
}

function chapterCount(chapters: readonly ChapterDef[], ch: GlobalChapter): number {
  const def = chapters.find((c) => c.chapter === ch);
  if (def?.atCount === undefined)
    throw new Error(`schedule constraint names chapter ${ch}, which has no expedition count`);
  return def.atCount;
}

/** All increasing triples of indices 1..n. */
function triples(n: number): number[][] {
  const out: number[][] = [];
  for (let a = 1; a <= n; a++)
    for (let b = a + 1; b <= n; b++) for (let c = b + 1; c <= n; c++) out.push([a, b, c]);
  return out;
}

function shuffle<T>(items: T[], rng: Rng): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    const t = items[i] as T;
    items[i] = items[j] as T;
    items[j] = t;
  }
  return items;
}

/** Builds the schedule. Throws when the constraints cannot all be met. */
export function scheduleRivalBeats(input: ScheduleInput, rng: Rng): RivalSchedule {
  const { rivals, indexCount: n, slots } = input;
  if (n < BEATS_PER_RIVAL)
    throw new Error(`the scheduler needs at least ${BEATS_PER_RIVAL} standard regions`);
  if (slots.length === 0) throw new Error('the scheduler needs at least one rival slot');
  if (new Set(rivals).size !== rivals.length) throw new Error('the rival roster has duplicates');
  const total = rivals.length * BEATS_PER_RIVAL;
  const minLoad = input.minPerIndex ?? Math.floor(total / n);
  const maxLoad = input.maxPerIndex ?? Math.ceil(total / n);

  // Per rival and beat, the allowed index range.
  const lo = new Map<string, number>();
  const hi = new Map<string, number>();
  const key = (r: RivalId, b: number) => `${r}#${b}`;
  for (const c of input.constraints) {
    if (!rivals.includes(c.rivalId))
      throw new Error(`schedule constraint names unknown rival "${c.rivalId}"`);
    const k = key(c.rivalId, c.beat);
    if (c.before !== undefined) hi.set(k, Math.min(hi.get(k) ?? n, chapterCount(input.chapters, c.before)));
    if (c.after !== undefined) lo.set(k, Math.max(lo.get(k) ?? 1, chapterCount(input.chapters, c.after) + 1));
  }
  const pins = new Map<string, number>();
  for (const p of input.pinned ?? []) pins.set(key(p.rivalId, p.beat), p.index);

  const stream = rng.fork(SCHEDULER_STREAM);
  const all = triples(n);
  const candidates = new Map<RivalId, number[][]>();
  for (const r of rivals) {
    const ok = all.filter((t) =>
      BEATS.every((b) => {
        const idx = t[b - 1] as number;
        const pin = pins.get(key(r, b));
        if (pin !== undefined) return idx === pin;
        return idx >= (lo.get(key(r, b)) ?? 1) && idx <= (hi.get(key(r, b)) ?? n);
      }),
    );
    if (ok.length === 0)
      throw new Error(`no expedition indices satisfy the constraints and pins of rival "${r}"`);
    candidates.set(r, shuffle(ok, stream));
  }
  // Most constrained first; ties keep roster order (Array.prototype.sort is stable).
  const order = [...rivals].sort(
    (a, b) => (candidates.get(a)?.length ?? 0) - (candidates.get(b)?.length ?? 0),
  );

  const load = new Array<number>(n + 1).fill(0);
  const chosen = new Map<RivalId, number[]>();
  const feasible = (remaining: number): boolean => {
    let deficit = 0;
    for (let i = 1; i <= n; i++) {
      const need = minLoad - (load[i] as number);
      if (need > remaining) return false;
      if (need > 0) deficit += need;
    }
    return deficit <= remaining * BEATS_PER_RIVAL;
  };
  const search = (k: number): boolean => {
    if (k === order.length) return true;
    const r = order[k] as RivalId;
    for (const t of candidates.get(r) ?? []) {
      if (t.some((i) => (load[i] as number) >= maxLoad)) continue;
      for (const i of t) load[i] = (load[i] as number) + 1;
      if (feasible(order.length - k - 1)) {
        chosen.set(r, t);
        if (search(k + 1)) return true;
      }
      for (const i of t) load[i] = (load[i] as number) - 1;
    }
    return false;
  };
  if (!search(0))
    throw new Error(
      `no rival schedule fits ${rivals.length} rivals over ${n} expeditions (${minLoad}–${maxLoad} per expedition) with the given constraints`,
    );

  const beats: ScheduledBeat[] = [];
  for (let index = 1; index <= n; index++) {
    const present = rivals.filter((r) => chosen.get(r)?.includes(index));
    present.forEach((rivalId, pos) => {
      const t = chosen.get(rivalId) as number[];
      beats.push({
        rivalId,
        beat: (t.indexOf(index) + 1) as BeatNo,
        index,
        slot: slots[pos % slots.length] as RivalSlot,
      });
    });
  }
  return { indexCount: n, beats };
}

/** The rivals present at an expedition index, in roster order (the draft's `rivalsAt`). */
export function rivalsAt(s: RivalSchedule, index: number): RivalId[] {
  return s.beats.filter((b) => b.index === index).map((b) => b.rivalId);
}

/** The beat a rival plays at an index, or null (the draft's `rivalBeatAt`). */
export function rivalBeatAt(s: RivalSchedule, rivalId: RivalId, index: number): BeatNo | null {
  return s.beats.find((b) => b.rivalId === rivalId && b.index === index)?.beat ?? null;
}

/** The beats placed in one slot of one expedition. */
export function beatsInSlot(s: RivalSchedule, index: number, slot: RivalSlot): ScheduledBeat[] {
  return s.beats.filter((b) => b.index === index && b.slot === slot);
}

/** The index at which a rival plays a beat. */
export function beatIndex(s: RivalSchedule, rivalId: RivalId, beat: BeatNo): number | null {
  return s.beats.find((b) => b.rivalId === rivalId && b.beat === beat)?.index ?? null;
}
