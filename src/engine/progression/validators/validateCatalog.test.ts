import { describe, expect, it } from 'vitest';
import type { FormDef } from '../../../contracts/form';
import { formId, itemId, moveId, type RegionId } from '../../../contracts/ids';
import { CATALOG16_RULES, type Catalog16, catalog16, evenBase } from './catalog16.fixture';
import { FULL_CATALOG_RULES, sharedCountFor, validateCatalogCounts } from './catalogCounts';
import { evolutionCycles, validateEvolutionGraph } from './evolutionGraph';
import type { CatalogIssueCode } from './issues';
import { learnsetIssues } from './learnsets';
import { obtainableIn } from './obtainability';
import { validateStatTotals } from './statTotals';
import { validateCatalog } from './validateCatalog';

const run = (c: Catalog16) => validateCatalog(c, { rules: CATALOG16_RULES, sources: c.sources });
const codes = (c: Catalog16) => [...new Set(run(c).map((i) => i.code))].sort();

function form(c: Catalog16, id: string): FormDef {
  const f = c.forms.get(formId(id));
  if (!f) throw new Error(`no fixture form ${id}`);
  return f;
}

function catalog(c: Catalog16, r: RegionId) {
  const cat = c.catalogs.get(r);
  if (!cat) throw new Error(`no catalog ${r}`);
  return cat;
}

describe('catalog validator: the 16-form fixture', () => {
  it('passes', () => {
    expect(run(catalog16())).toEqual([]);
  });

  it('agrees with the regional and global targets for the full game', () => {
    expect(FULL_CATALOG_RULES).toMatchObject({
      exclusivePerRegion: 90,
      totalForms: 1148,
      totalExclusive: 720,
      totalShared: 428,
      sharedEntries: 1512,
      minSharedRegions: 2,
      threeStageProgression: true,
    });
    expect(FULL_CATALOG_RULES.regions).toHaveLength(8);
    expect(FULL_CATALOG_RULES.regions.map((r) => sharedCountFor(FULL_CATALOG_RULES, r))).toEqual([
      188, 193, 187, 188, 185, 191, 193, 187,
    ]);
    for (const rules of [FULL_CATALOG_RULES, CATALOG16_RULES]) {
      expect(rules.totalExclusive + rules.totalShared).toBe(rules.totalForms);
      expect(rules.totalExclusive).toBe(rules.exclusivePerRegion * rules.regions.length);
      expect(rules.sharedEntries).toBe(rules.regions.reduce((sum, r) => sum + sharedCountFor(rules, r), 0));
    }
  });

  it('reaches evolution-only forms through region-gated edges', () => {
    const c = catalog16();
    const tide = c.sources.find((s) => s.regionId === 'tidewater');
    expect([...obtainableIn(c.forms, tide as NonNullable<typeof tide>)].sort()).toEqual(
      ['fx-a1', 'fx-a2', 'fx-g1', 'fx-g2', 'fx-g3', 'fx-i1'].map(formId),
    );
  });
});

