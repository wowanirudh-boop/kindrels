// Prints the catalog report for the registered content, or writes it to the path given:
//   node tools/catalog-report/run.mjs [out.md]
// Loads main.ts through Vite, because the content registry uses import.meta.glob.
import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const server = await createServer({
  configFile: false,
  root: process.cwd(),
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { contentCatalogReport } = await server.ssrLoadModule('/tools/catalog-report/main.ts');
  const report = contentCatalogReport();
  const out = process.argv[2];
  if (out) writeFileSync(out, report);
  else process.stdout.write(report);
} finally {
  await server.close();
}
