import { describe, expect, it } from 'vitest';
import type { RegionQuest } from '../campaign/regions';
import { giverLine, questLog } from './questLog';

const q = (id: string, region: string, n: number, giver = true): RegionQuest =>
  ({
    id,
    region,
    title: `T ${id}`,
    stages: Array.from({ length: n }, (_, i) => ({ label: `step ${i}`, objective: { flag: `f${i}` } })),
    ...(giver ? { giver: { area: 'stiltmoor', npc: 'x', speaker: 'Mender' } } : {}),
    ...(id === 'a' ? { story: 'Nets tear.' } : {}),
  }) as RegionQuest;

const names = (id: string) => (id === 'stiltmoor' ? 'Stiltmoor' : undefined);

describe('quest log', () => {
  const defs = [
    q('a', 'tidewater', 3),
    q('b', 'fjord', 2, false),
    q('c', 'tidewater', 2),
    q('d', 'fjord', 1),
  ];

  it('lists started quests with the steps reached, the current one marked, and the giver', () => {
    const log = questLog(defs, { a: 1, b: 0, c: 2 }, names);
    expect(log.active.map((e) => e.id)).toEqual(['a', 'b']);
    const a = log.active[0];
    expect(a?.steps).toEqual([
      { label: 'step 0', state: 'done' },
      { label: 'step 1', state: 'now' },
    ]);
    expect(a?.now).toBe('step 1');
    expect(a?.story).toBe('Nets tear.');
    expect(a && giverLine(a)).toBe('From Mender, Stiltmoor');
    expect(log.active[1] && giverLine(log.active[1])).toBeUndefined();
    expect(log.done.map((e) => e.id)).toEqual(['c']);
    expect(log.done[0]?.steps.every((s) => s.state === 'done')).toBe(true);
    expect(log.done[0]?.now).toBeUndefined();
  });

  it('puts the player’s region first', () => {
    expect(questLog(defs, { a: 0, b: 0 }, names, 'fjord').active.map((e) => e.id)).toEqual(['b', 'a']);
  });

  it('is empty before any quest starts', () => {
    expect(questLog(defs, {}, names)).toEqual({ active: [], done: [] });
  });
});
