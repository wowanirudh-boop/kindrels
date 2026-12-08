// node ssr.mjs <module path relative to repo> : runs default export main()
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
