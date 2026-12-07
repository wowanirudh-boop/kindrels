/**
 * The review sheets for pilot B (track T23a): twenty new families on the plans pilot A did not use,
 * plus the pilot A fixes. Writes PNG sheets only; the HTML pages are not committed (name-scan time).
 * Before/after cards of the fixed pilot A forms come from the frozen pilot-a-before.json snapshot.
 */

import before from '../../planning/art-review/pilot-b/pilot-a-before.json';
import type { FormArt } from '../../src/contracts/art';
import { displayHeightPx, SIZE_TABLE } from '../../src/engine/art-render';
import { type Family, families, PILOT_B, planById } from './collect';
import { doc, esc, icon, rig } from './pages';

const CSS = `
body{max-width:1100px;margin:0 auto;padding:10px}
h1{font-size:18px;margin:6px 0}
.grid{display:flex;flex-wrap:wrap;gap:6px}
.cell{display:flex;flex-direction:column;align-items:center;font-size:11px;color:#555;text-align:center}
.cell b{font-size:12px;color:#222}
.scroll{overflow-x:auto}
.pair{display:flex;gap:6px;align-items:flex-end}
.mvp{display:flex;align-items:flex-end;gap:12px;border-bottom:1px solid #ccc;padding:6px 0}
.lab{width:110px;font-size:11px;color:#555}
`;

interface Entry {
  fam: Family;
  art: FormArt;
  name: string;
  types: string[];
}

function entries(ids: readonly string[]): Entry[] {
  const out: Entry[] = [];
  for (const fam of families().filter((f) => ids.includes(f.id)))
    for (const art of fam.arts) {
      const s = fam.brief.stages.find((x) => x.formId === art.formId);
      out.push({ fam, art, name: s?.name ?? art.formId, types: s?.types ?? [] });
    }
  return out;
}

const label = (e: Entry) =>
  `<b>${esc(e.name)}</b><span>${e.art.size.cls} · ${esc(e.types.join('/'))}</span><span>${e.art.plan}</span>`;
const grid = (title: string, cells: string) =>
  doc(title, `<h1>${esc(title)}</h1><div class="grid">${cells}</div>`, CSS);

function lineup(arts: FormArt[]): string {
  const maxH = Math.max(...arts.map((a) => displayHeightPx(a.size.cls, a.size.scale))) + 16;
  const guides = Object.entries(SIZE_TABLE)
    .filter(([, s]) => s.displayPx <= maxH)
    .map(
      ([k, s]) =>
        `<div style="position:absolute;left:0;right:0;bottom:${s.displayPx}px;border-top:1px dashed #bbb;font-size:9px;color:#999">${k} ${s.displayPx}px</div>`,
    )
    .join('');
  return `<div class="scroll"><div class="ground" style="position:relative;height:${maxH}px;min-width:max-content">${guides}${arts
    .map((a) => `<div style="position:relative">${rig(a)}</div>`)
    .join('')}</div></div>`;
}

const FIXED = Object.keys(before as Record<string, unknown>);
const BEFORE = before as Record<string, { card: string }>;

/** MVP rows of the pilot-a-v3 comparison sheet (crop offsets in its 1000 × 3692 PNG). */
const MVP_ROWS: { name: string; y: number; h: number }[] = [
  { name: 'banditail', y: 34, h: 213 },
  { name: 'rimeplume', y: 477, h: 219 },
  { name: 'crucibeetle', y: 926, h: 219 },
  { name: 'prickit', y: 1381, h: 227 },
  { name: 'settmaul', y: 1839, h: 222 },
  { name: 'shadepup', y: 2289, h: 226 },
  { name: 'budkit', y: 2778, h: 223 },
  { name: 'slinkat', y: 3229, h: 223 },
];
/** Pilot B forms shown beside each MVP row (similar role or anatomy). */
const MVP_PEERS = [
  'shadivet',
  'rimeheron',
  'sereblade',
  'prickstat',
  'thumpjaw',
  'nocivet',
  'fernokap',
  'lofthop',
];

function mvpCompare(): string {
  const byId = new Map(entries(PILOT_B).map((e) => [e.art.formId as string, e]));
  const rows = MVP_ROWS.map((m, i) => {
    const e = byId.get(MVP_PEERS[i] as string);
    const crop = `<div style="width:1000px;height:${m.h}px;background:url('../pilot-a-v3/mvp-compare.png') 0 -${m.y}px no-repeat"></div>`;
    const ours = e
      ? `<div class="mvp"><div class="lab">pilot B<br><b>${esc(e.name)}</b></div>${[48, 64, 160]
          .map((px) => `<div class="cell">${icon(e.art, px)}${px} box</div>`)
          .join('')}<div class="cell">${icon(e.art, 180)}180 box</div></div>`
      : '';
    return `${crop}${ours}`;
  }).join('');
  return doc(
    'MVP beside pilot B',
    `<h1>MVP rows (cropped from the committed pilot-a-v3 sheet; 180 px tall at right) beside pilot B forms below them at 48, 64, 160 and 180 px boxes</h1>${rows}`,
    `${CSS}body{max-width:1020px}`,
  );
}

/** PNG sheets for planning/art-review/pilot-b. */
export function pilotBSheets(): { name: string; html: string; width?: number }[] {
  const es = entries(PILOT_B);
  const fixed = entries(families().map((f) => f.id)).filter((e) => FIXED.includes(e.art.formId));
  return [
    {
      name: 'contact-sheet',
      html: grid(
        'Pilot B — card size (name, class · types, body plan)',
        es.map((e) => `<div class="cell" style="width:170px">${icon(e.art, 160)}${label(e)}</div>`).join(''),
      ),
    },
    {
      name: 'contact-sheet-icons',
      html: grid(
        'Pilot B — icons at 48 and 64 px',
        es
          .map(
            (e) =>
              `<div class="cell" style="width:126px"><div class="pair">${icon(e.art, 48)}${icon(e.art, 64)}</div><b>${esc(e.name)}</b><span>${esc(e.types.join('/'))}</span></div>`,
          )
          .join(''),
      ),
    },
    {
      name: 'silhouettes',
      html: grid(
        'Pilot B — silhouettes at 64 px',
        es
          .map(
            (e) =>
              `<div class="cell" style="width:84px">${icon(e.art, 64, { sil: true })}${esc(e.name)}</div>`,
          )
          .join(''),
      ),
    },
    {
      name: 'lineup',
      html: doc(
        'line-up',
        `<h1>Pilot B — battle size against each plan's grey yardstick</h1>${[
          ...new Set(es.map((e) => e.art.plan)),
        ]
          .map((p) => {
            const y = planById(p)?.yardstick;
            const arts = es.filter((e) => e.art.plan === p).map((e) => e.art);
            return `<div style="font-size:11px;color:#555;margin-top:6px">${p}</div>${lineup(y ? [y, ...arts] : arts)}`;
          })
          .join('')}`,
        CSS,
      ),
    },
    {
      name: 'pilot-a-fixes',
      html: grid(
        'Pilot A fixes — before (v3 as merged) and after (pilot B)',
        fixed
          .map(
            (e) =>
              `<div class="cell" style="width:340px"><div class="pair">${BEFORE[e.art.formId]?.card ?? ''}${icon(e.art, 160)}</div><b>${esc(e.name)}</b><span>before · after</span></div>`,
          )
          .join(''),
      ),
    },
    { name: 'mvp-compare', html: mvpCompare(), width: 1040 },
  ];
}
