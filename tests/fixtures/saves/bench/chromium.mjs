// Save benchmark in Chromium: bundles entry.ts with Vite, loads it on a stub origin (so
// IndexedDB works), and prints the 1,500-Kindrel round-trip times.
// Run from the repository root: node tests/fixtures/saves/bench/chromium.mjs
// Needs Playwright with Chromium installed (not a project dependency).
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';

// Playwright is installed globally, not as a project dependency, so resolve it through NODE_PATH.
const { chromium } = createRequire(import.meta.url)('playwright');

const BUDGET_MS = 100;
// Collection sizes to time: the 1,500 target, then smaller collections for the budget curve.
const COUNTS = (process.argv[2] ?? '1500,1000,750,500').split(',').map(Number);
// Formats: 'compact' (the real storage slice) and 'verbose' (the version-1 stand-in, for comparison).
const FORMATS = (process.argv[3] ?? 'compact,verbose').split(',');
const outDir = mkdtempSync(join(tmpdir(), 'kindrels-save-bench-'));
try {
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
  const js = readFileSync(join(outDir, 'bench.js'), 'utf8');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route('http://bench.local/**', (route) => {
      const url = route.request().url();
      if (url.endsWith('/bench.js')) return route.fulfill({ contentType: 'text/javascript', body: js });
      return route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>bench</title>' });
    });
    await page.goto('http://bench.local/');
    const fails = await page.evaluate(async () => (await import('/bench.js')).checkIndexedDb());
    console.log(fails.length ? `IndexedDB checks FAILED:\n  ${fails.join('\n  ')}` : 'IndexedDB checks: ok');
    if (fails.length) process.exitCode = 1;
    const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
    const line = (label, xs) =>
      `${label} ${median(xs).toFixed(1)} ms (runs: ${xs.map((x) => x.toFixed(0)).join(', ')})`;
    for (const format of FORMATS)
      for (const count of COUNTS) {
        const r = await page.evaluate(
          async ([n, f]) => (await import('/bench.js')).runBench(5, n, f),
          [count, format],
        );
        const ok = median(r.memoryMs) <= BUDGET_MS ? 'met' : 'NOT met';
        console.log(
          `\n${r.kindrels} maximum-size Kindrels, ${r.format}: ${(r.bytes / 1e6).toFixed(2)} MB (${r.chars} chars)`,
        );
        console.log(`  ${line('engine round trip', r.memoryMs)}; ${BUDGET_MS} ms budget ${ok}`);
        console.log(`  ${line('round trip through IndexedDB', r.indexedDbMs)}`);
        console.log(`  ${line('IndexedDB rotate alone', r.idbRotateMs)}; ${line('get alone', r.idbGetMs)}`);
        if (r.decodeMs.length)
          console.log(`  ${line('decode all to Kindrels', r.decodeMs)}; ${line('encode all', r.encodeMs)}`);
      }
  } finally {
    await browser.close();
  }
} finally {
  rmSync(outDir, { recursive: true, force: true });
}
