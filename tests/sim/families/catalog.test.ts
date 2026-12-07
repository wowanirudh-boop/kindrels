/**
 * The whole catalog (creature-design §3.5): every slot of `content/catalog/plan.json` bound to
 * one family, the catalog validators (counts, membership, evolution graph, stat totals,
 * learnsets) and the plan rules (stage mix, type floors and caps per region) over the real
 * forms. The pilot families are extras outside the catalog.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import { PILOT_FAMILIES } from '../../../tools/family-data/build';
import { catalogIssues } from '../../../tools/family-data/main';

describe('whole catalog', () => {
  const r = catalogIssues();

  it('binds every slot to one family', () => {
    expect(r.slots).toEqual([]);
  });

  it('passes the catalog validators and the plan rules', () => {
    expect(r.catalog).toEqual([]);
    expect(r.plan).toEqual([]);
  });

  it('leaves only pilot forms outside the catalog', () => {
    const pilot = new Set<string>(PILOT_FAMILIES);
    expect(r.extras.filter((id) => !pilot.has(CONTENT.forms.get(id)?.familyId as string))).toEqual([]);
  });
});
