// The catalog solver (creature-design §3.5, CD-6):
//   node tools/catalog-solver/run.mjs solve    writes content/catalog/plan.json
//   node tools/catalog-solver/run.mjs check    checks the committed plan and the brief names (exit 1 on a plan issue)
// Loads the TypeScript through Vite, because the briefs are found with import.meta.glob.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '../..');
const cmd = process.argv[2] ?? 'check';
const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
});
let code = 0;
try {
  const m = await server.ssrLoadModule('/tools/catalog-solver/main.ts');
  if (cmd === 'solve') {
    const file = resolve(root, m.PLAN_PATH);
    writeFileSync(file, m.solvedPlanJson(m.loadPlan(root)));
    execFileSync('npx', ['biome', 'format', '--write', file], { cwd: root, stdio: 'ignore' });
    console.log(`wrote ${m.PLAN_PATH}`);
  }
  const r = m.report(root);
  process.stdout.write(r.text);
  if (!r.ok) code = 1;
} finally {
  await server.close();
}
process.exit(code);
