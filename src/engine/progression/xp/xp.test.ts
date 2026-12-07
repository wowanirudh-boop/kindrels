import { describe, expect, it } from 'vitest';
import {
  ACTIVE_XP_SHARE,
  addXp,
  BENCH_XP_SHARE,
  baseXp,
  relativeXp,
  totalXpTo,
  xpReward,
  xpToNext,
} from './xp';

/** The reward of one wild win, full share. */
const wild = (recipientLevel: number, foeLevel: number, foeYield = 1) =>
  xpReward({ recipientLevel, foeLevel, foeYield, trainerOwned: false, share: ACTIVE_XP_SHARE });

/** Wins against foes of one level to climb from `from` to `to`. */
function winsToClimb(from: number, to: number, foeLevel: number): number {
  let wins = 0;
  let pos = { level: from, xpInLevel: 0 };
  while (pos.level < to) {
    pos = addXp(pos, wild(pos.level, foeLevel));
    wins++;
  }
  return wins;
}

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
  it('reproduces the example rewards', () => {
    expect(wild(1, 1)).toBe(22);
    expect(wild(1, 1, 0.8)).toBe(18); // REVIEW N6: a stage-1 foe yields 0.8
    expect(relativeXp(50, 40).toFixed(3)).toBe('0.585');
    expect(wild(50, 40)).toBe(70);
    expect(relativeXp(50, 75)).toBe(2.5);
    expect(wild(50, 75)).toBe(300);
    expect(wild(200, 160)).toBe(246);
    expect(relativeXp(500, 390).toFixed(3)).toBe('0.551');
    expect(wild(500, 390)).toBe(562);
    expect(relativeXp(999, 390).toFixed(3)).toBe('0.105');
    expect(wild(999, 390)).toBe(211);
  });

  it('reproduces the wins-per-level examples', () => {
    expect((xpToNext(500) / wild(500, 390)).toFixed(1)).toBe('6.8');
    expect(Math.round(xpToNext(999) / wild(999, 390))).toBe(72);
  });

  it('keeps the long-climb estimates: ≈ 510 wins from 390 to 500, ≈ 16,000 to 1000', () => {
    const to500 = winsToClimb(390, 500, 390);
    expect(Math.abs(to500 - 510) / 510).toBeLessThan(0.05);
    const to1000 = to500 + winsToClimb(500, 1000, 390);
    expect(Math.abs(to1000 - 16_000) / 16_000).toBeLessThan(0.05);
  });

  it('applies the trainer factor and the bench share', () => {
    const base = { recipientLevel: 50, foeLevel: 50, foeYield: 1, trainerOwned: false, share: 1 };
    expect(xpReward(base)).toBe(120);
    expect(xpReward({ ...base, trainerOwned: true })).toBe(180);
    expect(xpReward({ ...base, share: BENCH_XP_SHARE })).toBe(36);
    expect(xpReward({ ...base, share: 0 })).toBe(0);
    expect(xpReward({ ...base, foeYield: 1.25 })).toBe(150);
    expect(() => xpReward({ ...base, share: 0.3333 })).toThrow(RangeError);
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
