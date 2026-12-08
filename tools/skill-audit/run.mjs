// The skill audit (track SKILL-AUDIT): runs one section's slice and writes its JSON, or renders
// the tables from every JSON written.
//   node tools/skill-audit/run.mjs <section> [slice] [--scale=smoke|full]
//   node tools/skill-audit/run.mjs all [--scale=full]     every slice, one after another
//   node tools/skill-audit/run.mjs render                  planning/skill-audit/results.md
// Sections: skill, sweep, ablation, difficulty, endgame, xp, static. A slice of a full section
// takes a few minutes; `all` takes about an hour on one core (slices can run in parallel).
// Loads the modules through Vite, because the content registry uses import.meta.glob.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';

const DATA = 'planning/skill-audit/data';
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const flag = (name) => flags.find((f) => f.startsWith(`--${name}=`))?.slice(name.length + 3);
const [section, slice] = args;
if (!section) throw new Error('usage: run.mjs <section> [slice] | all | render');

const server = await createServer({
  configFile: false,
  root: process.cwd(),
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, ws: false },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  if (section === 'render') {
    const { renderResults } = await server.ssrLoadModule('/tools/skill-audit/render.ts');
    const data = {};
    for (const f of readdirSync(DATA)
      .filter((x) => x.endsWith('.json'))
      .sort())
      data[f.replace(/\.json$/, '')] = JSON.parse(readFileSync(`${DATA}/${f}`, 'utf8'));
    writeFileSync('planning/skill-audit/results.md', renderResults(data));
    console.error('[skill-audit] wrote planning/skill-audit/results.md');
  } else {
    const { SCALES, SECTIONS, SLICES, runSection } = await server.ssrLoadModule('/tools/skill-audit/main.ts');
    const scale = SCALES[flag('scale') ?? 'full'];
    if (!scale) throw new Error('unknown scale');
    const jobs =
      section === 'all'
        ? SECTIONS.flatMap((s) => SLICES[s].map((x) => [s, x]))
        : (slice ? [slice] : SLICES[section]).map((x) => [section, x]);
    if (section !== 'all' && !SECTIONS.includes(section)) throw new Error(`unknown section ${section}`);
    mkdirSync(DATA, { recursive: true });
    for (const [s, x] of jobs) {
      const t0 = performance.now();
      const out = runSection(s, x, scale);
      const name = x === 'all' ? s : `${s}-${x}`;
      writeFileSync(
        `${DATA}/${name}.json`,
        `${JSON.stringify({ scale: scale.name, section: s, slice: x, data: out })}\n`,
      );
      console.error(`[skill-audit] ${name}: ${Math.round((performance.now() - t0) / 1000)} s`);
    }
  }
} finally {
  await server.close();
}
