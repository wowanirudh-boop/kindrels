import { writeFileSync } from 'node:fs'; import { createRequire } from 'node:module';
const { createServer } = await import(createRequire('/home/user/kindrels/package.json').resolve('vite'));
const s = await createServer({ root: '/home/user/kindrels', configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
try { const r = (await s.ssrLoadModule(process.argv[2])).run(); writeFileSync('$B1_SCRATCH/results/iou-forms.json', JSON.stringify(r)); console.log(r.length); } finally { await s.close(); }
