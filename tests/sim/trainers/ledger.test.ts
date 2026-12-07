import { describe, expect, it } from 'vitest';
import { classId, type RegionId } from '../../../src/contracts/ids';
import {
  ACCOMPLISHMENT_KINDS,
  type Accomplishment,
  type AccomplishmentLedger,
  CLASS_MASTERY_RULES,
  classMastery,
  classMasteryPoints,
  SECONDARY_CLASS_MIN_RANK,
  TRAINER_RANK_THRESHOLDS,
  trainerRank,
  trainerRankPoints,
} from '../../../src/engine/trainers';

const TACTICIAN = classId('tactician');
const WARDEN = classId('warden');

/** One cleared region: six halls and the title, plus a couple of discoveries and upsets. */
function region(regionId: RegionId, day: number, cls = TACTICIAN): Accomplishment[] {
  const halls = Array.from({ length: 6 }, (_, i) => ({
    kind: 'hallWin' as const,
    gameDay: day + i,
    regionId,
    classId: cls,
    stats: { withdraws: i * 3, fainted: i % 2 },
  }));
  return [
    ...halls,
    { kind: 'battleWin', gameDay: day, regionId, classId: cls },
    { kind: 'habitatDiscovered', gameDay: day + 2, regionId, classId: cls },
    { kind: 'championshipTitle', gameDay: day + 9, regionId, classId: cls },
  ];
}

const ledger = (...entries: Accomplishment[][]): AccomplishmentLedger => ({ entries: entries.flat() });

describe('trainer rank from the ledger', () => {
  it('starts at 1 and reaches the secondary-class rank after the second regional title', () => {
    expect(trainerRank(ledger())).toBe(1);
    const one = ledger(region('tidewater', 1));
    expect(trainerRankPoints(one)).toBe(6 * 3 + 12 + 1);
    expect(trainerRank(one)).toBe(2);
    const two = ledger(region('tidewater', 1), region('terrace', 40));
    expect(trainerRank(two)).toBe(SECONDARY_CLASS_MIN_RANK);
  });

  it('weights halls, championships, discoveries and upsets; plain wins and captures add nothing', () => {
    const base = ledger(region('tidewater', 1));
    const more = ledger(region('tidewater', 1), [
      { kind: 'battleWin', gameDay: 5 },
      { kind: 'capture', gameDay: 5 },
    ]);
    expect(trainerRankPoints(more)).toBe(trainerRankPoints(base));
    expect(trainerRankPoints(ledger([{ kind: 'upsetWin', gameDay: 1 }]))).toBeGreaterThan(0);
  });

  it('is monotonic in the ledger and capped at the last threshold', () => {
    let entries: Accomplishment[] = [];
    let prev = 1;
    for (let i = 0; i < 400; i++) {
      entries = [...entries, { kind: 'hallWin', gameDay: i }];
      const r = trainerRank({ entries });
      expect(r).toBeGreaterThanOrEqual(prev);
      prev = r;
    }
    expect(prev).toBe(TRAINER_RANK_THRESHOLDS.length);
  });
});

describe('class mastery from the ledger', () => {
  const rules = CLASS_MASTERY_RULES.tactician ?? [];

  it('counts class-relevant deeds earned with the class active', () => {
    const l = ledger(region('tidewater', 1));
    // Hall wins with 12 and 15 Withdraws earn 5 each; the plain battle win had none.
    expect(classMasteryPoints(l, TACTICIAN, rules)).toBe(10);
    expect(classMastery(l, TACTICIAN, rules)).toBe(2);
    expect(classMastery(l, WARDEN, CLASS_MASTERY_RULES.warden ?? [])).toBe(1);
  });

  it('is kept when switching class', () => {
    const before = ledger(region('tidewater', 1));
    const after = ledger(region('tidewater', 1), region('terrace', 40, WARDEN));
    expect(classMastery(after, TACTICIAN, rules)).toBe(classMastery(before, TACTICIAN, rules));
    // Three flawless hall wins (no Kindrel fainted) earn 5 each.
    expect(classMastery(after, WARDEN, CLASS_MASTERY_RULES.warden ?? [])).toBe(3);
  });

  it('runs 1 to 5', () => {
    const many: Accomplishment[] = Array.from({ length: 30 }, (_, i) => ({
      kind: 'hallWin',
      gameDay: i,
      classId: TACTICIAN,
      stats: { withdraws: 10 },
    }));
    expect(classMastery({ entries: many }, TACTICIAN, rules)).toBe(5);
  });

  it('rules name known accomplishment kinds with positive points', () => {
    for (const [id, rs] of Object.entries(CLASS_MASTERY_RULES))
      for (const r of rs) {
        expect(ACCOMPLISHMENT_KINDS, id).toContain(r.kind);
        expect(r.points, id).toBeGreaterThan(0);
      }
  });
});
