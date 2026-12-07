/**
 * The review packet for pilot A in style v3: one HTML page (inline SVG, plus the two comparison PNGs
 * beside it) and PNG sheets. v2 cards come from the frozen v2-forms.json snapshot.
 */

import v2Forms from '../../planning/art-review/pilot-a-v3/v2-forms.json';
import type { FormArt } from '../../src/contracts/art';
import {
  deltaE,
  displayHeightPx,
  familyColour,
  hueSector,
  isBrownTan,
  lintFamily,
  lintPaletteSpread,
  lintPlanShare,
  iou as overlap,
  PLAN_FAMILY_CAP,
  SIZE_TABLE,
  silhouetteIoU,
  silhouetteMask,
} from '../../src/engine/art-render';
import type { Family } from './collect';
import { chains, families, PILOT_A, planById, plans } from './collect';
import { doc, esc, icon, rig } from './pages';

const CSS = `
body{max-width:1100px;margin:0 auto;padding:10px}
h1{font-size:22px;margin:8px 0}h2{font-size:18px;margin:22px 0 6px;border-bottom:2px solid #8A8170}
h3{font-size:16px;margin:16px 0 4px}
nav a{display:inline-block;margin:2px 8px 2px 0}
.fam{background:#FBFAF6;border:1px solid #ddd;border-radius:8px;padding:8px 10px;margin:12px 0}
.stages{display:flex;flex-wrap:wrap;gap:10px}
.stage{border:1px solid #e4e0d6;border-radius:6px;padding:6px;background:#fff;max-width:100%}
.views{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
.cell{display:flex;flex-direction:column;align-items:center;font-size:10px;color:#666}
.grid{display:flex;flex-wrap:wrap;gap:6px}
.grid .cell{width:170px}
.small .cell{width:84px}
.scroll{overflow-x:auto}
.tag{display:inline-block;border-radius:9px;padding:0 7px;font-size:11px;background:#ECE6DA;margin-right:3px}
.note{color:#555;font-size:12px}
svg{max-width:100%;height:auto}
table{border-collapse:collapse;font-size:12px}td,th{border:1px solid #ddd;padding:2px 6px;text-align:left}
`;

interface Entry {
  fam: Family;
  art: FormArt;
  name: string;
  types: string[];
  change: string;
  stage: number;
}

function entries(): Entry[] {
  const out: Entry[] = [];
  for (const fam of pilot())
    for (const art of fam.arts) {
      const s = fam.brief.stages.find((x) => x.formId === art.formId);
      out.push({
        fam,
        art,
        name: s?.name ?? art.formId,
        types: s?.types ?? [],
        change: s?.change ?? '',
        stage: s?.stage ?? 0,
      });
    }
  return out;
}

const pilot = () => families().filter((f) => (PILOT_A as readonly string[]).includes(f.id));
const types = (t: string[]) => t.map((x) => `<span class="tag">${esc(x)}</span>`).join('');
const label = (e: Entry) => `<b>${esc(e.name)}</b>`;
const sub = (e: Entry) => `<span>${e.art.size.cls} · ${e.types.join('/')}</span>`;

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

