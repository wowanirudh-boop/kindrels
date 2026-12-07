// The learnset generator; see main.ts for usage. Loads main.ts through Vite, because the
// content registry uses import.meta.glob.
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
  const { runLearnsetGen } = await server.ssrLoadModule('/tools/learnset-gen/main.ts');
  const { out, ok } = runLearnsetGen(process.argv.slice(2));
  process.stdout.write(`${out}\n`);
  if (!ok) process.exitCode = 1;
} finally {
  await server.close();
}
