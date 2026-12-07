import { describe, expect, it } from 'vitest';
import { areaId, habitatId, itemId, trainerId } from '../../../contracts/ids';
import type { Rng } from '../../../contracts/rng';
import type { MajorStatusId } from '../../../contracts/statuses';
import { createRng } from '../../rng';
import { evolve } from '../evolution/evolution';
import { F, lifecycleDb, uid } from '../kindrel/lifecycle.fixture';
import { isHallEligible } from './eligibility';
import {
  attemptCapture,
  CAPTURE_MIN_ODDS,
  CAPTURE_ODDS_SCALE,
  type CaptureFactors,
  type CaptureKnowledge,
  capturedKindrel,
  captureOdds,
} from './odds';

/** Statuses from least to most helpful. */
const STATUS_ORDER: (MajorStatusId | null)[] = [null, 'burn', 'paralysis', 'sleep'];

function randomFactors(rng: Rng): CaptureFactors {
  const maxHp = rng.int(10, 2000);
  const staminaMax = rng.int(80, 120);
  return {
    resistance: rng.int(1, 100),
    hp: rng.int(0, maxHp),
    maxHp,
    stamina: rng.int(0, staminaMax),
    staminaMax,
    status: rng.pick(STATUS_ORDER),
    orbQuality: 1 + rng.int(0, 20) / 10,
    orbSpecialtyFits: rng.chance(1, 2),
    classBonus: rng.int(0, 30) / 100,
    foeLevel: rng.int(1, 1000),
    trainerCapability: rng.int(1, 1000),
    knowledge: rng.int(0, 2) as CaptureKnowledge,
  };
}

/** One favourable step per factor; undefined when the factor is already at its best. */
const IMPROVE: Record<string, (f: CaptureFactors) => Partial<CaptureFactors> | undefined> = {
  resistance: (f) => (f.resistance > 1 ? { resistance: f.resistance - 1 } : undefined),
  hp: (f) => (f.hp > 0 ? { hp: f.hp - 1 } : undefined),
  stamina: (f) => (f.stamina > 0 ? { stamina: f.stamina - 1 } : undefined),
  status: (f) => {
    const i = STATUS_ORDER.indexOf(f.status);
    return i < STATUS_ORDER.length - 1 ? { status: STATUS_ORDER[i + 1] as MajorStatusId } : undefined;
  },
  orbQuality: (f) => ({ orbQuality: f.orbQuality + 0.1 }),
  orbSpecialtyFits: (f) => (f.orbSpecialtyFits ? undefined : { orbSpecialtyFits: true }),
  classBonus: (f) => ({ classBonus: f.classBonus + 0.01 }),
  foeLevel: (f) => (f.foeLevel > 1 ? { foeLevel: f.foeLevel - 1 } : undefined),
  trainerCapability: (f) => ({ trainerCapability: f.trainerCapability + 1 }),
  knowledge: (f) => (f.knowledge < 2 ? { knowledge: (f.knowledge + 1) as CaptureKnowledge } : undefined),
};

const MIDDLE: CaptureFactors = {
  resistance: 60,
  hp: 50,
  maxHp: 100,
  stamina: 50,
  staminaMax: 100,
  status: 'burn',
  orbQuality: 1,
  orbSpecialtyFits: false,
  classBonus: 0,
  foeLevel: 60,
  trainerCapability: 50,
  knowledge: 1,
};

describe('capture odds (§22 v0.40)', () => {
  it('rise monotonically with each favourable factor (property test)', () => {
    const rng = createRng(2201).fork('property');
    for (let i = 0; i < 3000; i++) {
      const f = randomFactors(rng);
      const before = captureOdds(f);
      expect(before).toBeGreaterThanOrEqual(CAPTURE_MIN_ODDS);
      expect(before).toBeLessThanOrEqual(CAPTURE_ODDS_SCALE);
      for (const [name, step] of Object.entries(IMPROVE)) {
        const patch = step(f);
        if (!patch) continue;
        const after = captureOdds({ ...f, ...patch });
        if (after < before)
          throw new Error(`${name} lowered the odds: ${before} → ${after} for ${JSON.stringify(f)}`);
      }
    }
  });

  it('strictly rises with every factor away from the bounds', () => {
    const base = captureOdds(MIDDLE);
    for (const [name, step] of Object.entries(IMPROVE)) {
      const after = captureOdds({ ...MIDDLE, ...(step(MIDDLE) as Partial<CaptureFactors>) });
      expect(after, name).toBeGreaterThan(base);
    }
  });

  it('ignores the level when the trainer is capable enough', () => {
    expect(captureOdds({ ...MIDDLE, foeLevel: 10 })).toBe(captureOdds({ ...MIDDLE, foeLevel: 50 }));
  });

  it('resolves with exactly one draw, deterministically', () => {
    const a = createRng(9).fork('capture');
    const b = createRng(9).fork('capture');
    const results = Array.from({ length: 200 }, () => attemptCapture(MIDDLE, a).captured);
    expect(results).toEqual(Array.from({ length: 200 }, () => attemptCapture(MIDDLE, b).captured));
    const c = createRng(9).fork('capture');
    attemptCapture(MIDDLE, c);
    const d = createRng(9).fork('capture');
    d.int(0, 1);
    expect(c.snapshot()).toEqual(d.snapshot());
    const rate = results.filter(Boolean).length / results.length;
    expect(rate).toBeGreaterThan(captureOdds(MIDDLE) / CAPTURE_ODDS_SCALE - 0.1);
    expect(rate).toBeLessThan(captureOdds(MIDDLE) / CAPTURE_ODDS_SCALE + 0.1);
  });

  it('rejects impossible inputs', () => {
    expect(() => captureOdds({ ...MIDDLE, hp: 101 })).toThrow(RangeError);
    expect(() => captureOdds({ ...MIDDLE, resistance: 0 })).toThrow(RangeError);
  });
});

describe('captured Kindrels and hall eligibility', () => {
  const db = lifecycleDb();
  const encounter = {
    formId: F.seed,
    level: 14,
    regionId: 'fjord' as const,
    areaId: areaId('fx-fjord-shore'),
    habitatId: habitatId('fx-reeds'),
    climate: 'cold' as const,
    weather: 'snow' as const,
    period: 'day' as const,
  };
  const by = {
    uid: uid(9),
    orbId: itemId('fx-orb'),
    originalTrainer: trainerId('fx-player'),
    gameDay: 5,
    realTime: 1,
  };

  it('starts with zero expertise and EP and records the region', () => {
    const k = capturedKindrel(encounter, by, db);
    expect(k.expertise).toEqual({});
    expect(k.ep).toBe(0);
    expect(k.capture).toMatchObject({
      method: 'beam',
      regionId: 'fjord',
      level: 14,
      formId: F.seed,
      orbId: 'fx-orb',
    });
  });

  it('follows the capture region, through evolution', () => {
    const k = capturedKindrel(encounter, by, db);
    expect(isHallEligible(k, 'fjord')).toBe(true);
    expect(isHallEligible(k, 'tidewater')).toBe(false);
    const evolved = evolve(
      { ...k, ep: 100 },
      F.sprig,
      db,
      { inventory: {} },
      { regionId: 'tidewater', gameDay: 9 },
    );
    expect(isHallEligible(evolved.kindrel, 'fjord')).toBe(true);
    expect(isHallEligible(evolved.kindrel, 'tidewater')).toBe(false);
  });
});