function familySection(fam: Family, es: Entry[]): string {
  const b = fam.brief;
  const ious: string[] = [];
  for (let i = 0; i < fam.arts.length; i++)
    for (let j = i + 1; j < fam.arts.length; j++) {
      const p = fam.arts[i] as FormArt;
      const q = fam.arts[j] as FormArt;
      ious.push(`${p.formId}–${q.formId} ${(silhouetteIoU(p, q) * 100).toFixed(0)}%`);
    }
  const issues = lintFamily(fam.arts, chains(b)).filter((i) => i.level === 'error');
  const stages = es
    .map(
      (
        e,
      ) => `<div class="stage"><div>${label(e)} · ${e.art.size.cls} ${types(e.types)}<br><span class="note">stage ${e.stage}${
        e.art.size.cls ? ` · ${e.art.plan}` : ''
      } · ${esc(e.change)}</span><br><span class="note">hook: ${esc(e.art.hook)}</span></div>
  <div class="views"><div class="cell">${icon(e.art, 48)}48</div><div class="cell">${icon(e.art, 64)}64</div>
  <div class="cell">${icon(e.art, 160)}card</div><div class="cell">${rig(e.art)}battle</div>
  <div class="cell" style="opacity:.92">${v2Card(e.art.formId)}v2 card</div></div></div>`,
    )
    .join('');
  return `<div class="fam" id="${fam.id}"><h3>${esc(
    chains(b)
      .map((c) => c.map((id) => es.find((e) => e.art.formId === id)?.name ?? id).join(' → '))
      .join('  |  '),
  )}</h3>
  <div class="note">${esc(b.concept)}</div>
  <div class="note"><b>Hook:</b> ${esc(b.hook)} · <b>Plan:</b> ${b.plan} · <b>Home:</b> ${esc(b.catalog.home)}${
    b.catalog.tier ? ` (shared tier ${b.catalog.tier})` : ''
  }</div>
  <div class="note"><b>Stage silhouette overlap:</b> ${ious.join(' · ')}${issues.length ? ` · ${issues.length} family lint errors` : ''}</div>
  <div class="stages">${stages}</div>
  <div class="note"><b>Look-alike watch:</b> ${b.lookAlikeWatch.map(esc).join(' ')}</div></div>`;
}

const V2 = v2Forms as Record<string, { card: string }>;
/** The v2 card of a form (frozen snapshot), for the v2-beside-v3 view. */
const v2Card = (id: string) => V2[id]?.card ?? '<i>no v2</i>';

function yardstickSheet(): string {
  return `<div class="grid">${plans()
    .map(
      (p) =>
        `<div class="cell" style="width:200px">${icon(p.yardstick, 160)}<b>${esc(p.id)}</b><span>${p.yardstick.size.cls} · ${esc(p.summary)}</span></div>`,
    )
    .join('')}</div>`;
}

function batchTable(): string {
  const fams = pilot();
  const cols = fams.map((f) => familyColour(f.arts)).filter((c) => c !== null);
  const spread = lintPaletteSpread(cols);
  const share = lintPlanShare(fams.map((f) => ({ family: f.id, plan: f.brief.plan })));
  const rows = cols
    .map(
      (c) =>
        `<tr><td>${esc(c.family)}</td><td><span style="display:inline-block;width:14px;height:14px;background:${c.colour};vertical-align:middle;border:1px solid #888"></span> ${c.colour}</td><td>${
          hueSector(c.colour) < 0
            ? 'neutral'
            : `${hueSector(c.colour) * 30}–${hueSector(c.colour) * 30 + 30}°`
        }</td><td>${isBrownTan(c.colour) ? 'brown/tan' : ''}</td></tr>`,
    )
    .join('');
  return `<p class="note">Identity colour = stage-1 base slot. Palette-spread check: ${
    spread.length ? spread.map((i) => esc(i.msg)).join('; ') : 'passes'
  }. Plan-share check (cap ${PLAN_FAMILY_CAP} families per plan): ${share.length ? share.map((i) => esc(i.msg)).join('; ') : 'passes'}.</p>
  <table><tr><th>family</th><th>identity colour</th><th>hue sector</th><th></th></tr>${rows}</table>`;
}

export interface Neighbour {
  form: string;
  other: string;
  iou: number;
  dE: number;
  flag: boolean;
}

/** Gate 4 roster check: each form's 3 nearest forms from other families by silhouette IoU (either facing). */
export function lookAlikes(): Neighbour[] {
  const es = entries();
  const out: Neighbour[] = [];
  for (const a of es) {
    const near = es
      .filter((b) => b.fam.id !== a.fam.id)
      .map((b) => {
        const m = silhouetteMask(a.art, 64);
        const iou = Math.max(
          overlap(m, silhouetteMask(b.art, 64)),
          overlap(m, silhouetteMask(b.art, 64, true)),
        );
        const dE = deltaE(a.art.palette.base, b.art.palette.base);
        return { form: a.name, other: b.name, iou, dE, flag: iou >= 0.8 };
      })
      .sort((x, y) => y.iou - x.iou)
      .slice(0, 3);
    out.push(...near);
  }
  return out;
}

