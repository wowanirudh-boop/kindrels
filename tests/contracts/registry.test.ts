import { describe, expect, it } from 'vitest';
import { buildContentDb, checkArtModules, defineContent, defineTypeChart } from '../../content/_lib';
import { CONTENT, CONTENT_ISSUES } from '../../content/index';
import type { ContentIssue } from '../../src/contracts/content';
import { FIXTURE_PROVENANCE } from '../fixtures/content/provenance';

const fixtures = import.meta.glob(['../fixtures/content/**/*.ts', '!../fixtures/content/**/art.ts'], {
  eager: true,
});
const artFixtures = import.meta.glob('../fixtures/content/**/art.ts', { eager: true });

const codes = (issues: readonly ContentIssue[]) => issues.map((i) => i.code);
const withModule = (path: string, mod: Record<string, unknown>) => ({ ...fixtures, [path]: mod });

describe('content registry on fixtures', () => {
  const { db, issues } = buildContentDb(fixtures);

  it('builds the fixture database without issues', () => {
    expect(issues).toEqual([]);
    expect(db.forms.size).toBe(2);
    expect(db.families.get('reed-pup' as never)?.root).toBe('reed-pup');
    expect(db.moves.size).toBe(2);
    expect(db.regions.get('tidewater')?.hallIds).toEqual(['tw-hall-1']);
    expect(db.typeChart.water?.fire).toBe(2);
    expect(db.aliases.get('move')?.get('reed-bite')).toBe('reed-snap');
  });

  it('accepts the fixture art', () => {
    expect(checkArtModules(db, artFixtures)).toEqual([]);
  });

  it('fails on a duplicate id', () => {
    const dup = defineContent('move', FIXTURE_PROVENANCE, [
      { ...(db.moves.get('reed-snap' as never) as object), id: 'reed-snap' } as never,
    ]);
    const r = buildContentDb(withModule('../fixtures/content/zz-dup.ts', { DUP: dup }));
    expect(codes(r.issues)).toEqual(['duplicate-id']);
    expect(r.issues[0]?.message).toContain('reed-snap');
  });

  it('fails on a dangling reference', () => {
    const combo = defineContent('combo', FIXTURE_PROVENANCE, [
      {
        id: 'ghost-combo',
        name: 'Ghost Combo',
        components: ['reed-snap', 'no-such-move'],
        resolution: 'sequential',
      },
    ]);
    const r = buildContentDb(withModule('../fixtures/content/zz-dangling.ts', { COMBO: combo }));
    expect(codes(r.issues)).toEqual(['dangling-ref']);
    expect(r.issues[0]?.message).toContain('no-such-move');
  });

  it('fails on a type-chart pair that is 2× in both directions', () => {
    const chart = defineTypeChart(FIXTURE_PROVENANCE, { dark: { light: 2 }, light: { dark: 2 } });
    const mods = Object.fromEntries(Object.entries(fixtures).filter(([p]) => !p.endsWith('/types.ts')));
    const r = buildContentDb({ ...mods, '../fixtures/content/types.ts': { TYPE_CHART: chart } });
    expect(codes(r.issues)).toEqual(['type-chart']);
    expect(r.issues[0]?.message).toContain('each 2×');
  });

  it('fails on a second type chart', () => {
    const chart = defineTypeChart(FIXTURE_PROVENANCE, {});
    const r = buildContentDb(withModule('../fixtures/content/zz-chart.ts', { CHART: chart }));
    expect(codes(r.issues)).toEqual(['duplicate-id']);
  });

  it('fails on missing or incomplete provenance', () => {
    const noProv = defineContent('item', undefined as never, [
      { id: 'lost-item', name: 'Lost', kind: 'key', description: '', effects: [], consumable: false },
    ]);
    const partial = defineContent('item', { ...FIXTURE_PROVENANCE, date: '7 Dec' }, [
      { id: 'odd-item', name: 'Odd', kind: 'key', description: '', effects: [], consumable: false },
    ]);
    const r = buildContentDb(withModule('../fixtures/content/zz-prov.ts', { A: noProv, B: partial }));
    expect(codes(r.issues)).toEqual(['missing-provenance', 'missing-provenance']);
    const art = { ART: { provenance: { ...FIXTURE_PROVENANCE, reviewedBatch: '' }, arts: [] } };
    expect(codes(checkArtModules(db, { 'x/art.ts': art }))).toEqual(['missing-provenance']);
  });

  it('fails on an id that is not kebab case', () => {
    const bad = defineContent('move', FIXTURE_PROVENANCE, [
      { ...(db.moves.get('reed-snap' as never) as object), id: 'Reed_Snap' } as never,
    ]);
    expect(codes(buildContentDb(withModule('zz-bad.ts', { BAD: bad })).issues)).toEqual(['bad-id']);
  });

  it('fails on art for an unknown form', () => {
    const art = artFixtures['../fixtures/content/families/reed-pup/art.ts'] as { ART: { arts: object[] } };
    const stray = { ART: { ...art.ART, arts: [{ ...art.ART.arts[0], formId: 'nobody' }] } };
    expect(codes(checkArtModules(db, { 'y/art.ts': stray }))).toEqual(['dangling-ref']);
  });

  it('ignores modules that export no packs', () => {
    expect(buildContentDb(withModule('notes.ts', { NOTE: 'brief text' })).issues).toEqual([]);
  });
});

describe('the real content', () => {
  it('registers without issues', () => {
    expect(CONTENT_ISSUES).toEqual([]);
    expect(CONTENT.forms).toBeInstanceOf(Map);
  });
});
