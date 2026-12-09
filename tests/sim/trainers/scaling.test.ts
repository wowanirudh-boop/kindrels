import { describe, expect, it } from 'vitest';
import { bandFor, levelAt } from '../../../src/contracts/bands';
import { DIFFICULTIES, TRAINER_ROLES, type TrainerRole } from '../../../src/contracts/trainer';
import {
  aiTierFor,
  DIFFICULTY_LEVEL_FACTOR,
  DRAFT_CASUAL_LEVEL_FACTOR,
  KIT_UNLOCK,
  kitTierFor,
  kitUnlocks,
  memberPosition,
  movesetKitTier,
  type NpcKitTier,
  npcExpertisePoints,
  npcExpertiseTenths,
  npcMemberLevel,
  npcStage,
  scaleLevel,
} from '../../../src/engine/scaling';

/** trainers-competition draft §3.1, copied independently: [roleAi, roleKit, expertise %, stage bonus]. */
const DRAFT: Record<TrainerRole, [number, number, number, number]> = {
  route: [1, 0, 0, 0],
  factionGrunt: [1, 0, 0, 0],
  story: [2, 2, 5, 0],
  factionAdmin: [2, 2, 5, 0.15],
  hallMaster: [2, 2, 8, 0.1],
  entrantD: [1, 1, 3, 0.25],
  entrantC: [2, 2, 5, 0.25],
  entrantB: [2, 3, 7, 0.25],
  entrantA: [3, 4, 9, 0.25],
  entrantS: [3, 5, 12, 0.25],
  councillor: [3, 5, 12, 0.35],
  factionLeader: [3, 5, 12, 0.35],
  champion: [3, 6, 15, 0.35],
  rival: [3, 6, 15, 0.35],
};
const DIFF = { casual: -1, normal: 0, hard: 1, master: 2 } as const;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const KS = [0, 1, 2, 3, 4, 5, 6, 7, 8];

describe('AI and kit tiers (TC1)', () => {
  it('reproduce the draft table for every role × k × difficulty', () => {
    let cells = 0;
    for (const role of TRAINER_ROLES)
      for (const k of KS)
        for (const d of DIFFICULTIES) {
          const [ai, kit] = DRAFT[role];
          expect(aiTierFor(role, k, d), `${role} k${k} ${d}`).toBe(
            clamp(ai + Math.floor(k / 3) + DIFF[d], 0, 4),
          );
          expect(kitTierFor(role, k, d), `${role} k${k} ${d}`).toBe(clamp(kit + k + DIFF[d], 0, 9));
          cells++;
        }
    expect(cells).toBe(14 * 9 * 4);
  });

  it('pins the whole table', () => {
    const lines = TRAINER_ROLES.map(
      (role) =>
        `${role}: ${DIFFICULTIES.map((d) => KS.map((k) => `${aiTierFor(role, k, d)}${kitTierFor(role, k, d)}`).join(' ')).join(' | ')}`,
    );
    expect(lines).toMatchSnapshot();
  });

  it('matches the worked examples', () => {
    expect([aiTierFor('route', 0, 'normal'), kitTierFor('route', 0, 'normal')]).toEqual([1, 0]);
    expect([aiTierFor('route', 6, 'normal'), kitTierFor('route', 6, 'normal')]).toEqual([3, 6]);
    expect([aiTierFor('champion', 0, 'normal'), kitTierFor('champion', 0, 'normal')]).toEqual([3, 6]);
    expect([aiTierFor('champion', 0, 'master'), kitTierFor('champion', 0, 'master')]).toEqual([4, 8]);
  });

  it('are monotonic in k and difficulty', () => {
    for (const role of TRAINER_ROLES)
      for (const d of DIFFICULTIES)
        for (const k of KS.slice(1)) {
          expect(aiTierFor(role, k, d)).toBeGreaterThanOrEqual(aiTierFor(role, k - 1, d));
          expect(kitTierFor(role, k, d)).toBeGreaterThanOrEqual(kitTierFor(role, k - 1, d));
        }
  });

  it('reject a bad k', () => {
    expect(() => aiTierFor('route', 9, 'normal')).toThrow(RangeError);
    expect(() => kitTierFor('route', 1.5, 'normal')).toThrow(RangeError);
  });
});

describe('NPC expertise (role formula)', () => {
  it('is min(30, base + 2.5k) per cent for every role and k', () => {
    for (const role of TRAINER_ROLES)
      for (const k of KS)
        expect(npcExpertiseTenths(role, k)).toBe(Math.min(300, DRAFT[role][2] * 10 + 25 * k));
  });

  it('converts to points on the contract scale (100 points = 30 %)', () => {
    expect(npcExpertisePoints('route', 0)).toBe(0);
    expect(npcExpertisePoints('champion', 0)).toBe(50);
    expect(npcExpertisePoints('rival', 6)).toBe(100);
    expect(npcExpertisePoints('hallMaster', 2)).toBe(43.33);
  });
});