function lookAlikeTable(): string {
  const rows = lookAlikes();
  const by = new Map<string, Neighbour[]>();
  for (const r of rows) by.set(r.form, [...(by.get(r.form) ?? []), r]);
  return `<p class="note">Nearest forms from other families by silhouette overlap after scale normalisation (either facing), with the base-colour difference (ΔE). Gate 1 flags overlap ≥ 80%; gate 4 flags overlap ≥ 80% with ΔE &lt; 15. Flags: ${
    rows.filter((r) => r.flag).length
  }.</p><div class="scroll"><table><tr><th>form</th><th>nearest (overlap, ΔE)</th></tr>${[...by]
    .map(
      ([f, ns]) =>
        `<tr><td>${esc(f)}</td><td>${ns.map((n) => `${esc(n.other)} ${(n.iou * 100).toFixed(0)}% / ${n.dE.toFixed(0)}${n.flag ? ' ⚑' : ''}`).join(' · ')}</td></tr>`,
    )
    .join('')}</table></div>`;
}

/** Deterministic shuffle for the blind quiz (so the answer key is stable). */
function quizOrder(n: number): number[] {
  const idx = [...Array(n).keys()];
  let s = 7;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2147483648;
    const j = s % (i + 1);
    [idx[i], idx[j]] = [idx[j] as number, idx[i] as number];
  }
  return idx;
}

/** The self-contained owner review page. */
export function packet(): string {
  const es = entries();
  const fams = pilot();
  const nav = fams
    .map((f) => `<a href="#${f.id}">${esc(es.find((e) => e.fam.id === f.id)?.name ?? f.id)}</a>`)
    .join('');
  const famHtml = fams
    .map((f) =>
      familySection(
        f,
        es.filter((e) => e.fam.id === f.id),
      ),
    )
    .join('');
  const contact = `<div class="grid">${es
    .map((e) => `<div class="cell">${icon(e.art, 160)}${label(e)}${sub(e)}</div>`)
    .join('')}</div>`;
  const byPlan = new Map<string, FormArt[]>();
  for (const e of es) byPlan.set(e.art.plan, [...(byPlan.get(e.art.plan) ?? []), e.art]);
  const lineups = [...byPlan]
    .map(([plan, arts]) => {
      const y = planById(arts[0]?.plan as FormArt['plan'])?.yardstick;
      return `<h3>${esc(plan)}</h3>${lineup(y ? [y, ...arts] : arts)}`;
    })
    .join('');
  const sil = `<div class="grid small">${es
    .map((e) => `<div class="cell">${icon(e.art, 64, { sil: true })}${esc(e.name)}</div>`)
    .join('')}</div>`;
  const foe = `<div class="grid">${es
    .map((e) => `<div class="cell">${rig(e.art, { mirror: true })}${esc(e.name)}</div>`)
    .join('')}</div>`;
  const order = quizOrder(es.length);
  const quiz = `<p class="note">Cover the answer key. For each number, name the creature, or at least its family.</p>
  <div class="grid small">${order
    .map((k, n) => `<div class="cell">${icon((es[k] as Entry).art, 64, { sil: true })}${n + 1}</div>`)
    .join('')}</div>
  <details><summary>Answer key</summary><ol>${order.map((k) => `<li>${esc((es[k] as Entry).name)}</li>`).join('')}</ol></details>
  <h3>Type quiz (64 px, colour)</h3><p class="note">For each number, guess the primary type from shape and colour alone.</p>
  <div class="grid small">${order
    .map((k, n) => `<div class="cell">${icon((es[k] as Entry).art, 64)}${n + 1}</div>`)
    .join('')}</div>
  <details><summary>Answer key</summary><ol>${order
    .map((k) => `<li>${esc((es[k] as Entry).name)}: ${esc((es[k] as Entry).types.join('/'))}</li>`)
    .join('')}</ol></details>`;
  const body = `<h1>Pilot A in style v3 — creature art review</h1>
  <p class="note">Twelve families, ${es.length} forms, redrawn in style v3 (v2's volume, surfaces, house eye and markings, plus a thinner outline that scales with height, layered sub-parts with finer lines, and the 88 × 1.2^k size table) and checked against lint v3. Creature images are inline SVG; sections 8 and 9 show two PNG sheets saved beside this page. Battle sizes are true size (class display height). Section 1 shows each family at 48, 64, card and battle size, with the v2 card last for comparison.</p>
  <nav>${nav}</nav>
  <h2>1. Families</h2>${famHtml}
  <h2>2. Contact sheet (card size)</h2>${contact}
  <h2>3. Size line-up against the grey yardsticks</h2>${lineups}
  <h2>4. Silhouettes</h2>${sil}
  <h2>5. Foe side (mirrored, battle size)</h2>${foe}
  <h2>6. Blind silhouette quiz</h2>${quiz}
  <h2>7. Look-alike report (roster)</h2>${lookAlikeTable()}
  <h2>8. MVP beside v3 at the same pixel sizes</h2><p class="note">Four MVP creatures (top of each pair) beside four v3 creatures, at 48, 64 and 160 px boxes and at 180 px tall (the MVP's median foe height at 1280×720).</p><img src="mvp-compare.png" alt="MVP and v3 comparison" style="max-width:100%">
  <h2>9. Battle size</h2><p class="note">v2 at its old size table (64 × 1.25^k), v3 at the new table (88 × 1.2^k), and MVP foes at their measured heights (720 px reference).</p><img src="size-compare.png" alt="battle size comparison" style="max-width:100%">
  <h2>10. Body-plan yardsticks (all ${plans().length})</h2>${yardstickSheet()}
  <h2>11. Batch checks</h2>${batchTable()}`;
  return doc('Pilot A v3 creature review', body, CSS);
}

