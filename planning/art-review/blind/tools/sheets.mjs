import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire('/home/user/kindrels/package.json');
const { chromium } = req('playwright');
const D = '$B1_SCRATCH';
const art = JSON.parse(readFileSync(`${D}/art.json`, 'utf8'));
let seed = 20261207; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const CSS = `body{margin:6px;background:#FBFAF6;font:11px system-ui}h1{font-size:15px;margin:2px 0}.g{display:flex;flex-wrap:wrap;gap:3px}.c{display:flex;flex-direction:column;align-items:center;background:#fff;border:1px solid #e4e0d6;border-radius:5px;padding:1px}.c b{font-size:12px}svg{display:block}.row{display:flex;align-items:flex-end;gap:8px;border-bottom:1px solid #ccc;padding:3px 0}.lab{width:110px;font-size:12px;font-weight:bold}`;
const page = (t, body) => `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><h1>${t}</h1>${body}</body></html>`;
const jobs = [];
// A: type/animal quiz
mkdirSync(`${D}/A`, { recursive: true });
const A = shuffle(art).map((x, i) => ({ ...x, code: `Q${String(i + 1).padStart(3, '0')}` }));
writeFileSync(`${D}/A/codes.json`, JSON.stringify(A.map(({ code, fam, form }) => ({ code, fam, form }))));
for (let s = 0; s * 48 < A.length; s++) {
  const cells = A.slice(s * 48, s * 48 + 48).map((x) => `<div class="c">${x.s120}<b>${x.code}</b></div>`).join('');
  jobs.push([`A/A${String(s + 1).padStart(2, '0')}`, page(`Sheet A${s + 1}`, `<div class="g">${cells}</div>`), 1040]);
}
// B: evolution-line grouping quiz: 10 families per sheet, forms shuffled
mkdirSync(`${D}/B`, { recursive: true });
const famIds = shuffle([...new Set(art.map((x) => x.fam))]);
const bcodes = [];
let lc = 0;
for (let s = 0; s * 10 < famIds.length; s++) {
  const fs = new Set(famIds.slice(s * 10, s * 10 + 10));
  const forms = shuffle(art.filter((x) => fs.has(x.fam)));
  const cells = forms.map((x) => { const code = `L${String(++lc).padStart(3, '0')}`; bcodes.push({ code, sheet: s + 1, fam: x.fam, form: x.form, stage: x.stage }); return `<div class="c">${x.s120}<b>${code}</b></div>`; }).join('');
  jobs.push([`B/B${String(s + 1).padStart(2, '0')}`, page(`Sheet B${s + 1}: ${fs.size} lines`, `<div class="g">${cells}</div>`), 1040]);
}
writeFileSync(`${D}/B/codes.json`, JSON.stringify(bcodes));
// C: distinctness icons, families labelled by id, every form at 48, one row per family, 4 families per row
mkdirSync(`${D}/C`, { recursive: true });
const byFam = new Map(); for (const x of art) { if (!byFam.has(x.fam)) byFam.set(x.fam, []); byFam.get(x.fam).push(x); }
const fams = [...byFam.keys()].sort();
for (let s = 0; s * 100 < fams.length; s++) {
  const cells = fams.slice(s * 100, s * 100 + 100).map((f) => `<div class="c" style="flex-direction:row;gap:1px;align-items:flex-end">${byFam.get(f).map((x) => x.s48).join('')}<span style="writing-mode:vertical-rl;font-size:9px">${f}</span></div>`).join('');
  jobs.push([`C/C${s + 1}-icons48`, page(`Icons 48px ${s + 1}`, `<div class="g">${cells}</div>`), 1100]);
  const sil = fams.slice(s * 100, s * 100 + 100).map((f) => `<div class="c" style="flex-direction:row;gap:1px;align-items:flex-end">${byFam.get(f).map((x) => x.sil48).join('')}<span style="writing-mode:vertical-rl;font-size:9px">${f}</span></div>`).join('');
  jobs.push([`C/C${s + 1}-sil48`, page(`Silhouettes 48px ${s + 1}`, `<div class="g">${sil}</div>`), 1100]);
}
// D: per-batch labelled sheets: family id, 64 icon per form, same-scale rig lineup
mkdirSync(`${D}/D`, { recursive: true });
const batches = [...new Set(art.map((x) => x.batch))].sort();
for (const b of batches) {
  const fs = [...byFam.keys()].filter((f) => byFam.get(f)[0].batch === b).sort();
  const rows = fs.map((f) => `<div class="row"><div class="lab">${f}</div>${byFam.get(f).map((x) => x.s64).join('')}<div style="display:flex;align-items:flex-end;gap:6px;border-bottom:2px solid #8A8170">${byFam.get(f).map((x) => x.rig).join('')}</div></div>`).join('');
  jobs.push([`D/${b}`, page(`Batch ${b} (${fs.length} families)`, rows), 1200]);
}
writeFileSync(`${D}/fams.json`, JSON.stringify(Object.fromEntries([...byFam].map(([f, xs]) => [f, { batch: xs[0].batch, forms: xs.map((x) => x.form) }]))));
const browser = await chromium.launch();
for (const [name, html, w] of jobs) {
  writeFileSync(`${D}/${name}.html`, html);
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); await p.goto(`file://${D}/${name}.html`); await p.screenshot({ path: `${D}/${name}.png`, fullPage: true }); await ctx.close();
}
await browser.close(); console.log(jobs.length, 'sheets');