describe('v0.83 three-stage progression', () => {
  function line(legendary: boolean) {
    const c = catalog16();
    const root = form(c, 'fx-g1');
    const middle = form(c, 'fx-g2');
    const final = form(c, 'fx-g3');
    const family = c.families.get(root.familyId);
    if (!family) throw new Error(`no fixture family ${root.familyId}`);
    for (const [f, total] of [
      [root, legendary ? 360 : 340],
      [middle, legendary ? 450 : 460],
      [final, legendary ? 580 : 520],
    ] as const) {
      const spread = evenBase(total - 20);
      f.base = { ...spread, hp: spread.hp + spread.spa, spa: 20 };
      if (legendary) f.legendary = true;
    }
    return {
      root,
      middle,
      final,
      forms: new Map([root, middle, final].map((f) => [f.id, f])),
      families: new Map([[family.id, family]]),
    };
  }

  it.each([false, true])('accepts all three stages with legendary lineage %s', (legendary) => {
    const db = line(legendary);
    expect(validateEvolutionGraph(db, true)).toEqual([]);
    expect(validateStatTotals(db, true)).toEqual([]);
  });

  it('rejects a regular first form at 341 and a branch that gains only 59', () => {
    const db = line(false);
    db.root.base = { ...db.root.base, hp: db.root.base.hp + 1 };
    const branch = {
      ...db.final,
      id: formId('fx-g3-branch'),
      base: { ...db.final.base, hp: db.final.base.hp - 1 },
    };
    db.forms.set(branch.id, branch);
    db.middle.evolutions.push({ to: branch.id, ep: 160, conditions: [] });
    expect(validateStatTotals(db, true).map((i) => [i.code, i.formId])).toEqual([
      ['total-out-of-band', db.root.id],
      ['evolution-total-gain', branch.id],
    ]);
  });

  it('rejects a tied weakest attack and a stat set to zero', () => {
    const db = line(false);
    db.root.base = {
      ...db.root.base,
      def: db.root.base.spa,
      spe: db.root.base.spe + db.root.base.def - db.root.base.spa,
    };
    expect(validateStatTotals(db, true).map((i) => i.code)).toEqual(['attack-not-specialised']);
    db.root.base = { ...db.root.base, spa: 0, spe: db.root.base.spe + 20 };
    expect(validateStatTotals(db, true).map((i) => i.code)).toEqual(['stat-out-of-range']);
  });

  it('rejects a skipped stage, an underage final and disconnected stage 1', () => {
    const db = line(false);
    db.root.evolutions = [{ to: db.final.id, ep: 160, conditions: [] }];
    db.middle.evolutions = [];
    db.middle.final = true;
    const extraRoot = { ...db.root, id: formId('fx-another-root'), evolutions: [], final: true };
    db.forms.set(extraRoot.id, extraRoot);
    db.families.get(db.root.familyId)?.forms.push(extraRoot.id);
    const issues = validateEvolutionGraph(db, true).map((i) => [i.code, i.formId]);
    expect(issues).toEqual(
      expect.arrayContaining([
        ['stage-mismatch', db.final.id],
        ['final-mismatch', db.middle.id],
        ['orphan-form', extraRoot.id],
      ]),
    );
  });

  it('reserves special encounters for legendary finals and checks lineage on every edge', () => {
    const db = line(true);
    db.final.legendary = false;
    db.middle.obtain = ['wild', 'legendary'];
    expect(validateEvolutionGraph(db, true).map((i) => [i.code, i.formId])).toEqual([
      ['legendary-lineage-mismatch', db.final.id],
      ['legendary-obtain-mismatch', db.middle.id],
    ]);
  });
});

