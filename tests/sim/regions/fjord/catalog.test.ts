/**
 * The Fjord Isles catalog module (track T24) equals the plan's fjord catalog in real form ids,
 * so the wild tables and trainers are checked against the real catalog.
 */
import { describe, expect, it } from 'vitest';
import { FJORD_CATALOG } from '../../../../content/regions/fjord/habitats/catalog';
import { planCatalogs, slotForms } from '../../../../tools/family-data/catalog';
import { loadBriefs, loadPlan } from '../../../../tools/family-data/main';

describe('Fjord Isles catalog', () => {
  it('matches content/catalog/plan.json, slot for slot', () => {
    const plan = loadPlan() as Parameters<typeof planCatalogs>[0];
    const { forms, problems } = slotForms(plan, loadBriefs());
    expect(problems).toEqual([]);
    const fjord = planCatalogs(plan, forms).find((c) => c.regionId === 'fjord');
    expect(fjord).toBeDefined();
    expect([...FJORD_CATALOG.exclusive].sort()).toEqual([...(fjord?.exclusive ?? [])].sort());
    expect([...FJORD_CATALOG.shared].sort()).toEqual([...(fjord?.shared ?? [])].sort());
  });
});
