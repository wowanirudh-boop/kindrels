// Browser checks for the creature-art runtime (T11 acceptance), in Chromium:
//   node src/game/art/kindrel/kindrel.e2e.mjs [--shots]
// Builds the probe page (src/game/art/kindrel/check) on its own and checks:
// - ensureFormArt for every pilot form at `rig` (lazy module loads included) takes < 250 ms;
// - every clip's promise resolves within 900 ms;
// - an `xl` foe in singles on a 720 px screen is 182 ± 5 px tall (art height, outline excluded;
//   the painted height with the 3.5 px outline on both sides is reported too);
// - no page errors.
// With --shots, writes a line-up and a clip strip to ./shots. Needs Playwright with Chromium.
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, relative } from 'node:path';
import { buildProbe } from '../../../../tools/budget/probe.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

export const BAKE_BUDGET_MS = 250;
export const CLIP_BUDGET_MS = 900;
export const XL_TARGET_PX = 182;
export const XL_TOLERANCE_PX = 5;
/** Rig outline at xl: 1.9% of 182 px, capped at 3.5 px (style v3). */
const OUTLINE_PX = 3.5;
const XL_FORMS = ['spirewhal', 'vaultmanta'];
const SHOTS = join(import.meta.dirname, 'shots');

const out = mkdtempSync(join(tmpdir(), 'kindrels-art-check-'));
const html = await buildProbe(out);
const page0 = `/${relative(out, html).replaceAll('\\', '/')}`;
const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const server = createServer((req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(
    /^(\.\.[/\\])+/,
    '',
  );
  try {
    const file = join(out, path);
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    res.end(readFileSync(file));
  } catch {
    res.statusCode = 404;
    res.end();
  }
}).listen(0);
const url = `http://localhost:${server.address().port}${page0}`;

const failures = [];
const fail = (m) => failures.push(m);
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => fail(`page error: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && fail(`console error: ${m.text()}`));
  await page.goto(url);
  await page.waitForFunction(() => window.__kindrelCheck !== undefined);
  await page.evaluate(() => window.__kindrelCheck.ready());
  const forms = await page.evaluate(() => window.__kindrelCheck.forms());

  const rig = await page.evaluate((ids) => window.__kindrelCheck.bake(ids, 'rig'), forms);
  console.log(
    `ensureFormArt(${forms.length} forms, rig): ${rig.ms.toFixed(1)} ms, ${rig.pages} atlas page(s)`,
  );
  if (rig.ms >= BAKE_BUDGET_MS) fail(`rig bake took ${rig.ms.toFixed(1)} ms (budget ${BAKE_BUDGET_MS} ms)`);
  for (const lod of ['icon', 'card']) {
    const r = await page.evaluate(([ids, l]) => window.__kindrelCheck.bake(ids, l), [forms, lod]);
    console.log(`ensureFormArt(${forms.length} forms, ${lod}): ${r.ms.toFixed(1)} ms`);
  }

  for (const id of [XL_FORMS[0], forms[0]]) {
    const clips = await page.evaluate((f) => window.__kindrelCheck.clips(f), id);
    const worst = Object.entries(clips).sort((a, b) => b[1] - a[1])[0];
    console.log(
      `clips on ${id}: ${Object.entries(clips)
        .map(([c, ms]) => `${c} ${ms.toFixed(0)}`)
        .join(', ')} ms`,
    );
    for (const [c, ms] of Object.entries(clips))
      if (ms > CLIP_BUDGET_MS) fail(`clip ${c} on ${id} resolved after ${ms.toFixed(0)} ms`);
    if (!worst) fail('no clips played');
  }

  for (const id of XL_FORMS) {
    const r = await page.evaluate((f) => window.__kindrelCheck.foe(f), id);
    const art = r.painted - 2 * OUTLINE_PX;
    console.log(
      `xl foe ${id}: art ${art} px (expected ${r.expected.toFixed(1)}), painted ${r.painted} px with outline`,
    );
    if (Math.abs(art - XL_TARGET_PX) > XL_TOLERANCE_PX)
      fail(`xl foe ${id} is ${art} px tall, not ${XL_TARGET_PX} ± ${XL_TOLERANCE_PX}`);
  }
  if (process.argv.includes('--shots')) {
    mkdirSync(SHOTS, { recursive: true });
    await page.evaluate((ids) => window.__kindrelCheck.lineup(ids), forms);
    await page.screenshot({ path: join(SHOTS, 'lineup-singles-720.png') });
    const clips = ['enter', 'attackPhysical', 'attackSpecial', 'hit', 'faint'];
    const at = [0.2, 0.4, 0.6, 0.8];
    let first = true;
    for (const [i, clip] of clips.entries())
      for (const [j, u] of at.entries()) {
        await page.evaluate(
          ([f, c, uu, x, y, keep]) => window.__kindrelCheck.clipFrame(f, c, uu, x, y, keep),
          ['ledgehorn', clip, u, 170 + j * 300, 140 + i * 140, !first],
        );
        first = false;
      }
    await page.screenshot({ path: join(SHOTS, 'clip-strip.png') });
    console.log(`wrote ${relative(dirname(SHOTS), SHOTS)}/*.png`);
  }
  await ctx.close();
} finally {
  await browser.close();
  server.close();
  rmSync(out, { recursive: true, force: true });
}

if (failures.length) {
  console.error(`\nFailures:\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAll art runtime browser checks passed.');
