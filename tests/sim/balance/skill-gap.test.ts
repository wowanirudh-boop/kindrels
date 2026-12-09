/**
 * The skill-gap harness (track LEADERS-CORE): deterministic, error-free, paired, and able to
 * compare a trainer with and without its plan. Region tracks call `skillGap` on their own
 * trainers (planning/leaders-core/STATUS.md); this file only pins the harness itself.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { regionPacks } from '../../../src/game/campaign/regions';
import {
  counterFamilies,
  MASHER_TARGET_MIN_FOE,
  meetsTargets,
  overLevelGain,
  rateOf,
  renderSkillGap,
  SKILL_GAP_PARTY,
  SKILL_GAP_TARGETS,
  SKILL_GAP_TARGETS_HALL1,
  skillGap,
} from './skillGap';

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
    expect(Object.keys(a.rows).sort()).toEqual([
      'masher',
      'masher@counter',
      'masherOver',
      'masherOver@counter',
      'master',
      'master@counter',
      'smart',
      'smart@counter',
    ]);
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
      teams: ['random'],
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
    expect(SKILL_GAP_TARGETS_HALL1).toEqual({ masherMax: 0.5, masterMin: 0.8 });
  }, 120_000);

  it('the counter team picks families whose types answer the trainer team', () => {
    const fire = { kindrels: [{ formId: 'torchstack' }, { formId: 'torchstack' }] } as never;
    const pool = [...CONTENT.families.values()].filter((f) => f.homeRegion === 'tidewater');
    const picked = counterFamilies(pool, fire, SKILL_GAP_PARTY, 900);
    expect(picked).toHaveLength(SKILL_GAP_PARTY);
    const types = new Set(
      picked.flatMap((f) => f.forms.flatMap((id) => [...(CONTENT.forms.get(id)?.types ?? [])])),
    );
    expect(types.has('water') || types.has('rock') || types.has('terra')).toBe(true);
    expect(SKILL_GAP_PARTY).toBe(8);
  });

  it('v0.73: no masher target against a three-member master; tier 4 still applies', () => {
    const tally = (wins: number, games: number) => ({ wins, games, rate: wins / games }) as never;
    const res = (foeSize: number) => ({
      rows: { masher: tally(6, 6), 'master@counter': tally(6, 6) },
      errors: [],
      foeSize,
    });
    expect(meetsTargets(res(3), true)).toEqual({ masher: true, master: true, masherTargeted: false });
    expect(meetsTargets(res(6))).toEqual({ masher: false, master: true, masherTargeted: true });
    const weak = { ...res(3), rows: { masher: tally(6, 6), 'master@counter': tally(0, 6) } };
    expect(meetsTargets(weak, true).master).toBe(false);
    expect(MASHER_TARGET_MIN_FOE).toBe(4);
  });

  it('records the built team size of the trainer', () => {
    const r = skillGap({ def, k: 2, runs: 1, seed: 5, players: ['masher'], teams: ['random'] });
    expect(r.foeSize).toBeGreaterThan(0);
  }, 120_000);
});
