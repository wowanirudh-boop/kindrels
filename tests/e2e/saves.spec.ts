// Save storage in Chromium: IndexedDB behaviour gates; the round-trip timings are reported, never
// gated (CI machines vary). Bundles tests/fixtures/saves/bench/entry.ts with Vite and loads it on a
// stub origin so IndexedDB works. Moved here from tests/fixtures/saves/bench/chromium.mjs.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { build } from 'vite';

const BUDGET_MS = 100;
const COUNTS = [1500, 1000, 750, 500];
const FORMATS = ['compact', 'verbose'];

interface BenchResult {
  kindrels: number;
  format: string;
  bytes: number;
  chars: number;
  memoryMs: number[];
  indexedDbMs: number[];
  idbRotateMs: number[];
  idbGetMs: number[];
  decodeMs: number[];
  encodeMs: number[];
}

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
const line = (label: string, xs: number[]) =>
  `${label} ${median(xs).toFixed(1)} ms (runs: ${xs.map((x) => x.toFixed(0)).join(', ')})`;

let outDir = '';
let js = '';

test.beforeAll(async () => {
  outDir = mkdtempSync(join(tmpdir(), 'kindrels-save-bench-'));
  await build({
    logLevel: 'warn',
    configFile: false,
    build: {
      outDir,
      emptyOutDir: true,
      minify: true,
      lib: { entry: 'tests/fixtures/saves/bench/entry.ts', formats: ['es'], fileName: 'bench' },
    },
  });
  js = readFileSync(join(outDir, 'bench.js'), 'utf8');
});

test.afterAll(() => {
  if (outDir) rmSync(outDir, { recursive: true, force: true });
});

test('IndexedDB storage works and the save benchmark reports its timings', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'one browser profile is enough for storage');
  test.setTimeout(240_000);
  await page.route('http://bench.local/**', (route) => {
    if (route.request().url().endsWith('/bench.js'))
      return route.fulfill({ contentType: 'text/javascript', body: js });
    return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>bench</title>' });
  });
  await page.goto('http://bench.local/');

  // Correctness gates.
  const fails = await page.evaluate(async () =>
    (await import(/* @vite-ignore */ '/bench.js' as string)).checkIndexedDb(),
  );
  expect(fails, 'IndexedDB checks').toEqual([]);

  // Timings: reported only.
  const report: string[] = [];
  for (const format of FORMATS)
    for (const count of COUNTS) {
      const r: BenchResult = await page.evaluate(
        async ([n, f]) =>
          (await import(/* @vite-ignore */ '/bench.js' as string)).runBench(5, n as number, f as string),
        [count, format],
      );
      const met = median(r.memoryMs) <= BUDGET_MS ? 'met' : 'NOT met';
      report.push(
        `${r.kindrels} maximum-size Kindrels, ${r.format}: ${(r.bytes / 1e6).toFixed(2)} MB (${r.chars} chars)`,
        `  ${line('engine round trip', r.memoryMs)}; ${BUDGET_MS} ms budget ${met} (not gated)`,
        `  ${line('round trip through IndexedDB', r.indexedDbMs)}`,
        `  ${line('IndexedDB rotate alone', r.idbRotateMs)}; ${line('get alone', r.idbGetMs)}`,
      );
    }
  const text = report.join('\n');
  console.log(`\n${text}`);
  await info.attach('save-benchmark.txt', { body: text, contentType: 'text/plain' });
});
