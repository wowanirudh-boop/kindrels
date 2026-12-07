// Writes a bake hash (48 px SVG, card SVG, rig sheet) per form, to prove which renders changed.
// Usage: node tools/art-review/bakehash.mjs <out.tsv>
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = process.cwd();
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const mod = await server.ssrLoadModule('/tools/art-review/bakehash.ts');
  const h = mod.bakeHashes();
  writeFileSync(
    resolve(process.argv[2]),
    Object.entries(h)
      .sort()
      .map(([k, v]) => `${k}\t${v}`)
      .join('\n') + '\n',
  );
  console.log(Object.keys(h).length, 'forms');
} finally {
  await server.close();
}
