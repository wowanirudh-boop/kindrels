/**
 * Every real family (`content/families/<id>/data.ts`) passes the catalog validators that do
 * not need a complete catalog: the evolution graph, stat totals and level learnsets. Catalog
 * counts are not enforced until production is merged.
 */
import { describe, expect, it } from 'vitest';
import { CONTENT } from '../../../content/index';
import {
  validateEvolutionGraph,
  validateLearnsets,
  validateStatTotals,
} from '../../../src/engine/progression/validators';
import { buildFamily, PILOT_FAMILIES } from '../../../tools/family-data/build';
import { allIndexes, loadBriefs, loadPlan } from '../../../tools/family-data/main';

const messages = (issues: readonly { message: string }[]) => issues.map((i) => i.message);

describe('family data', () => {
  it('has the pilot families', () => {
    for (const id of PILOT_FAMILIES) expect(CONTENT.families.has(id as never), id).toBe(true);
  });

  it('passes the evolution graph, stat total and learnset validators', () => {
    expect(messages(validateEvolutionGraph(CONTENT))).toEqual([]);
    expect(messages(validateStatTotals(CONTENT))).toEqual([]);
    expect(messages(validateLearnsets(CONTENT))).toEqual([]);
  });

  it('gives every form moves it can learn and talent paths that exist', () => {
    for (const f of CONTENT.forms.values()) {
      expect(f.learnset.length, f.id).toBeGreaterThan(0);
      for (const a of f.talentPaths) expect(CONTENT.archetypes.has(a), `${f.id} ${a}`).toBe(true);
      expect(f.talentExtras.length, f.id).toBeGreaterThanOrEqual(1);
    }
  });

  it('is deterministic: building a pilot family twice gives the same data', () => {
    const briefs = loadBriefs();
    const indexes = allIndexes(loadPlan(), briefs);
    const build = () =>
      buildFamily({
        brief: briefs.get('shagling') as never,
        slot: null,
        indexes,
        moves: CONTENT.moves.values(),
        chart: CONTENT.typeChart,
      });
    expect(JSON.stringify(build())).toBe(JSON.stringify(build()));
  });

  it('matches the committed data for every pilot family', () => {
    const briefs = loadBriefs();
    const indexes = allIndexes(loadPlan(), briefs);
    for (const id of PILOT_FAMILIES) {
      const built = buildFamily({
        brief: briefs.get(id) as never,
        slot: null,
        indexes,
        moves: CONTENT.moves.values(),
        chart: CONTENT.typeChart,
      });
      const committed = CONTENT.families.get(id as never);
      expect(committed, id).toBeDefined();
      for (const f of built.data.forms) expect(CONTENT.forms.get(f.id), f.id).toEqual(f);
    }
  });
});
