// Bundle budgets (architecture-tooling §3.6, CD-2):
//   node tools/budget/check.mjs [--no-probe]
// 1. The app build in dist/ (run `npm run build` first): initial transfer ≤ 1.2 MB gzip, every lazy
//    chunk ≤ 150 KB gzip, no family art in the initial chunk.
// 2. A probe page that boots the art runtime (src/game/art/kindrel/check), built on its own: the
//    same budgets, and the family art must sit in lazy chunks only, so boot loads just the manifest.
// Exits 1 on any failure.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { analysePage, artPlacement, BUDGETS, kb } from './analyse.mjs';
import { buildProbe, ROOT } from './probe.mjs';

const failures = [];
const fail = (m) => failures.push(m);

function report(name, a, { needArt }) {
  console.log(`\n## ${name}`);
  console.log(`initial transfer: ${kb(a.initialGzip)} gzip (budget ${kb(BUDGETS.initialGzip)})`);
  for (const r of a.rows.filter((x) => x.initial))
    console.log(`  boot  ${r.file}  ${kb(r.raw)} raw, ${kb(r.gzip)} gzip`);
  if (a.largestLazy) console.log(`largest lazy chunk: ${a.largestLazy.file} ${kb(a.largestLazy.gzip)} gzip`);
  console.log(
    `family art: ${a.artFound} of ${a.artSignatures} forms found in the bundle, ${a.artInInitial.length} in the initial chunk`,
  );
  if (a.initialGzip > BUDGETS.initialGzip) fail(`${name}: initial transfer ${kb(a.initialGzip)} over budget`);
  for (const r of a.rows.filter((x) => !x.initial && x.file.endsWith('.js')))
    if (r.gzip > BUDGETS.lazyChunkGzip) fail(`${name}: lazy chunk ${r.file} is ${kb(r.gzip)} gzip`);
  for (const s of a.artInInitial) fail(`${name}: art of family ${s.family} is in the initial chunk`);
  if (needArt && a.artFound !== a.artSignatures)
    fail(`${name}: only ${a.artFound} of ${a.artSignatures} family art signatures found in lazy chunks`);
}

const dist = resolve(ROOT, 'dist');
if (existsSync(join(dist, 'index.html')))
  report('app (dist)', analysePage(dist, join(dist, 'index.html'), ROOT), { needArt: false });
else console.log('dist/ not built: skipping the app check (run npm run build first)');

const manifest = readFileSync(resolve(ROOT, 'src/game/art/bake/manifest.generated.ts'));
console.log(
  `\nform-art manifest module: ${kb(manifest.length)} raw, ${kb(gzipSync(manifest, { level: 9 }).length)} gzip`,
);

if (!process.argv.includes('--no-probe')) {
  const out = mkdtempSync(join(tmpdir(), 'kindrels-probe-'));
  try {
    const html = await buildProbe(out);
    report('art runtime probe', analysePage(out, html, ROOT), { needArt: false });
    const p = artPlacement(out);
    const families = readdirSync(resolve(ROOT, 'content/families')).filter((f) =>
      existsSync(resolve(ROOT, 'content/families', f, 'art.ts')),
    );
    console.log(
      `probe chunks: ${p.artLazy.length} family art modules in lazy chunks, ${p.artInBoot.length} in boot; manifest in boot: ${p.manifestInBoot}`,
    );
    console.log('probe boot chunk by source (rendered, before minification):');
    for (const [a, n] of Object.entries(p.areas)
      .sort((x, y) => y[1] - x[1])
      .slice(0, 12))
      console.log(`  ${a}  ${kb(n)}`);
    for (const m of p.artInBoot) fail(`probe: ${m} is in the boot chunk`);
    if (p.artLazy.length !== families.length)
      fail(`probe: ${p.artLazy.length} of ${families.length} family art modules in lazy chunks`);
    if (!p.manifestInBoot) fail('probe: the form-art manifest is not in the boot chunk');
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
}

if (failures.length) {
  console.error(`\nBudget failures:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAll budgets met.');
