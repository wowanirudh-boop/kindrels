/**
 * The skill-gap harness (track LEADERS-CORE): deterministic, error-free, paired, and able to
 * compare a trainer with and without its plan. Region tracks call `skillGap` on their own
 * trainers (planning/leaders-core/STATUS.md); this file only pins the harness itself.
 */
import { describe, expect, it } from 'vitest';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { regionPacks } from '../../../src/game/campaign/regions';
import { overLevelGain, rateOf, renderSkillGap, SKILL_GAP_TARGETS, skillGap } from './skillGap';

const trainer = (id: string): TrainerDef => {
  const t = [...regionPacks().values()].flatMap((p) => p.trainers).find((x) => x.id === id);
  if (!t) throw new Error(`no trainer ${id}`);
  return t;
};

describe('skill-gap harness', () => {
  const def = trainer('tidewater-master-pask');

  it('plays every persona on the same battles, deterministically and without errors', () => {
    const a = skillGap({ def, k: 2, runs: 2, seed: 5 });
    const b = skillGap({ def, k: 2, runs: 2, seed: 5 });
    expect(a.errors).toEqual([]);
    expect(Object.keys(a.rows).sort()).toEqual(['masher', 'masherOver', 'master', 'smart']);
    for (const t of Object.values(a.rows)) expect(t?.games).toBe(2);
    expect(renderSkillGap(def, b)).toBe(renderSkillGap(def, a));
  }, 120_000);

  it('compares the masher against the same trainer without its plan', () => {
    const planned: TrainerDef = {
      ...def,
      plan: { archetype: 'speedControl', keyMoves: ['numbing-pulse' as never], switchRule: 'threatened' },
    };
    const r = skillGap({
      def: planned,
      k: 2,
      runs: 2,
      seed: 5,
      players: ['masher', 'masherOver'],
      compareWithoutPlan: true,
    });
    expect(r.errors).toEqual([]);
    expect(Object.keys(r.rows).sort()).toEqual([
      'masher',
      'masher:noPlan',
      'masherOver',
      'masherOver:noPlan',
    ]);
    const gain = overLevelGain(r);
    expect(gain.withoutPlan).not.toBeNull();
    expect(rateOf(r, 'masher')).toBeGreaterThanOrEqual(0);
    expect(SKILL_GAP_TARGETS).toEqual({ masherMax: 0.25, masterMin: 0.7, overLevel: 5 });
  }, 120_000);
});