describe('stage by story position', () => {
  it('matches the worked examples', () => {
    expect(npcStage(3, 200, 'route')).toBe(1);
    expect(npcStage(3, 200, 'hallMaster')).toBe(1);
    expect(npcStage(3, 500, 'hallMaster')).toBe(2);
    expect(npcStage(3, 900, 'entrantB')).toBe(3);
    expect(npcStage(2, 500, 'route')).toBe(2);
  });

  it('reproduces the formula for every role, family size and story position', () => {
    for (const role of TRAINER_ROLES)
      for (const n of [1, 2, 3])
        for (let s = 0; s <= 1000; s += 10) {
          const want = clamp(1 + Math.floor((s / 1000 + DRAFT[role][3]) * n + 1e-9), 1, n);
          expect(npcStage(n, s, role), `${role} n${n} s${s}`).toBe(want);
        }
  });

  it('is monotonic in story position and applies a doctrine bias', () => {
    for (const role of TRAINER_ROLES)
      for (let s = 10; s <= 1000; s += 10)
        expect(npcStage(3, s, role)).toBeGreaterThanOrEqual(npcStage(3, s - 10, role));
    expect(npcStage(3, 0, 'route', 1)).toBe(2);
    expect(npcStage(3, 1000, 'champion', 1)).toBe(3);
  });

  it('rejects bad input', () => {
    expect(() => npcStage(0, 0, 'route')).toThrow(RangeError);
    expect(() => npcStage(3, 1001, 'route')).toThrow(RangeError);
  });
});

describe('levels', () => {
  it('are monotonic in k and in p (exhaustive over the bands)', () => {
    for (let k = 0; k <= 8; k++)
      for (let p = 0; p <= 1000; p++) {
        const l = levelAt(bandFor(k), p);
        if (p > 0) expect(l).toBeGreaterThanOrEqual(levelAt(bandFor(k), p - 1));
        if (k > 0) expect(l).toBeGreaterThanOrEqual(levelAt(bandFor(k - 1), p));
      }
  });

  it('built member levels are monotonic in k and in the ace position, and fall with team index', () => {
    for (const d of DIFFICULTIES)
      for (let k = 0; k <= 8; k++)
        for (let p = 0; p <= 1000; p += 7)
          for (let i = 0; i < 6; i++) {
            const l = npcMemberLevel(bandFor(k), p, i, 0, d);
            if (k > 0) expect(l).toBeGreaterThanOrEqual(npcMemberLevel(bandFor(k - 1), p, i, 0, d));
            if (p >= 7) expect(l).toBeGreaterThanOrEqual(npcMemberLevel(bandFor(k), p - 7, i, 0, d));
            if (i > 0) expect(l).toBeLessThanOrEqual(npcMemberLevel(bandFor(k), p, i - 1, 0, d));
          }
  });

  it('spreads the team 0.03 per index and clamps at the band minimum', () => {
    expect([0, 1, 2, 3, 4, 5].map((i) => memberPosition(970, i))).toEqual([970, 940, 910, 880, 850, 820]);
    expect(memberPosition(40, 3)).toBe(0);
    expect(memberPosition(990, 0, 50)).toBe(1000);
  });

  it('change with difficulty only through the build-time factor: 1 on Casual and Normal (m6), +5% Hard, +10% Master (v0.76)', () => {
    expect(Object.values(DIFFICULTY_LEVEL_FACTOR)).toEqual([1000, 1000, 1050, 1100]);
    expect(scaleLevel(122, DRAFT_CASUAL_LEVEL_FACTOR)).toBe(116);
    expect(scaleLevel(1, DRAFT_CASUAL_LEVEL_FACTOR)).toBe(1);
    expect(scaleLevel(10, 1050)).toBe(11);
    expect(scaleLevel(100, 1100)).toBe(110);
    expect(scaleLevel(460, 1100)).toBe(506);
    expect(() => scaleLevel(10, 2001)).toThrow(RangeError);
    expect(() => scaleLevel(10, 0)).toThrow(RangeError);
  });
});

describe('kit unlocks', () => {
  it('are cumulative', () => {
    let prev = 0;
    for (let k = 0; k <= 9; k++) {
      const n = Object.values(kitUnlocks(k as NpcKitTier)).filter(Boolean).length;
      expect(n).toBeGreaterThanOrEqual(prev);
      prev = n;
    }
    expect(Object.values(kitUnlocks(0)).some(Boolean)).toBe(false);
    expect(Object.values(kitUnlocks(9)).every(Boolean)).toBe(true);
    expect(kitUnlocks(KIT_UNLOCK.allCalls as NpcKitTier).allCalls).toBe(true);
  });

  it('pass the full 0–9 contract kit tier to movesets (no cap at 4)', () => {
    expect([0, 3, 4, 9].map((k) => movesetKitTier(k as NpcKitTier))).toEqual([0, 3, 4, 9]);
  });
});
