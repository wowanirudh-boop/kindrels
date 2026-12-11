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
  const { buildGuide } = await server.ssrLoadModule('/tools/field-guide/build.ts');
  await buildGuide();
} finally {
  await server.close();
}
