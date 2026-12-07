import { describe, expect, it } from 'vitest';
import { fixtureRoster, RIVAL_SLOTS } from '../../../tests/fixtures/story/fixtureStory';
import { testRng } from '../../../tests/fixtures/story/rng';
import type { ChapterDef } from '../../contracts/story';
import {
  beatIndex,
  beatsInSlot,
  pinnedFromFlags,
  rivalBeatAt,
  rivalBeatFlag,
  rivalsAt,
  type ScheduleInput,
  scheduleRivalBeats,
} from './scheduler';

const chapters: ChapterDef[] = [0, 1, 2, 3, 4, 5].map((c) => ({
  chapter: c as ChapterDef['chapter'],
  atCount: c,
  sceneIds: [],
}));
const input = (n: number, extra: Partial<ScheduleInput> = {}): ScheduleInput => ({
  rivals: fixtureRoster(n),
  indexCount: 5,
  slots: RIVAL_SLOTS,
  constraints: [],
  chapters,
  ...extra,
});

describe('rival-beat scheduler', () => {
  it.each([1, 2, 3, 4, 5, 6, 7])('gives each of %i rivals three increasing indices', (n) => {
    for (let seed = 0; seed < 30; seed++) {
      const s = scheduleRivalBeats(input(n), testRng(seed));
      expect(s.beats).toHaveLength(3 * n);
      for (const r of fixtureRoster(n)) {
        const idx = [1, 2, 3].map((b) => beatIndex(s, r, b as 1 | 2 | 3) as number);
        expect(idx[0]).toBeLessThan(idx[1] as number);
        expect(idx[1]).toBeLessThan(idx[2] as number);
      }
      const loads = [1, 2, 3, 4, 5].map((i) => rivalsAt(s, i).length);
      expect(Math.max(...loads) - Math.min(...loads)).toBeLessThanOrEqual(1);
    }
  });

  it('reproduces the draft rotation shape for five rivals: three per expedition', () => {
    const s = scheduleRivalBeats(input(5), testRng(11));
    for (let i = 1; i <= 5; i++) {
      expect(rivalsAt(s, i)).toHaveLength(3);
      expect(RIVAL_SLOTS.map((slot) => beatsInSlot(s, i, slot).length)).toEqual([1, 1, 1]);
    }
  });

  it('honours before and after constraints for every seed', () => {
    const [a, b] = fixtureRoster(5);
    const constraints = [
      { rivalId: a as never, beat: 3 as const, before: 3 as const },
      { rivalId: b as never, beat: 1 as const, after: 2 as const },
    ];
    for (let seed = 0; seed < 50; seed++) {
      const s = scheduleRivalBeats(input(5, { constraints }), testRng(seed));
      expect(beatIndex(s, a as never, 3)).toBeLessThanOrEqual(3);
      expect(beatIndex(s, b as never, 1)).toBeGreaterThan(2);
    }
  });

  it('throws on constraints it cannot meet', () => {
    const [a] = fixtureRoster(3);
    expect(() =>
      scheduleRivalBeats(
        input(3, { constraints: [{ rivalId: a as never, beat: 3, before: 2 }] }),
        testRng(1),
      ),
    ).toThrow(/rival "alder"/);
    const everyone = fixtureRoster(5).map((r) => ({ rivalId: r, beat: 3 as const, before: 3 as const }));
    expect(() => scheduleRivalBeats(input(5, { constraints: everyone }), testRng(1))).toThrow(
      /no rival schedule/,
    );
    expect(() => scheduleRivalBeats(input(3, { indexCount: 2 }), testRng(1))).toThrow(/at least 3/);
    expect(() =>
      scheduleRivalBeats(
        input(3, { constraints: [{ rivalId: 'nobody' as never, beat: 1, before: 1 }] }),
        testRng(1),
      ),
    ).toThrow(/unknown rival/);
  });

  it('is deterministic per seed and varies across seeds', () => {
    const a = scheduleRivalBeats(input(5), testRng(5));
    expect(scheduleRivalBeats(input(5), testRng(5))).toEqual(a);
    const distinct = new Set(
      [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => JSON.stringify(scheduleRivalBeats(input(5), testRng(seed)))),
    );
    expect(distinct.size).toBeGreaterThan(1);
  });

  it('keeps pinned beats from a save when rebuilt with another seed', () => {
    const first = scheduleRivalBeats(input(7), testRng(1));
    const flags: Record<string, number> = {};
    for (const b of first.beats) if (b.index <= 2) flags[rivalBeatFlag(b.rivalId, b.beat)] = b.index;
    const pinned = pinnedFromFlags(fixtureRoster(7), flags);
    expect(pinned.length).toBeGreaterThan(0);
    for (let seed = 2; seed < 12; seed++) {
      const again = scheduleRivalBeats(input(7, { pinned }), testRng(seed));
      for (const p of pinned) expect(beatIndex(again, p.rivalId, p.beat)).toBe(p.index);
    }
  });

  it('answers the draft queries', () => {
    const s = scheduleRivalBeats(input(5), testRng(2));
    const r = fixtureRoster(5)[0] as never;
    const i = beatIndex(s, r, 2) as number;
    expect(rivalBeatAt(s, r, i)).toBe(2);
    expect(rivalsAt(s, i)).toContain(r);
  });
});
