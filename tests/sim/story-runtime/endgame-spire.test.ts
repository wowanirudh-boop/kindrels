/**
 * One Horizon Spire set through the game layer (track I7 acceptance; T27's facility rules):
 * a real battle played headless at the Spire's fixed level (battle copies; the saved party is
 * untouched, no marks move), then a set of seven reported through the game API: a streak of 7,
 * the first reward in the bag.
 */
import { describe, expect, it } from 'vitest';
import { HORIZON_SPIRE } from '../../../content/endgame/facilities';
import type { ItemId } from '../../../src/contracts/ids';
import {
  createLateSave,
  enterSpire,
  leaveSpire,
  prepareSpireBattle,
  reportSpire,
  reportSpireBattle,
  spireAtBoundary,
  spireEntryIssues,
  spireOpponent,
  spireRecord,
} from '../../../src/game/endgame';
import { createSliceSaveSystem } from '../../../src/game/slice/game';
import { createMemoryStorage } from '../../../src/platform/storage';
import { play } from '../slice/helpers';

describe('a Horizon Spire set in the game (I7)', () => {
  const g = createLateSave(createSliceSaveSystem(createMemoryStorage()), 99);
  const entry = g
    .party()
    .slice(0, 3)
    .map((k) => k.uid as string);

  it('checks the entry: three Kindrels, no family twice', () => {
    expect(spireEntryIssues(g, entry.slice(0, 2)).map((i) => i.code)).toContain('size');
    expect(spireEntryIssues(g, [entry[0], entry[0], entry[1]] as string[]).map((i) => i.code)).toContain(
      'duplicateKindrel',
    );
    expect(spireEntryIssues(g, entry)).toEqual([]);
    expect(spireOpponent(g)).toBeNull();
  });

  it('plays a real battle with battle copies: party and marks untouched', () => {
    const h = createLateSave(createSliceSaveSystem(createMemoryStorage()), 99);
    const party0 = h.party();
    const marks0 = h.marks();
    enterSpire(h, entry);
    const b = prepareSpireBattle(h);
    const r = reportSpireBattle(h, b, play(b));
    expect(['won', 'lost']).toContain(r.after?.end);
    expect(r.report.outcome.kind).toBe('facility');
    expect(h.party()).toEqual(party0);
    expect(h.marks()).toBe(marks0);
    const rec = spireRecord(h);
    if (r.after?.end === 'won') expect(rec.run?.streak).toBe(1);
    else expect(rec.run).toBeNull();
  });

  it('reports a set of seven: streak 7, the first reward granted, no money, party unchanged', () => {
    const marks0 = g.marks();
    const party0 = g.party();
    const reward = HORIZON_SPIRE.rewards[0];
    if (!reward) throw new Error('no reward');
    const have0 = g.items()[reward.itemId as ItemId] ?? 0;
    enterSpire(g, entry);
    expect(spireAtBoundary(g)).toBe(true);
    const effects: string[] = [];
    for (let i = 0; i < HORIZON_SPIRE.setLength; i++) {
      const b = prepareSpireBattle(g);
      expect(b.opponent.battle).toBe(i);
      expect(b.request.kind).toBe('facility');
      // Battle copies at the Spire's level, on both sides.
      expect(b.setup.sides[0].roster.map((k) => k.uid)).toEqual(entry);
      expect(b.setup.sides[0].roster.every((k) => k.level === 420)).toBe(true);
      expect(b.setup.sides[1].roster).toHaveLength(HORIZON_SPIRE.opponentSize);
      expect(b.setup.sides[1].roster.every((k) => k.level === 420)).toBe(true);
      // The set's outcomes are scripted wins (a greedy player loses even battles at random).
      const r = reportSpire(g, b.opponent, true);
      effects.push(r.report.effect);
      if (i < HORIZON_SPIRE.setLength - 1) expect(r.rewards).toEqual([]);
      else expect(r.rewards).toEqual([reward]);
    }
    expect(effects.at(-1)).toBe('setCleared');
    const rec = spireRecord(g);
    expect(rec.run?.streak).toBe(7);
    expect(rec.bestStreak).toBe(7);
    expect(rec.claimed).toEqual([reward.streak]);
    expect(g.items()[reward.itemId as ItemId]).toBe(have0 + reward.count);
    expect(g.marks()).toBe(marks0);
    expect(g.party()).toEqual(party0);

    // At the set's end leaving suspends the run; the same entry resumes it.
    expect(spireAtBoundary(g)).toBe(true);
    leaveSpire(g);
    expect(spireRecord(g).run?.suspended).toBe(true);
    expect(spireOpponent(g)).toBeNull();
    enterSpire(g, entry);
    expect(spireOpponent(g)?.battle).toBe(7);
  });
});
