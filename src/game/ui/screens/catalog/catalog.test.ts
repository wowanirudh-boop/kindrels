// Unit checks for the Catalog's data (track T26): the 800-form fixture's shape, per-region
// family and form counts, filters (types stay hidden until caught), the evolution line and
// seen/caught derived from owned Kindrels or from the save slice's bitsets.
import { describe, expect, it } from 'vitest';
import { type FormId, formId, REGION_IDS } from '../../../../contracts/ids';
import { withBits } from '../../../../engine/progression/history';
import { fixtureState } from '../fixtures';
import {
  evolutionLine,
  filterForms,
  formsInOrder,
  habitatsOf,
  NO_FILTER,
  overallTally,
  regionTally,
  seenAndCaught,
  statusOf,
} from './model';
import {
  catalogFixture,
  catalogSource,
  FIXTURE_FAMILIES_PER_REGION,
  FIXTURE_FORMS,
  FIXTURE_REGION_FORMS,
} from './source';

describe('catalog fixture', () => {
  const { source } = catalogFixture();

  it('has 800 forms with unique indices 1..800 in 392 families', () => {
    const forms = formsInOrder(source.db);
    expect(forms).toHaveLength(FIXTURE_FORMS);
    expect(forms.map((f) => f.index)).toEqual(Array.from({ length: FIXTURE_FORMS }, (_, i) => i + 1));
    expect(source.db.families.size).toBe(392);
    for (const fam of source.db.families.values())
      for (const id of fam.forms) expect(source.db.forms.get(id)?.familyId).toBe(fam.id);
  });

  it('shows x/45 families and x/200 forms per region', () => {
    for (const r of REGION_IDS) {
      const t = regionTally(source, r);
      expect(t.families.total, r).toBe(FIXTURE_FAMILIES_PER_REGION);
      expect(t.forms.total, r).toBe(FIXTURE_REGION_FORMS);
      expect(t.families.caught).toBeLessThanOrEqual(t.families.total);
      expect(t.forms.caught).toBeLessThanOrEqual(t.forms.seen);
    }
  });

  it('totals count caught forms as seen', () => {
    const t = overallTally(source);
    expect(t.total).toBe(FIXTURE_FORMS);
    expect(t.caught).toBeGreaterThan(0);
    expect(t.seen).toBeGreaterThan(t.caught);
    expect(t.seen).toBeLessThan(t.total);
  });

  it('a new game catalog is empty', () => {
    const t = overallTally(catalogFixture({ empty: true }).source);
    expect(t.seen).toBe(0);
    expect(t.caught).toBe(0);
  });

  it('filters by region, stage and status', () => {
    const r = filterForms(source, { ...NO_FILTER, region: 'fjord' });
    expect(r).toHaveLength(FIXTURE_REGION_FORMS);
    const s2 = filterForms(source, { ...NO_FILTER, stage: 2 });
    expect(s2.length).toBeGreaterThan(0);
    expect(s2.every((f) => f.stage === 2)).toBe(true);
    const unseen = filterForms(source, { ...NO_FILTER, status: 'unseen' });
    expect(unseen.every((f) => statusOf(source, f.id) === 'unseen')).toBe(true);
    const caught = filterForms(source, { ...NO_FILTER, status: 'caught' }).length;
    const seen = filterForms(source, { ...NO_FILTER, status: 'seen' }).length;
    expect(caught + seen + unseen.length).toBe(FIXTURE_FORMS);
  });

  it('never reveals the types of forms that are not caught', () => {
    const fire = filterForms(source, { ...NO_FILTER, type: 'fire' });
    expect(fire.length).toBeGreaterThan(0);
    for (const f of fire) {
      expect(statusOf(source, f.id)).toBe('caught');
      expect(f.types).toContain('fire');
    }
  });

  it('lists fixture habitats with their area', () => {
    const first = source.db.catalogs.get('tidewater')?.exclusive[0] as FormId;
    const homes = habitatsOf(source, first);
    expect(homes.length).toBeGreaterThan(0);
    expect(homes[0]?.regionId).toBe('tidewater');
  });
});

describe('catalog model', () => {
  const fx = fixtureState();

  it('walks a branching family from its root', () => {
    // The screens' fixture has two branching families (echolet and kiteray).
    const fam = [...fx.db.families.values()].find((f) => f.branching);
    expect(fam).toBeDefined();
    const line = evolutionLine(fx.db, fam?.forms[fam.forms.length - 1] as FormId);
    expect(line[0]?.form.id).toBe(fam?.root);
    expect(line[0]?.from).toBeNull();
    expect(line.length).toBe(fam?.forms.length);
    for (const step of line.slice(1)) expect(step.from?.ep).toBeGreaterThan(0);
  });

  it('derives caught from owned Kindrels, with where each was caught', () => {
    const owned = [...fx.party, ...fx.storage];
    const { seen, caught, caughtAt } = seenAndCaught(fx.db, owned);
    for (const k of owned) {
      expect(caught.has(k.formId)).toBe(true);
      expect(seen.has(k.formId)).toBe(true);
    }
    const k = owned[0];
    expect(caughtAt.get(k?.capture.formId as FormId)?.regionId).toBeDefined();
  });

  it('reads the save slice bitsets when there is one', () => {
    const forms = formsInOrder(fx.db);
    const a = forms[0];
    const b = forms[1];
    if (!a || !b) throw new Error('fixture forms');
    const state = { seen: withBits('', [a.index, b.index]), caught: withBits('', [a.index]) };
    const r = seenAndCaught(fx.db, [], state);
    expect([...r.caught]).toEqual([a.id]);
    expect(r.seen.has(b.id)).toBe(true);
    expect(r.seen.has(a.id)).toBe(true);
  });

  it('builds a live source over content without region catalogs', () => {
    const src = catalogSource({ ...fx.db }, fx.party);
    const t = regionTally(src, 'tidewater');
    // The fixture's families all live in Tidewater.
    expect(t.families.total).toBe(fx.db.families.size);
    expect(t.forms.total).toBeGreaterThanOrEqual(fx.db.forms.size);
    expect(statusOf(src, formId('no-such-form'))).toBe('unseen');
  });
});
