import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/user/kindrels/package.json')('playwright');
const D = '$B1_SCRATCH';
const art = JSON.parse(readFileSync(`${D}/art.json`, 'utf8'));
const [out, per, w, dir, size] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5], process.argv[6] ?? 's120'];
const ids = process.argv.slice(7);
const CSS = `body{margin:6px;background:#FBFAF6;font:12px system-ui}svg{display:block;flex:none}.g{display:flex;flex-wrap:wrap;gap:6px}.f{display:flex;align-items:flex-end;gap:2px;border:1px solid #ddd;border-radius:6px;padding:2px;background:#fff;flex-direction:column}.r{display:flex;align-items:flex-end;gap:2px}`;
const browser = await chromium.launch(); const names = [];
for (let k = 0; k * per < ids.length; k++) {
  const body = ids.slice(k * per, k * per + per).map((f) => `<div class="f"><b>${f}</b><div class="r">${art.filter((x) => x.fam === f).map((x) => x[size]).join('')}</div></div>`).join('');
  const name = `${out}-${k + 1}`; names.push(name);
  writeFileSync(`${D}/${dir}/${name}.html`, `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body><div class="g">${body}</div></body></html>`);
  const ctx = await browser.newContext({ viewport: { width: w, height: 400 } }); const p = await ctx.newPage();
  await p.goto(`file://${D}/${dir}/${name}.html`); await p.screenshot({ path: `${D}/${dir}/${name}.png`, fullPage: true }); await ctx.close();
}
await browser.close(); console.log(names.join(' '));
