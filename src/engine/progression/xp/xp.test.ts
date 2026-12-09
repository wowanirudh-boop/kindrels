import { describe, expect, it } from 'vitest';
import {
  ACTIVE_XP_SHARE,
  activeXpShare,
  addXp,
  BENCH_XP_SHARE,
  baseXp,
  HALL_MASTER_XP_MEMBERS,
  hallMasterXp,
  levelStep,
  OVERLEVEL_XP_FLOOR,
  overLevelFactor,
  relativeXp,
  totalXpTo,
  xpReward,
  xpToNext,
} from './xp';

/**
 * The reward of one wild win at the full share (the worked examples' reference; since v0.70 an
 * active participant takes `ACTIVE_XP_SHARE` of it outside the first region's first leg).
 */
const wild = (recipientLevel: number, foeLevel: number, foeYield = 1) =>
  xpReward({ recipientLevel, foeLevel, foeYield, trainerOwned: false, share: 1 });

describe('XP curve (creatures-progression §3.3)', () => {
  it('reproduces need(L) and the totals of the worked table', () => {
    expect(xpToNext(1)).toBe(66);
    expect(xpToNext(50)).toBe(360);
    expect(xpToNext(200)).toBe(1260);
    expect(xpToNext(500)).toBe(3825);
    expect(totalXpTo(1)).toBe(0);
    expect(totalXpTo(50)).toBe(10_290);
    expect(totalXpTo(200)).toBe(131_340);
    expect(totalXpTo(500)).toBe(813_808); // ≈ 813,800
  });

  it('pins the total XP at level 1000', () => {
    expect(totalXpTo(1000)).toBe(5_239_398); // ≈ 5,239,400
  });

  it('takes three equal-level wins per level up to 400, then slows linearly', () => {
    for (let l = 1; l <= 400; l++) expect(xpToNext(l)).toBe(3 * baseXp(l));
    expect(xpToNext(800)).toBe(2 * 3 * baseXp(800));
    expect(xpToNext(401)).toBe(Math.round(3 * baseXp(401) * (401 / 400)));
  });

  it('is strictly increasing and integer at every level', () => {
    let prev = 0;
    for (let l = 1; l < 1000; l++) {
      const n = xpToNext(l);
      expect(Number.isInteger(n)).toBe(true);
      expect(n).toBeGreaterThan(prev);
      expect(totalXpTo(l + 1) - totalXpTo(l)).toBe(n);
      prev = n;
    }
  });

  it('has no need at the cap', () => {
    expect(() => xpToNext(1000)).toThrow(RangeError);
    expect(() => xpToNext(0)).toThrow(RangeError);
  });
});

