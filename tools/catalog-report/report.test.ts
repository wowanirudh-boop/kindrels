import { describe, expect, it } from 'vitest';
import { formId } from '../../src/contracts/ids';
import { CATALOG16_RULES, catalog16 } from '../../src/engine/progression/validators/catalog16.fixture';
import { contentCatalogReport } from './main';
import { buildCatalogReport } from './report';

describe('catalog report', () => {
  it('summarises the 16-form fixture with no issues', () => {
    const c = catalog16();
    const md = buildCatalogReport({ db: c, rules: CATALOG16_RULES, sources: c.sources, title: 'Fixture' });
    expect(md.startsWith('# Fixture\n')).toBe(true);
    expect(md).toContain('| Distinct forms | 16 | 16 | ok |');
    expect(md).toContain('| Shared entries | 16 | 16 | ok |');
    expect(md).toContain('| tidewater | 6 / 6 | 2 / 2 | 4 / 4 | 6 / 6 | ok |');
    expect(md).toContain('| 8 | 380–460 | 3 | 16 / 16 | ok |');
    expect(md).toContain('| 3-stage, stage 3 | 1 | 520–520 |');
    expect(md).toContain('| legendary | 1 | 600–600 |');
    expect(md).toMatch(/## Issues\n\nNone\./);
  });

  it('lists issues and marks the regions that are off', () => {
    const c = catalog16();
    const terrace = c.catalogs.get('terrace');
    if (!terrace) throw new Error('no terrace catalog');
    terrace.shared = terrace.shared.filter((id) => id !== formId('fx-j1'));
    const md = buildCatalogReport({ db: c, rules: CATALOG16_RULES, maxIssues: 1 });
    expect(md).toContain('| terrace | 5 / 6 | 2 / 2 | 3 / 4 | not checked | **off** |');
    expect(md).toContain('| `region-size` | 1 |');
    expect(md).toMatch(/- … and \d+ more/);
  });

  it('runs on the registered content', () => {
    expect(contentCatalogReport()).toMatch(/^# Catalog report: registered content\n/);
  });
});
