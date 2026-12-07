import { describe, expect, it } from 'vitest';
import { type FormId, type HabitatId, TYPE_IDS, type TypeId } from '../../../contracts/ids';
import type { Climate, HabitatDef } from '../../../contracts/world';
import { compileAreaOrThrow } from '../format';
import { checkDiversity, DIVERSITY_RULES, type DiversityInput, habitatsInAreas } from './diversity';
import type { FormFacts } from './forms';
import { testRegion } from './testRegion';

/** One form per type (`f-<type>`), so a habitat's slots pick types directly. */
const FORMS = new Map<FormId, FormFacts>(TYPE_IDS.map((t) => [`f-${t}` as FormId, { types: [t] }]));

const hab = (id: string, climate: Climate, types: readonly TypeId[]): HabitatDef => ({
  id: id as HabitatId,
  regionId: 'tidewater',
  climate,
  biome: id,
  underground: false,
  method: 'walk',
  slots: types.map((t) => ({ formId: `f-${t}` as FormId, weight: 10, relLevel: [0, 100], rarity: 'common' })),
});

/** A green region: 19 types over 19 slots (each 5%), 10 of them early in two climates. */
function green(): DiversityInput {
  const early = hab('early-coast', 'coast', TYPE_IDS.slice(0, 5));
  const early2 = hab('early-plains', 'plains', TYPE_IDS.slice(5, 10));
  const late = hab('late-cold', 'cold', TYPE_IDS.slice(10));
  return {
    regionId: 'tidewater',
    habitats: [early, early2, late],
    forms: FORMS,
    earlyHabitats: new Set([early.id, early2.id]),
  };
}

const codes = (i: DiversityInput) => checkDiversity(i).map((x) => x.code);

describe('the diversity validator', () => {
  it('passes a diverse region', () => {
    expect(checkDiversity(green())).toEqual([]);
  });

  it('keeps the draft thresholds', () => {
    expect(DIVERSITY_RULES).toEqual({
      minWildTypes: 14,
      minEarlyTypes: 8,
      minEarlyClimates: 2,
      maxTypeShare: 0.2,
    });
  });

  it('rule 2: flags fewer than 14 wild types', () => {
    const i = green();
    i.habitats = [
      i.habitats[0] as HabitatDef,
      i.habitats[1] as HabitatDef,
      hab('late', 'cold', TYPE_IDS.slice(10, 13)),
    ];
    expect(codes(i)).toEqual(['too-few-wild-types']);
  });

  it('rule 3: flags fewer than 8 early types', () => {
    const i = green();
    i.earlyHabitats = new Set(['early-coast' as HabitatId]);
    expect(codes(i)).toEqual(['too-few-early-types']);
  });

  it('rule 3: flags early types from a single climate', () => {
    const i = green();
    i.habitats = [
      hab('early-coast', 'coast', TYPE_IDS.slice(0, 10)),
      hab('late-cold', 'cold', TYPE_IDS.slice(10)),
    ];
    i.earlyHabitats = new Set(['early-coast' as HabitatId]);
    expect(codes(i)).toEqual(['too-few-early-types']);
  });

  it('rule 4: flags a type above 20% of slots, counting both types of a dual-type form', () => {
    const i = green();
    const forms = new Map(FORMS);
    forms.set('f-dual' as FormId, { types: ['water', 'fire'] });
    const extra: HabitatDef = {
      ...hab('extra', 'coast', []),
      slots: Array.from({ length: 5 }, () => ({
        formId: 'f-dual' as FormId,
        weight: 1,
        relLevel: [0, 10] as const,
        rarity: 'common' as const,
      })),
    };
    i.forms = forms;
    i.habitats = [...i.habitats, extra];
    const issues = checkDiversity(i);
    expect(issues.map((x) => x.code)).toEqual(['type-over-share', 'type-over-share']);
    expect(issues.map((x) => x.message.split(' ')[0])).toEqual(['fire', 'water']);
  });

  it('takes tunable thresholds', () => {
    const i = { ...green(), rules: { minWildTypes: 20 } };
    expect(codes(i)).toEqual(['too-few-wild-types']);
  });

  it('collects early habitats from areas', () => {
    const t = testRegion();
    const areas = Object.values(t.sources).map(compileAreaOrThrow);
    expect([...habitatsInAreas(areas, new Set(['vt-town', 'vt-plains'] as never))].sort()).toEqual([
      'vt-plains-grass',
      'vt-shallows',
    ]);
  });
});
