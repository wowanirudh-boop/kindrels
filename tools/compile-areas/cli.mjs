// Compiles every `*.area.ts` (content/ and the engine fixtures by default) and checks their
// links; `--out <dir>` also writes the runtime JSON and a manifest.
//   node tools/compile-areas/cli.mjs [roots…] [--out <dir>]
// TypeScript is loaded through a Vite module runner, so the sources need no build step.
import { fileURLToPath } from 'node:url';
import { createServer, createServerModuleRunner } from 'vite';

const entry = fileURLToPath(new URL('./compileAreas.ts', import.meta.url));
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
});
const runner = createServerModuleRunner(server.environments.ssr, { hmr: false });
try {
  const mod = await runner.import(entry);
  process.exitCode = await mod.main(process.argv.slice(2));
} finally {
  await runner.close();
  await server.close();
}