describe('catalog validator: malformed cases', () => {
  it('rejects a wrong exclusive count', () => {
    const c = catalog16();
    // fx-a2 moves from tidewater's exclusives to terrace's: 1 and 3 instead of 2 and 2.
    const tide = catalog(c, 'tidewater');
    tide.exclusive = tide.exclusive.filter((id) => id !== 'fx-a2');
    catalog(c, 'terrace').exclusive.push(formId('fx-a2'));
    c.sources.find((s) => s.regionId === 'terrace')?.direct.push(formId('fx-a2'));
    expect(
      run(c)
        .filter((i) => i.code === 'exclusive-count')
        .map((i) => i.regionId),
    ).toEqual(['tidewater', 'terrace']);
  });

  it('rejects an exclusive count off by one with everything else whole', () => {
    const c = catalog16();
    // fx-e1 becomes shared with fjord: starwell has one exclusive too few.
    const star = catalog(c, 'starwell');
    star.exclusive = star.exclusive.filter((id) => id !== 'fx-e1');
    star.shared.push(formId('fx-e1'));
    catalog(c, 'fjord').shared.push(formId('fx-e1'));
    c.sources.find((s) => s.regionId === 'fjord')?.direct.push(formId('fx-e1'));
    expect(codes(c)).toEqual(
      [
        'exclusive-count',
        'region-size',
        'shared-count',
        'shared-entries',
        'total-exclusive',
        'total-shared',
      ].sort(),
    );
  });

  it('rejects a shared form in only one region', () => {
    const c = catalog16();
    const star = catalog(c, 'starwell');
    star.shared = star.shared.filter((id) => id !== 'fx-i1');
    star.exclusive.push(formId('fx-e1'));
    star.exclusive = star.exclusive.filter((id, i, xs) => xs.indexOf(id) === i);
    const found = run(c).filter((i) => i.code === 'shared-too-few-regions');
    expect(found.map((i) => i.formId)).toEqual([formId('fx-i1')]);
  });

  it('rejects a form listed as exclusive in one region and shared in another', () => {
    const c = catalog16();
    catalog(c, 'terrace').shared.push(formId('fx-a1'));
    expect(codes(c)).toContain('exclusive-elsewhere');
  });

  it('rejects an unobtainable form', () => {
    const c = catalog16();
    const terrace = c.sources.find((s) => s.regionId === 'terrace');
    if (!terrace) throw new Error('no terrace sources');
    terrace.items = [itemId('tide-shard')]; // the star stone is no longer found in terrace
    const found = run(c);
    expect(found.map((i) => [i.code, i.formId, i.regionId])).toEqual([['unobtainable', 'fx-g3', 'terrace']]);
  });

  it('rejects a form with no direct source and no parent in the region', () => {
    const c = catalog16();
    const fjord = c.sources.find((s) => s.regionId === 'fjord');
    if (!fjord) throw new Error('no fjord sources');
    fjord.direct = fjord.direct.filter((id) => id !== 'fx-f1');
    expect(
      run(c)
        .filter((i) => i.code === 'unobtainable')
        .map((i) => i.formId),
    ).toEqual(['fx-f1', 'fx-f2']);
  });

  it('rejects a cycle in the evolution graph', () => {
    const c = catalog16();
    const g3 = form(c, 'fx-g3');
    g3.evolutions = [{ to: formId('fx-g1'), ep: 100, conditions: [] }];
    g3.final = false;
    expect(evolutionCycles(c.forms)).toEqual([['fx-g1', 'fx-g2', 'fx-g3'].map(formId)]);
    const cycle = run(c).filter((i) => i.code === 'evolution-cycle');
    expect(cycle).toHaveLength(1);
    expect(cycle[0]?.message).toContain('fx-g1 → fx-g2 → fx-g3 → fx-g1');
  });

  it('rejects a child total below the parent total + 60', () => {
    const c = catalog16();
    form(c, 'fx-g2').base = evenBase(460);
    form(c, 'fx-g3').base = evenBase(519); // 59 above, still inside its 500–560 band
    expect(run(c).map((i) => [i.code, i.formId])).toEqual([['evolution-total-gain', 'fx-g3']]);
    form(c, 'fx-g3').base = evenBase(520);
    expect(run(c)).toEqual([]);
  });

  it('rejects a stat outside its range', () => {
    const c = catalog16();
    const e1 = form(c, 'fx-e1');
    e1.base = { ...e1.base, def: 19, spe: e1.base.spe + e1.base.def - 19 };
    expect(run(c).map((i) => [i.code, i.formId])).toEqual([['stat-out-of-range', 'fx-e1']]);
  });

  it('allows legendary stats up to 200 and no further', () => {
    const c = catalog16();
    const d1 = form(c, 'fx-d1');
    d1.base = { hp: 200, atk: 100, def: 80, spa: 80, spd: 70, spe: 70 };
    expect(run(c)).toEqual([]);
    d1.base = { ...d1.base, hp: 201, spe: 69 };
    expect(codes(c)).toEqual(['stat-out-of-range']);
  });

  it('rejects a base total outside its stage band', () => {
    const c = catalog16();
    form(c, 'fx-e1').base = evenBase(560); // single-stage band 450–540
    form(c, 'fx-g1').base = evenBase(279); // three-stage first band 280–340
    expect(
      run(c)
        .map((i) => `${i.code} ${i.formId}`)
        .sort(),
    ).toEqual(['total-out-of-band fx-e1', 'total-out-of-band fx-g1']);
  });

  it('rejects inconsistent stages, final flags, families and orphans', () => {
    const c = catalog16();
    form(c, 'fx-g3').stage = 2;
    form(c, 'fx-i1').final = false;
    form(c, 'fx-j1').stage = 2;
    form(c, 'fx-a1').evolutions.push({ to: formId('fx-zz'), ep: 1, conditions: [] });
    const got = codes(c);
    for (const code of [
      'stage-mismatch',
      'final-mismatch',
      'orphan-form',
      'root-mismatch',
      'unknown-evolution-target',
    ] satisfies CatalogIssueCode[])
      expect(got).toContain(code);
  });

  it('rejects unknown, uncatalogued and duplicate forms', () => {
    const c = catalog16();
    catalog(c, 'fjord').shared.push(formId('fx-h1'));
    catalog(c, 'terrace').shared.push(formId('fx-nobody'));
    const extra = { ...form(c, 'fx-i1'), id: formId('fx-k1'), familyId: form(c, 'fx-i1').familyId };
    c.forms.set(extra.id, extra);
    c.families.get(extra.familyId)?.forms.push(extra.id);
    const got = codes(c);
    for (const code of [
      'duplicate-catalog-entry',
      'unknown-form',
      'uncatalogued-form',
      'total-forms',
    ] satisfies CatalogIssueCode[])
      expect(got).toContain(code);
  });

  it('leaves forms declared outside the catalog out of the counts (track CATALOG)', () => {
    const c = catalog16();
    const extra = { ...form(c, 'fx-i1'), id: formId('fx-k1'), index: 99 };
    c.forms.set(extra.id, extra);
    const counts = (outside?: ReadonlySet<ReturnType<typeof formId>>) =>
      validateCatalogCounts(c, CATALOG16_RULES, outside ? { outside } : {}).map((i) => i.code);
    expect(counts()).toEqual(['uncatalogued-form', 'total-forms']);
    expect(counts(new Set([extra.id]))).toEqual([]);
    catalog(c, 'fjord').shared.push(extra.id);
    expect(counts(new Set([extra.id]))).toContain('outside-form-in-catalog');
  });

  it('reports a missing catalog', () => {
    const c = catalog16();
    c.catalogs.delete('fjord');
    expect(codes(c)).toContain('missing-catalog');
  });
});

