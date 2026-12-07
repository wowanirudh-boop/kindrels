// Regenerates the form-art manifest (src/game/art/bake/manifest.generated.ts) from every family's
// art module. Run after adding or changing family art:  node tools/budget/manifest.mjs [--check]
// Loads the TypeScript through Vite, because the art modules are found with import.meta.glob.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const out = resolve(root, 'src/game/art/bake/manifest.generated.ts');
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
let source;
try {
  const mod = await server.ssrLoadModule('/tools/budget/manifest-source.ts');
  source = mod.manifestModuleSource();
} finally {
  await server.close();
}
if (process.argv.includes('--check')) {
  const current = readFileSync(out, 'utf8');
  if (current !== source) {
    console.error('manifest.generated.ts is out of date: run node tools/budget/manifest.mjs');
    process.exit(1);
  }
  console.log('form-art manifest is up to date');
} else {
  writeFileSync(out, source);
  console.log(`wrote ${out} (${source.length} bytes)`);
}