describe('XP rewards (creatures-progression §3.3)', () => {
  it('reproduces the example rewards at or above the recipient level and within one level step below', () => {
    expect(wild(1, 1)).toBe(22);
    expect(wild(1, 1, 0.8)).toBe(18); // REVIEW N6: a stage-1 foe yields 0.8
    expect(relativeXp(50, 75)).toBe(2.5);
    expect(wild(50, 75)).toBe(300);
    // Within one step (3 levels at 50, 10 at 200, 25 at 500) the plain r^2.4 of v0.12 applies.
    expect(relativeXp(50, 47).toFixed(3)).toBe('0.862');
    expect(wild(50, 47)).toBe(103);
    expect(wild(200, 190)).toBe(371);
    expect(wild(500, 475)).toBe(902);
  });

  it('stalls over-levelling: each level step past the first quarters the reward (v0.70)', () => {
    expect(levelStep(1)).toBe(2);
    expect(levelStep(69)).toBe(3);
    expect(levelStep(70)).toBe(4);
    expect(levelStep(50)).toBe(3);
    expect(levelStep(200)).toBe(10);
    expect(levelStep(500)).toBe(25);
    expect(levelStep(1000)).toBe(50);
    expect(overLevelFactor(200, 190)).toBe(1);
    expect(overLevelFactor(200, 180)).toBe(0.25);
    expect(overLevelFactor(200, 170)).toBe(0.0625);
    expect(overLevelFactor(200, 260)).toBe(1);
    // Past about one step the floor holds: half the equal-level reward (owner, v0.70 "50%").
    // v0.12 gave 70, 246, 562 and 211 for these.
    expect(relativeXp(200, 180)).toBe(OVERLEVEL_XP_FLOOR);
    expect(OVERLEVEL_XP_FLOOR).toBe(0.5);
    expect(wild(50, 40)).toBe(60);
    expect(wild(200, 180)).toBe(210);
    expect(wild(200, 160)).toBe(210);
    expect(wild(500, 390)).toBe(510);
    expect(wild(999, 390)).toBe(1009);
    // Between the grace and the floor the stall acts alone (above the floor only just past it).
    expect(relativeXp(200, 188).toFixed(3)).toBe('0.653');
  });

  it('keeps the reward non-increasing as the foe gets weaker, and never above the cap', () => {
    for (const k of [5, 37, 120, 400, 999]) {
      let prev = Number.POSITIVE_INFINITY;
      for (let f = Math.min(1000, k * 3); f >= 1; f--) {
        const m = relativeXp(k, f);
        expect(m).toBeLessThanOrEqual(prev);
        expect(m).toBeLessThanOrEqual(2.5);
        prev = m;
      }
    }
  });

  it('keeps grinding a weak foe viable at half the at-level rate: 6 wins a level', () => {
    // v0.12 climbed 390 → 500 in about 510 wins on level-390 foes, and slowed as the gap grew.
    let pos = { level: 390, xpInLevel: 0 };
    let wins = 0;
    while (pos.level < 500) {
      pos = addXp(pos, wild(pos.level, 390));
      wins++;
    }
    expect(wins / 110).toBeGreaterThan(5);
    expect(wins / 110).toBeLessThan(7);
    // Up to level 400, where the curve itself starts to slow (need × L/400).
    for (const l of [20, 120, 300, 400]) expect(Math.round(xpToNext(l) / wild(l, 1))).toBe(6);
  });

  it('applies the trainer factor and the bench share', () => {
    const base = { recipientLevel: 50, foeLevel: 50, foeYield: 1, trainerOwned: false, share: 1 };
    expect(xpReward(base)).toBe(120);
    expect(xpReward({ ...base, trainerOwned: true })).toBe(150); // v0.70: 1.25 (v0.12: 1.5, 180)
    expect(xpReward({ ...base, share: ACTIVE_XP_SHARE })).toBe(72); // v0.70: 0.6 of the full share
    expect(activeXpShare(true)).toBe(1); // the first region's first leg keeps the full share
    expect(activeXpShare(false)).toBe(ACTIVE_XP_SHARE);
    expect(xpReward({ ...base, share: BENCH_XP_SHARE })).toBe(36);
    expect(xpReward({ ...base, share: 0 })).toBe(0);
    expect(xpReward({ ...base, foeYield: 1.25 })).toBe(150);
    expect(() => xpReward({ ...base, share: 0.3333 })).toThrow(RangeError);
  });
});

describe('hall-master XP (v0.72 team sizes)', () => {
  it('pays an eight-member master as if it fielded six, and smaller masters in full', () => {
    expect(HALL_MASTER_XP_MEMBERS).toBe(6);
    expect(hallMasterXp(800, 8)).toBe(600);
    expect(hallMasterXp(801, 8)).toBe(601); // 600.75, halves up
    expect(hallMasterXp(600, 6)).toBe(600);
    expect(hallMasterXp(300, 3)).toBe(300);
    expect(hallMasterXp(0, 8)).toBe(0);
    expect(() => hallMasterXp(-1, 8)).toThrow(RangeError);
  });
});

describe('addXp', () => {
  it('carries level-ups and keeps the remainder', () => {
    expect(addXp({ level: 1, xpInLevel: 0 }, 65)).toEqual({ level: 1, xpInLevel: 65, levelsGained: 0 });
    expect(addXp({ level: 1, xpInLevel: 0 }, 66 + 72 + 5)).toEqual({
      level: 3,
      xpInLevel: 5,
      levelsGained: 2,
    });
    expect(addXp({ level: 1, xpInLevel: 0 }, totalXpTo(50))).toEqual({
      level: 50,
      xpInLevel: 0,
      levelsGained: 49,
    });
  });

  it('stops at the cap', () => {
    expect(addXp({ level: 999, xpInLevel: 0 }, 10_000_000)).toEqual({
      level: 1000,
      xpInLevel: 0,
      levelsGained: 1,
    });
    expect(addXp({ level: 1000, xpInLevel: 0 }, 50).level).toBe(1000);
  });

  it('rejects negative or fractional XP', () => {
    expect(() => addXp({ level: 1, xpInLevel: 0 }, -1)).toThrow(RangeError);
    expect(() => addXp({ level: 1, xpInLevel: 0 }, 1.5)).toThrow(RangeError);
  });
});