describe('learnset band coverage', () => {
  it('passes a learnset on the full schedule', () => {
    expect(learnsetIssues(form(catalog16(), 'fx-a1'))).toEqual([]);
  });

  it('rejects a learnset with one move in the k = 8 band', () => {
    const f = form(catalog16(), 'fx-a1');
    f.learnset = f.learnset.filter((e) => e.level !== 430 && e.level !== 460);
    expect(learnsetIssues(f).map((i) => i.message)).toEqual([
      'fx-a1 learns 1 move(s) in band k = 8 (380–460), needs 2',
    ]);
  });

  it('rejects a learnset that skips a middle band and a level past the schedule', () => {
    const f = form(catalog16(), 'fx-a1');
    f.learnset = f.learnset.filter((e) => e.level < 195 || e.level > 265);
    f.learnset.push({ level: 500, moveId: moveId('late-move') });
    expect(learnsetIssues(f).map((i) => i.code)).toEqual(['learnset-level-range', 'learnset-band-coverage']);
  });

  it('is part of the catalog run unless turned off', () => {
    const c = catalog16();
    form(c, 'fx-b2').learnset = [];
    expect(codes(c)).toEqual(['learnset-band-coverage']);
    expect(validateCatalog(c, { rules: CATALOG16_RULES, sources: c.sources, learnsets: false })).toEqual([]);
  });
});
