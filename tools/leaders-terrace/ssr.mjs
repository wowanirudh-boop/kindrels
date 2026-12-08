// node tools/leaders-terrace/ssr.mjs </path/to/module.ts>[#fn] [args]: loads the module through Vite (the content registry
// uses import.meta.glob) and calls its `main` (or `fn`) with the remaining arguments.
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
  const [mod, fn = 'main'] = process.argv[2].split('#');
  const m = await server.ssrLoadModule(mod);
  await m[fn](process.argv.slice(3));
} finally {
  await server.close();
}
