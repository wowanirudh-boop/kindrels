import { describe, expect, it } from 'vitest';
import type { ClassId } from '../../contracts/ids';
import { sliceVersionConsistent } from '../../contracts/save';
import type { Accomplishment } from '../../contracts/trainer';
import { createSliceRegistry, decode, encode, newGame, sliceHandle } from '../../engine/save';
import {
  classMastery,
  masteryRulesOf,
  recordAccomplishment,
  trainerRank,
} from '../../engine/trainers/ledger';
import { WORLD_SLICE } from '../world/worldSlice';
import { TRAINER_SLICE } from './trainerSlice';

const TACTICIAN = 'tactician' as ClassId;
const hallWin = (withdraws: number): Accomplishment => ({
  kind: 'hallWin',
  gameDay: 4,
  regionId: 'tidewater',
  classId: TACTICIAN,
  stats: { withdraws },
});

describe('trainer slice', () => {
  it('is a consistent version-1 slice whose fresh state is an empty ledger', () => {
    expect(TRAINER_SLICE.key).toBe('trainer');
    expect(sliceVersionConsistent(TRAINER_SLICE)).toBe(true);
    expect(TRAINER_SLICE.init()).toEqual({ ledger: { entries: [] } });
    expect(TRAINER_SLICE.validate(TRAINER_SLICE.init())).toBe(true);
  });

  it('starts empty when a save from before the slice existed is loaded', () => {
    const old = createSliceRegistry([WORLD_SLICE]);
    const text = encode(old, newGame(old, 5), { gameVersion: '0.0.1', savedAt: 'x' });
    const registry = createSliceRegistry([WORLD_SLICE, TRAINER_SLICE]);
    const back = decode(registry, text);
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    expect(back.notes).toContainEqual({ kind: 'added', key: 'trainer' });
    const t = sliceHandle(back.game, TRAINER_SLICE).get();
    expect(t.ledger.entries).toEqual([]);
    expect(trainerRank(t.ledger)).toBe(1);
  });

  it('round-trips a ledger and keeps the derived ranks', () => {
    const registry = createSliceRegistry([TRAINER_SLICE]);
    const game = newGame(registry, 9);
    const h = sliceHandle(game, TRAINER_SLICE);
    let ledger = h.get().ledger;
    for (let i = 0; i < 9; i++) ledger = recordAccomplishment(ledger, hallWin(12));
    h.set({ ledger });
    const back = decode(registry, encode(registry, game, { gameVersion: '0', savedAt: 'x' }));
    expect(back.ok).toBe(true);
    if (!back.ok) return;
    const l2 = sliceHandle(back.game, TRAINER_SLICE).get().ledger;
    expect(l2).toEqual(ledger);
    const rules = masteryRulesOf({ id: TACTICIAN });
    expect(classMastery(l2, TACTICIAN, rules)).toBe(classMastery(ledger, TACTICIAN, rules));
    expect(classMastery(l2, TACTICIAN, rules)).toBeGreaterThan(1);
  });

  it('rejects malformed ledgers', () => {
    const bad = [
      null,
      { ledger: null },
      { ledger: { entries: [{ kind: 'nope', gameDay: 0 }] } },
      { ledger: { entries: [{ kind: 'capture', gameDay: -1 }] } },
      { ledger: { entries: [{ kind: 'capture', gameDay: 0, regionId: 'nowhere' }] } },
      { ledger: { entries: [{ kind: 'capture', gameDay: 0, stats: { n: 'x' } }] } },
    ];
    for (const b of bad) expect(TRAINER_SLICE.validate(b), JSON.stringify(b)).toBe(false);
    expect(
      TRAINER_SLICE.validate({ ledger: { entries: [{ kind: 'capture', gameDay: 0, regionId: 'world' }] } }),
    ).toBe(true);
  });

  it('uses a class definition’s own mastery rules over the defaults', () => {
    const own = masteryRulesOf({ id: TACTICIAN, masteryRules: [{ kind: 'capture', points: 50 }] });
    expect(own).toEqual([{ kind: 'capture', points: 50 }]);
    expect(masteryRulesOf({ id: 'unknown' as ClassId })).toEqual([]);
    expect(masteryRulesOf({ id: TACTICIAN }).length).toBeGreaterThan(0);
  });
});
