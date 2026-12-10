// Builds the art-runtime probe page (src/game/art/kindrel/check) on its own, so the budget check
// and the browser checks see exactly what a page that boots the art runtime ships.
import { writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { build } from 'vite';

export const ROOT = resolve(import.meta.dirname, '../..');
export const PROBE_HTML = 'src/game/art/kindrel/check/index.html';

/** Records which source modules went into which chunk (written to <outDir>/chunks.json). */
function chunkMap(outDir) {
  return {
    name: 'kindrels-chunk-map',
    generateBundle(_o, bundle) {
      const chunks = {};
      for (const [file, c] of Object.entries(bundle)) {
        if (c.type !== 'chunk') continue;
        chunks[file] = {
          isEntry: c.isEntry,
          imports: c.imports,
          dynamicImports: c.dynamicImports,
          modules: c.moduleIds.map((m) => relative(ROOT, m).replaceAll('\\', '/')),
          sizes: Object.fromEntries(
            Object.entries(c.modules).map(([m, info]) => [
              relative(ROOT, m).replaceAll('\\', '/'),
              info.renderedLength,
            ]),
          ),
        };
      }
      writeFileSync(resolve(outDir, 'chunks.json'), JSON.stringify(chunks));
    },
  };
}

export async function buildProbe(outDir) {
  await build({
    plugins: [chunkMap(outDir)],
    root: ROOT,
    publicDir: false,
    configFile: false,
    base: './',
    logLevel: 'error',
    build: {
      outDir,
      emptyOutDir: true,
      target: 'es2022',
      chunkSizeWarningLimit: 4000,
      rollupOptions: { input: resolve(ROOT, PROBE_HTML) },
    },
  });
  return resolve(outDir, PROBE_HTML);
}