/** PNG sheets: contact sheet, silhouettes, line-up. */
export function sheets(): { name: string; html: string }[] {
  const es = entries();
  const grid = (cells: string) => doc('sheet', `<div class="grid">${cells}</div>`, CSS);
  return [
    {
      name: 'contact-sheet',
      html: grid(es.map((e) => `<div class="cell">${icon(e.art, 160)}${label(e)}${sub(e)}</div>`).join('')),
    },
    {
      name: 'contact-sheet-icons',
      html: grid(
        es
          .map(
            (e) =>
              `<div class="cell" style="width:120px"><div style="display:flex;gap:4px;align-items:flex-end">${icon(e.art, 48)}${icon(e.art, 64)}</div>${esc(e.name)}</div>`,
          )
          .join(''),
      ),
    },
    {
      name: 'silhouettes',
      html: grid(
        es
          .map(
            (e) =>
              `<div class="cell" style="width:84px">${icon(e.art, 64, { sil: true })}${esc(e.name)}</div>`,
          )
          .join(''),
      ),
    },
    { name: 'yardsticks', html: doc('yardsticks', yardstickSheet(), CSS) },
    {
      name: 'v2-v3',
      html: grid(
        es
          .map(
            (e) =>
              `<div class="cell" style="width:340px"><div style="display:flex;gap:6px;align-items:flex-end">${v2Card(e.art.formId)}${icon(e.art, 160)}</div>${label(e)} <span>v2 · v3</span></div>`,
          )
          .join(''),
      ),
    },
    {
      name: 'lineup',
      html: doc(
        'line-up',
        [...new Set(es.map((e) => e.art.plan))]
          .map((p) => {
            const y = planById(p)?.yardstick;
            const arts = es.filter((e) => e.art.plan === p).map((e) => e.art);
            return lineup(y ? [y, ...arts] : arts);
          })
          .join(''),
        CSS,
      ),
    },
  ];
}
