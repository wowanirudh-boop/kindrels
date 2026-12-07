import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/kindrels/package.json')('playwright');
const D = '$B1_SCRATCH';
const art = JSON.parse(readFileSync(`${D}/art.json`, 'utf8'));
const CSS = `body{margin:6px;background:#FBFAF6;font:11px system-ui}h1{font-size:15px;margin:2px 0}svg{display:block}.row{display:flex;align-items:flex-end;gap:8px;border-bottom:1px solid #ccc;padding:3px 0}.lab{width:100px;font-size:12px;font-weight:bold}`;
rmSync(`${D}/D`, { recursive: true, force: true }); mkdirSync(`${D}/D`);
const byFam = new Map(); for (const x of art) { if (!byFam.has(x.fam)) byFam.set(x.fam, []); byFam.get(x.fam).push(x); }
const batches = [...new Set(art.map((x) => x.batch))].sort();
const browser = await chromium.launch(); const list = [];
for (const b of batches) {
  const fs = [...byFam.keys()].filter((f) => byFam.get(f)[0].batch === b).sort();
  for (let k = 0; k * 7 < fs.length; k++) {
    const rows = fs.slice(k * 7, k * 7 + 7).map((f) => `<div class="row"><div class="lab">${f}</div>${byFam.get(f).map((x) => x.s120).join('')}<div style="display:flex;align-items:flex-end;gap:6px;border-bottom:2px solid #8A8170">${byFam.get(f).map((x) => x.rig).join('')}</div></div>`).join('');
    const name = `${b}-${k + 1}`; list.push(name);
    writeFileSync(`${D}/D/${name}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><h1>Batch ${b} part ${k + 1}</h1>${rows}</body></html>`);
    const ctx = await browser.newContext({ viewport: { width: 1300, height: 600 }, deviceScaleFactor: 1 });
    const p = await ctx.newPage(); await p.goto(`file://${D}/D/${name}.html`); await p.screenshot({ path: `${D}/D/${name}.png`, fullPage: true }); await ctx.close();
  }
}
await browser.close(); console.log(list.join(' '));
