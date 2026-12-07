/** HTML pages for reviewing creature art. Pure string builders; tools/art-review/run.mjs renders them. */
import type { FormArt } from '../../src/contracts/art';
import {
  bboxFill,
  displayHeightPx,
  formArtToSvg,
  formMetrics,
  lintFamily,
  lintFormArt,
  OUTLINE_PX,
  SIZE_TABLE,
  silhouetteIoU,
} from '../../src/engine/art-render';
import { chains, families, plans } from './collect';

export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

let uid = 0;
const pre = (a: FormArt, tag: string) => `${a.formId}-${tag}-${uid++}`;

export const icon = (a: FormArt, px: number, o: { sil?: boolean; mirror?: boolean } = {}) =>
  formArtToSvg(a, px > 100 ? 'card' : 'icon', px > 100 ? OUTLINE_PX.card : OUTLINE_PX.icon, {
    boxPx: px,
    silhouette: o.sil,
    mirror: o.mirror,
    idPrefix: pre(a, `i${px}`),
  });

export const rig = (a: FormArt, o: { mirror?: boolean; sil?: boolean; shade?: boolean } = {}) =>
  formArtToSvg(a, 'rig', OUTLINE_PX.rig, {
    mirror: o.mirror,
    silhouette: o.sil,
    shade: o.shade,
    idPrefix: pre(a, 'r'),
  });

const BASE_CSS = `
body{font:13px/1.35 system-ui,sans-serif;background:#F4F1EA;color:#222;margin:12px}
.row{display:flex;gap:14px;align-items:flex-end;border-bottom:1px solid #ccc;padding:8px 0}
.meta{width:230px;font-size:12px}
.meta b{font-size:14px}
.cell{display:flex;flex-direction:column;align-items:center;font-size:10px;color:#666}
.err{color:#B00020}.warn{color:#8A5A00}
.ground{display:flex;align-items:flex-end;gap:18px;border-bottom:2px solid #8A8170;padding:6px 10px;background:#FBFAF6}
svg{display:block}
`;

function lintHtml(a: FormArt): string {
  const issues = lintFormArt(a);
  if (!issues.length) return '<div>lint: ok</div>';
  return issues
    .map((i) => `<div class="${i.level === 'error' ? 'err' : 'warn'}">${i.rule}: ${esc(i.msg)}</div>`)
    .join('');
}

function formRow(a: FormArt, label: string): string {
  const m = formMetrics(a);
  const sh = m.shares;
  return `<div class="row"><div class="meta"><b>${esc(label)}</b><br>${a.formId} · ${a.plan} · ${a.size.cls} ×${a.size.scale}<br>
  ${m.width.toFixed(0)}×${m.height.toFixed(0)}u · fill48 ${(bboxFill(a) * 100).toFixed(0)}% · prims ${m.primitives}<br>
  base ${(sh.base * 100).toFixed(0)} / 2nd ${(sh.second * 100).toFixed(0)} / acc ${(sh.accent * 100).toFixed(0)} / ext ${(sh.extra * 100).toFixed(0)}%
  ${lintHtml(a)}</div>
  <div class="cell">${icon(a, 48, { sil: true })}sil 48</div>
  <div class="cell">${icon(a, 48)}48</div>
  <div class="cell">${icon(a, 64)}64</div>
  <div class="cell">${icon(a, 160)}card 160</div>
  <div class="cell">${rig(a)}battle</div>
  <div class="cell">${rig(a, { mirror: true })}foe side</div></div>`;
}

function lineup(arts: FormArt[], guides = true): string {
  const maxH = Math.max(...arts.map((a) => displayHeightPx(a.size.cls, a.size.scale)), 125) + 20;
  const lines = guides
    ? Object.entries(SIZE_TABLE)
        .filter(([, s]) => s.displayPx <= maxH)
        .map(
          ([k, s]) =>
            `<div style="position:absolute;left:0;right:0;bottom:${s.displayPx}px;border-top:1px dashed #bbb;font-size:9px;color:#999">${k} ${s.displayPx}px</div>`,
        )
        .join('')
    : '';
  return `<div style="position:relative;height:${maxH}px" class="ground">${lines}${arts
    .map((a) => `<div style="position:relative">${rig(a)}</div>`)
    .join('')}</div>`;
}

export function doc(title: string, body: string, css = ''): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${BASE_CSS}${css}</style></head><body>${body}</body></html>`;
}

/** Working preview of one family (or 'yardsticks'): every view, lint and metrics. */
export function preview(which: string): string {
  if (which === 'yardsticks') {
    const ys = plans().map((p) => p.yardstick);
    return doc('yardsticks', `<h2>Yardsticks</h2>${lineup(ys)}${ys.map((y) => formRow(y, y.plan)).join('')}`);
  }
  const fam = families().find((f) => f.id === which);
  if (!fam) throw new Error(`no family ${which}`);
  const names = new Map(
    fam.brief.stages.map((s) => [s.formId as string, `${s.name} (${s.types.join('/')})`]),
  );
  const fl = lintFamily(fam.arts, chains(fam.brief));
  const ious: string[] = [];
  for (let i = 0; i < fam.arts.length; i++)
    for (let j = i + 1; j < fam.arts.length; j++) {
      const a = fam.arts[i] as FormArt;
      const b = fam.arts[j] as FormArt;
      ious.push(`${a.formId}~${b.formId} ${(silhouetteIoU(a, b) * 100).toFixed(0)}%`);
    }
  const yard = plans().find((p) => p.id === fam.brief.plan)?.yardstick;
  return doc(
    which,
    `<h2>${esc(which)}</h2><div>${esc(fam.brief.hook)}</div><div>IoU: ${ious.join(' · ')}</div>${fl
      .map((i) => `<div class="err">${esc(i.msg)}</div>`)
      .join('')}${lineup(yard ? [yard, ...fam.arts] : fam.arts)}${fam.arts
      .map((a) => formRow(a, names.get(a.formId) ?? a.formId))
      .join('')}`,
  );
}

/** Plain-text lint and metrics for yardsticks and families ('all' or one family id). */
export function lintReport(which: string): string {
  const rows: string[] = [];
  const line = (a: FormArt) => {
    const m = formMetrics(a);
    const issues = lintFormArt(a).map((i) => `\n    ${i.level} ${i.rule}: ${i.msg}`);
    return `${a.formId.padEnd(18)} ${a.size.cls.padEnd(3)} ${m.width.toFixed(0)}x${m.height.toFixed(0)} fill ${(m.bboxFill48 * 100).toFixed(0)}% prims ${m.primitives} shares ${(m.shares.base * 100).toFixed(0)}/${(m.shares.second * 100).toFixed(0)}/${(m.shares.accent * 100).toFixed(0)}/${(m.shares.extra * 100).toFixed(0)}${issues.join('')}`;
  };
  if (which === 'all' || which === 'yardsticks') for (const p of plans()) rows.push(line(p.yardstick));
  for (const f of families()) {
    if (which !== 'all' && which !== f.id) continue;
    rows.push(`# ${f.id}`);
    for (const a of f.arts) rows.push(line(a));
    for (const i of lintFamily(f.arts, chains(f.brief))) rows.push(`  family ${i.level} ${i.rule}: ${i.msg}`);
  }
  return rows.join('\n');
}
