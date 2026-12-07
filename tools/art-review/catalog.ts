/**
 * Whole-catalog contact sheets (creatures integration): one PNG per production batch, in slot
 * order, plus one for the pilot families outside the catalog. Each cell is a 120 px card with
 * the form's name, catalog slot, types and body plan.
 */
import { readFileSync } from 'node:fs';
import plan from '../../content/catalog/plan.json';
import type { FormArt } from '../../src/contracts/art';
import { matchSlot } from '../family-data/build';
import { type Family, families, PILOT_A, PILOT_B } from './collect';
import { doc, esc, icon } from './pages';

const CSS = `
body{max-width:1100px;margin:0 auto;padding:8px;background:#FBFAF6}
h1{font-size:20px;margin:6px 0}
.grid{display:flex;flex-wrap:wrap;gap:4px}
.cell{width:132px;display:flex;flex-direction:column;align-items:center;font-size:10px;color:#555;background:#fff;border:1px solid #e4e0d6;border-radius:6px;padding:2px}
.cell b{font-size:12px;color:#222}
.f0{border-left:3px solid #8A8170}
`;

interface Slot {
  slot: string;
  family: string | null;
  forms: {
    slot: string;
    stage: 1 | 2 | 3;
    role: 'stage1' | 'middle' | 'final' | 'single' | 'legendary';
    types: never[];
    from?: string;
  }[];
  kind: 'exclusive' | 'shared';
  shape: 'single' | 'two' | 'three' | 'multi' | 'legendary';
  home: never;
  regions: never[];
}

function cells(fam: Family, slotOf: (formId: string) => string): string {
  return fam.arts
    .map((a: FormArt, i: number) => {
      const s = fam.brief.stages.find((x) => x.formId === a.formId);
      return `<div class="cell${i === 0 ? ' f0' : ''}">${icon(a, 120)}<b>${esc(s?.name ?? a.formId)}</b>${esc(slotOf(a.formId))} · ${esc(fam.brief.plan)}<span>${esc((s?.types ?? []).join('/'))}</span></div>`;
    })
    .join('');
}

/** Batch file → slot ids, in the batch table's order. */
function batchSlots(n: number): string[] {
  const text = readFileSync(`planning/production/P${String(n).padStart(2, '0')}.md`, 'utf8');
  return [...text.matchAll(/^\|\s*([a-z0-9-]+)\s*\|\s*(?:exclusive|shared)\s*\|/gm)].map(
    (m) => m[1] as string,
  );
}

export function catalogSheets(): { name: string; html: string }[] {
  const byId = new Map(families().map((f) => [f.id, f]));
  const slots = new Map((plan.families as unknown as Slot[]).map((s) => [s.slot, s]));
  const out: { name: string; html: string }[] = [];
  for (let n = 1; n <= 16; n++) {
    const body: string[] = [];
    for (const id of batchSlots(n)) {
      const slot = slots.get(id) as Slot;
      const fam = slot.family ? byId.get(slot.family) : undefined;
      if (!fam) continue;
      const match = matchSlot(fam.brief, slot as never);
      body.push(cells(fam, (f) => match?.get(f as never)?.slot ?? id));
    }
    const name = `P${String(n).padStart(2, '0')}`;
    out.push({ name, html: doc(name, `<h1>${name}</h1><div class="grid">${body.join('')}</div>`, CSS) });
  }
  const pilots = [...PILOT_A, ...PILOT_B].map((id) => byId.get(id)).filter((f) => f !== undefined);
  out.push({
    name: 'pilots',
    html: doc(
      'pilots',
      `<h1>Pilot A and B (outside the catalog)</h1><div class="grid">${pilots.map((f) => cells(f, () => 'extra')).join('')}</div>`,
      CSS,
    ),
  });
  return out;
}
