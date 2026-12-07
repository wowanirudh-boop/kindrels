// The family data kit; see main.ts for usage. Loads main.ts through Vite (the content registry
// uses import.meta.glob), writes content/families/<id>/data.ts and formats them with Biome.
import { execFileSync } from 'node:child_process';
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
  const { runFamilyData } = await server.ssrLoadModule('/tools/family-data/main.ts');
  const { out, ok, written } = runFamilyData(process.argv.slice(2));
  if (written.length)
    execFileSync('npx', ['biome', 'check', '--write', ...written], {
      stdio: ['ignore', 'ignore', 'inherit'],
    });
  process.stdout.write(`${out}\n${written.length ? `wrote ${written.join(', ')}\n` : ''}`);
  if (!ok) process.exitCode = 1;
} finally {
  await server.close();
}
