/**
 * The skill-gap harness (track LEADERS-CORE): deterministic, error-free, paired, and able to
 * compare a trainer with and without its plan. Region tracks call `skillGap` on their own
 * trainers (planning/leaders-core/STATUS.md); this file only pins the harness itself.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { bandFor } from '../../../src/contracts/bands';
import type { TrainerDef } from '../../../src/contracts/trainer';
import { buildNpcTeam } from '../../../src/engine/trainers';
import { regionPacks } from '../../../src/game/campaign/regions';
import {
  COUNTER_TYPE_CAP,
  counterFamilies,
  counterHintTypes,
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
    const fire = {
      kindrels: [
        { formId: 'torchstack', loadout: { moves: [] } },
        { formId: 'torchstack', loadout: { moves: [] } },
      ],
    } as never;
    const pool = [...CONTENT.families.values()].filter((f) => f.homeRegion === 'tidewater');
    const picked = counterFamilies(pool, fire, SKILL_GAP_PARTY, 900);
    expect(picked).toHaveLength(SKILL_GAP_PARTY);
    const types = new Set(
      picked.flatMap((f) => f.forms.flatMap((id) => [...(CONTENT.forms.get(id)?.types ?? [])])),
    );
    expect(types.has('water') || types.has('rock') || types.has('terra')).toBe(true);
    expect(SKILL_GAP_PARTY).toBe(8);
  });

  it('the counter pick reads the plan hint, caps any one type at three, and answers Voss with terra', () => {
    expect(counterHintTypes('Terra Kindrels ignore Electric; cure paralysis.')).toEqual([
      'electric',
      'terra',
    ]);
    expect(counterHintTypes(undefined)).toEqual([]);
    expect(counterHintTypes('hit the light one with dark moves')).toEqual([]);
    const pack = regionPacks().get('iron-capital');
    const voss = pack?.trainers.find((t) => t.id === 'ic-hall-electric-voss');
    if (!pack || !voss) throw new Error('no Voss');
    const foe = buildNpcTeam(
      voss,
      { k: 6, band: bandFor(6), difficulty: 'normal', saveSeed: 1 },
      { db: CONTENT },
    );
    const cat = new Set<string>([...(pack.catalog?.exclusive ?? []), ...(pack.catalog?.shared ?? [])]);
    const pool = [...CONTENT.families.values()].filter(
      (f) => f.forms.some((id) => cat.has(id)) && f.forms.every((id) => !CONTENT.forms.get(id)?.legendary),
    );
    const picked = counterFamilies(pool, foe, SKILL_GAP_PARTY, voss.storyPos, {
      counter: voss.plan?.counter ?? '',
    });
    expect(picked).toHaveLength(SKILL_GAP_PARTY);
    const typesOf = (f: (typeof picked)[number]) => {
      const forms = f.forms.map((id) => CONTENT.forms.get(id)).filter((x) => x !== undefined);
      const top = forms.reduce((a, b) => (b.stage > a.stage ? b : a));
      return top.types as readonly string[];
    };
    expect(picked.some((f) => typesOf(f).includes('terra'))).toBe(true);
    const per = new Map<string, number>();
    for (const f of picked) for (const t of typesOf(f)) per.set(t, (per.get(t) ?? 0) + 1);
    expect(Math.max(...per.values())).toBeLessThanOrEqual(COUNTER_TYPE_CAP);
    expect(COUNTER_TYPE_CAP).toBe(3);
  }, 60_000);
});
