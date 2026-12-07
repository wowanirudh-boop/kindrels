import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module'; const req = createRequire('/home/user/kindrels/package.json'); const { createServer } = await import(req.resolve('vite'));
const server = await createServer({ root: '/home/user/kindrels', configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
try { const m = await server.ssrLoadModule(process.argv[2]); const r = m.run();
  writeFileSync('$B1_SCRATCH/art.json', JSON.stringify(r.art)); writeFileSync('$B1_SCRATCH/KEY-DO-NOT-READ.json', JSON.stringify(r.key)); writeFileSync('$B1_SCRATCH/chains.json', JSON.stringify(r.chains)); writeFileSync('$B1_SCRATCH/ious.json', JSON.stringify(r.ious));
  console.log(r.art.length, 'forms', r.ious.length, 'iou pairs');
} finally { await server.close(); }
