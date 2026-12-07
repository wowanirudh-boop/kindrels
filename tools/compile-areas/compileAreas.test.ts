import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { areaFromJson } from '../../src/engine/world/format';
import { checkReachability, validateRegion } from '../../src/engine/world/validate';
import { FIXTURE_REGION, PARTIAL_SLICE_SKIP } from '../../src/game/world/fixtures/region';
import { compileAreaFiles, findAreaFiles, writeCompiled } from './compileAreas';

const fixtures = () => findAreaFiles(['src/game/world/fixtures']);

describe('compile-areas on the engine fixtures', () => {
  it('compiles every fixture with no format or link problems', async () => {
    const files = fixtures();
    expect(files.length).toBeGreaterThanOrEqual(5);
    const report = await compileAreaFiles(files);
    expect(report.problems).toEqual([]);
    expect([...report.areas.keys()].sort()).toEqual([
      'fx-big',
      'fx-gatehouse',
      'fx-hub-yard',
      'fx-lane',
      'fx-meadow',
    ]);
    const big = report.areas.get('fx-big' as never)?.area;
    expect([big?.width, big?.height]).toEqual([120, 120]);
  });

  it('writes runtime JSON that loads back identical, and a manifest', async () => {
    const report = await compileAreaFiles(fixtures());
    const dir = mkdtempSync(join(tmpdir(), 'areas-'));
    try {
      writeCompiled(report, dir);
      const meadow = report.areas.get('fx-meadow' as never)?.area;
      const json = JSON.parse(readFileSync(join(dir, 'fx-meadow.json'), 'utf8'));
      expect(areaFromJson(json)).toEqual(meadow);
      const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
      expect(manifest.areas['fx-meadow'].tiles).toContain('bridge');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('passes the region validators, apart from the full six-climate rule', async () => {
    const report = await compileAreaFiles(fixtures());
    const areas = new Map([...report.areas].map(([id, v]) => [id, v.area]));
    const issues = validateRegion({
      region: FIXTURE_REGION,
      areas,
      habitats: [],
      forms: new Map(),
      skip: PARTIAL_SLICE_SKIP,
    });
    expect(issues).toEqual([]);
    // The Reed Skiff in the meadow opens the stream, where the pearl lies.
    expect(checkReachability(FIXTURE_REGION, areas).acquired).toEqual(['water']);
  });
});
