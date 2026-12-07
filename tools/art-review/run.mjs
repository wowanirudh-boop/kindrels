// Renders a review page to HTML and PNG.
// Usage: node tools/art-review/run.mjs <page> <arg> <out-dir>
//   page: preview <family|yardsticks> | packet | pilot-b | catalog (whole-catalog sheets, one per batch)
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';

const require = createRequire(import.meta.url);
const [page = 'preview', arg = 'yardsticks', outDir = 'tmp-art'] = process.argv.slice(2);
const root = resolve(import.meta.dirname, '../..');

const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});
let outputs;
try {
  const mod = await server.ssrLoadModule('/tools/art-review/outputs.ts');
  outputs = mod.outputs(page, arg);
} finally {
  await server.close();
}

for (const o of outputs) if (o.text) console.log(o.html);
if (outputs.every((o) => o.text)) process.exit(0);
mkdirSync(outDir, { recursive: true });
const { chromium } = require('playwright');
const browser = await chromium.launch();
try {
  for (const o of outputs) {
    const html = join(outDir, `${o.name}.html`);
    writeFileSync(html, o.html);
    if (!o.png) continue;
    const ctx = await browser.newContext({
      viewport: { width: o.width ?? 1200, height: 800 },
      deviceScaleFactor: o.dpr ?? 1,
    });
    const tab = await ctx.newPage();
    await tab.goto(`file://${resolve(html)}`);
    await tab.screenshot({ path: join(outDir, `${o.name}.png`), fullPage: true });
    await ctx.close();
    console.log(`wrote ${o.name}.png`);
  }
} finally {
  await browser.close();
}
