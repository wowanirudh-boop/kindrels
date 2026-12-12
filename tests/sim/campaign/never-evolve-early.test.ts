/** GDD §12 v0.83 replaces the v0.77–0.78 wild finals with their first stages. */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import type { FormId } from '../../../src/contracts/ids';
import { FINAL_TOTAL_BAND } from '../../../src/engine/progression/validators/statTotals';
import { allHabitats } from '../../../src/game/campaign/regions';
import { targetTotal } from '../../../tools/family-data/build';
import { seedId } from '../../../tools/family-data/overrides';

/** The 33 forms raised from under the final band in v0.77, now the finals of their own lines. */
const FORMER_SINGLES = [...CONTENT.forms.values()].filter(
  (f) =>
    !f.legendary &&
    f.final &&
    String(f.id) === String(f.familyId) &&
    targetTotal(seedId(f.familyId), 'single', 1) < FINAL_TOTAL_BAND[0],
);

/** The v0.78 early exceptions, whose encounter slots now contain the first stage. */
const ACCEPTED_EARLY: readonly string[] = [
  'starwell: salt-lake-crust: ferrumble',
  'starwell: steppe-road-flowers: cuspecter',
  'starwell: steppe-road-flowers: hourshell',
  'starwell: steppe-road-tallgrass: hopleaf',
  'starwell: steppe-road-tallgrass: tombcarp',
  'terrace: aqueduct-shingle: aurapuff',
  'terrace: barley-grass: fanemoth',
  'terrace: ridge-flags: cuspecter',
  'terrace: ridge-flags: tombcarp',
  'tidewater: floodplain-ricegrass: spurbrawl',
  'tidewater: floodplain-ricegrass: cuspecter',
  'tidewater: floodplain-ponds: tombcarp',
];

describe('v0.83: the former single forms are reached by evolution', () => {
  const habitats = allHabitats();
  const wild = new Set(habitats.flatMap((h) => h.slots.map((s) => s.formId)));

  it('gives each of the 33 raised forms a catchable first stage and an evolution-only final', () => {
    expect(FORMER_SINGLES).toHaveLength(33);
    expect([...CONTENT.forms.values()].filter((f) => f.final && f.stage === 1)).toEqual([]);
    for (const final of FORMER_SINGLES) {
      const family = CONTENT.families.get(final.familyId);
      const root = family && CONTENT.forms.get(family.root);
      const middle = root?.evolutions[0] && CONTENT.forms.get(root.evolutions[0].to);
      expect(root, final.id).toMatchObject({ stage: 1, final: false, obtain: ['wild'] });
      expect(wild.has(root?.id as FormId), final.id).toBe(true);
      expect(middle, final.id).toMatchObject({ stage: 2, final: false });
      expect(
        middle?.evolutions.map((e) => e.to),
        final.id,
      ).toEqual([final.id]);
      expect(final, final.id).toMatchObject({ stage: 3, obtain: ['evolution'] });
      expect(wild.has(final.id), final.id).toBe(false);
    }
  });

  it('preserves the original early slots at their existing rarity for the first stages', () => {
    for (const entry of ACCEPTED_EARLY) {
      const [region, pool, original] = entry.split(': ');
      const form = CONTENT.forms.get(original as FormId);
      const root = form && CONTENT.families.get(form.familyId)?.root;
      const habitat = habitats.find((h) => h.regionId === region && h.id === pool);
      const slot = habitat?.slots.find((s) => s.formId === root);
      if (!slot || !habitat) throw new Error(`missing replacement wild slot ${entry}`);
      const ordinaryWeight = habitat.slots
        .filter((s) => s.chancePerMille === undefined)
        .reduce((total, s) => total + s.weight, 0);
      expect(['rare', 'very-rare'], entry).toContain(slot.rarity);
      expect(slot.weight / ordinaryWeight, entry).toBeLessThanOrEqual(0.05);
    }
  });
});
