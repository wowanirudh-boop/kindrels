import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { encodeManifest } from '../../src/game/art/bake/manifest';
import { analysePage, artPlacement, BUDGETS } from './analyse.mjs';
import { buildProbe, ROOT } from './probe.mjs';
import { stubManifest } from './stubs';

// The art runtime's boot must hold the manifest and no family art (CD-2, A4). The app build's
// budgets run with `node tools/budget/check.mjs` after `npm run build`.
describe('art budgets', () => {
  let out = '';
  let html = '';
  beforeAll(async () => {
    out = mkdtempSync(join(tmpdir(), 'kindrels-budget-'));
    html = await buildProbe(out);
  }, 120_000);
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  it('boot loads the manifest and no family art; every family art module is a lazy chunk', () => {
    const p = artPlacement(out);
    const families = readdirSync(resolve(ROOT, 'content/families'));
    expect(p.artInBoot).toEqual([]);
    expect(p.artLazy.length).toBe(families.length);
    expect(p.manifestInBoot).toBe(true);
  });

  it('meets the transfer budgets', () => {
    const a = analysePage(out, html, ROOT);
    expect(a.initialGzip).toBeLessThan(BUDGETS.initialGzip);
    expect(a.largestLazy?.gzip ?? 0).toBeLessThan(BUDGETS.lazyChunkGzip);
    expect(a.artInInitial).toEqual([]);
  });

  it('an 800-form manifest stays under 40 KB gzipped', () => {
    const text = encodeManifest(stubManifest());
    const gz = gzipSync(text, { level: 9 }).length;
    console.log(`800-form manifest: ${text.length} bytes raw, ${gz} bytes gzip`);
    expect(gz).toBeLessThan(BUDGETS.manifestGzip);
  });
});
