import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REGION_IDS } from '../../src/contracts/ids';
import { checkPlan, planStats } from './check';
import { PLAN_PATH, solvedPlanJson } from './main';
import { type CatalogPlan, deriveCatalogs, planForms } from './plan';
import { catalogRules, exclusiveSingles, LEGENDARY_COUNT, STAGE_MIX, stageTargets } from './rules';
import { solveCatalog } from './solver';

const root = resolve(import.meta.dirname, '../..');
const expanded = JSON.parse(readFileSync(resolve(root, PLAN_PATH), 'utf8')) as CatalogPlan;
const rules = catalogRules(LEGENDARY_COUNT);
const committed = solveCatalog(rules, { seed: expanded.seed });
const clone = (p: CatalogPlan): CatalogPlan => JSON.parse(JSON.stringify(p));
const rules2 = (p: CatalogPlan) => checkPlan(p, rules).map((i) => i.rule);

describe('catalog plan', () => {
  it('is the solver output (run node tools/catalog-solver/run.mjs solve)', () => {
    expect(expanded).toEqual(JSON.parse(solvedPlanJson(expanded)));
    expect(planForms(expanded)).toHaveLength(1148);
    for (const f of expanded.families)
      expect(new Set(f.forms.map((x) => x.stage))).toEqual(new Set([1, 2, 3]));
  });

  it('meets every rule: 800 forms, 60 + 140 per region, 1,120 shared entries, tiers, types, stage mix', () => {
    expect(checkPlan(committed, rules)).toEqual([]);
    const st = planStats(committed, rules);
    expect(st.forms).toBe(800);
    expect(st.families).toBe(360);
    expect(st.sharedEntries).toBe(1120);
    expect(st.tierForms).toEqual({ 8: 16, 6: 32, 4: 80, 3: 96, 2: 96 });
    for (const c of committed.catalogs) {
      expect(c.exclusive).toHaveLength(60);
      expect(c.shared).toHaveLength(140);
    }
    expect(st.primary.water).toBe(66);
    expect(st.primary.dragon).toBe(26);
    expect(planForms(committed).filter((x) => x.form.role === 'legendary')).toHaveLength(40);
    // §3.5 stage mix: 266 / 106 / 334 / 54 / 40.
    expect(stageTargets(rules).overall).toEqual(STAGE_MIX);
    for (const [k, v] of Object.entries(STAGE_MIX))
      expect(Math.abs(st.stageMix[k as keyof typeof STAGE_MIX] - v)).toBeLessThan(0.03);
  });

  it('keeps the legendary count one constant (Gate M4b): 24 and 56 also solve', () => {
    expect(LEGENDARY_COUNT).toBe(40);
    for (const n of [24, 56]) {
      const r = catalogRules(n);
      expect(exclusiveSingles(r)).toBe(4 + (40 - n) / 8);
      const plan = solveCatalog(r, { seed: 1 });
      expect(checkPlan(plan, r)).toEqual([]);
      expect(planForms(plan).filter((x) => x.form.role === 'legendary')).toHaveLength(n);
    }
    expect(() => solveCatalog(catalogRules(44))).toThrow(/split evenly/);
  });

  it('is deterministic for a seed', () => {
    expect(solveCatalog(rules, { seed: 7 })).toEqual(solveCatalog(rules, { seed: 7 }));
  });

  it('family-level membership: every form of a family is in the same catalogs, branches only in their region', () => {
    for (const f of committed.families) {
      for (const c of committed.catalogs) {
        const inside = f.forms
          .filter((x) => !x.regionalBranch)
          .map((x) => c.exclusive.includes(x.slot) || c.shared.includes(x.slot));
        expect(new Set(inside).size).toBeLessThanOrEqual(1);
      }
      for (const x of f.forms.filter((y) => y.regionalBranch)) {
        const where = committed.catalogs.filter((c) => c.exclusive.includes(x.slot)).map((c) => c.regionId);
        expect(where).toEqual([x.regionalBranch]);
        expect(f.regions).toContain(x.regionalBranch);
      }
    }
  });

  it('catches broken plans', () => {
    // A form moved out of its family's catalogs.
    const a = clone(committed);
    const cat = a.catalogs[0] as CatalogPlan['catalogs'][number];
    const moved = cat.shared.pop() as string;
    (a.catalogs[1] as CatalogPlan['catalogs'][number]).shared.push(moved);
    expect(rules2(a)).toContain('membership');
    // A shared family dropped from a region: entries, tiers and counts break.
    const b = clone(committed);
    const fam = b.families.find((f) => f.kind === 'shared' && f.regions.length === 3);
    fam?.regions.pop();
    b.catalogs = deriveCatalogs(b.families, REGION_IDS);
    expect(rules2(b)).toEqual(expect.arrayContaining(['shared-entries', 'tiers', 'catalogs']));
    // One type everywhere: cap and floors break.
    const c = clone(committed);
    for (const f of c.families) for (const x of f.forms) x.types = ['water'];
    expect(rules2(c)).toEqual(
      expect.arrayContaining(['type-cap', 'type-floor', 'type-final', 'primary', 'dual']),
    );
    // Stage mix: every middle form relabelled final.
    const d = clone(committed);
    for (const f of d.families) for (const x of f.forms) if (x.role === 'middle') x.role = 'final';
    expect(rules2(d)).toContain('stage-mix');
    // A legendary made shared.
    const e = clone(committed);
    const leg = e.families.find((f) => f.shape === 'legendary');
    if (leg) leg.kind = 'shared';
    expect(rules2(e)).toContain('legendaries');
  });
});
