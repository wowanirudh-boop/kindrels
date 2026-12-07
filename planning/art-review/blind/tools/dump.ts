import { readFileSync } from 'node:fs';
import plan from '/home/user/kindrels/content/catalog/plan.json';
import { families, chains, PILOT_A, PILOT_B } from '/home/user/kindrels/tools/art-review/collect';
import { formArtToSvg, OUTLINE_PX, displayHeightPx, silhouetteIoU } from '/home/user/kindrels/src/engine/art-render';
let uid = 0;
const svg = (a: any, px: number, sil = false) => formArtToSvg(a, px > 100 ? 'card' : 'icon', px > 100 ? OUTLINE_PX.card : OUTLINE_PX.icon, { boxPx: px, silhouette: sil, idPrefix: `x${uid++}` });
const rig = (a: any) => formArtToSvg(a, 'rig', OUTLINE_PX.rig, { idPrefix: `r${uid++}` });
function batchSlots(n: number): string[] {
  const text = readFileSync(`/home/user/kindrels/planning/production/P${String(n).padStart(2, '0')}.md`, 'utf8');
  return [...text.matchAll(/^\|\s*([a-z0-9-]+)\s*\|\s*(?:exclusive|shared)\s*\|/gm)].map((m) => m[1] as string);
}
export function run() {
  const slotFam = new Map((plan as any).families.map((s: any) => [s.slot, s.family]));
  const batchOf = new Map<string, string>();
  for (let n = 1; n <= 16; n++) for (const s of batchSlots(n)) { const f = slotFam.get(s); if (f && !batchOf.has(f as string)) batchOf.set(f as string, `P${String(n).padStart(2,'0')}`); }
  for (const id of [...PILOT_A, ...PILOT_B]) if (!batchOf.has(id)) batchOf.set(id, PILOT_A.includes(id as any) ? 'PA' : 'PB');
  const fams = families();
  const art: any[] = []; const key: any[] = [];
  for (const f of fams) {
    const stageOf = new Map(f.brief.stages.map((s: any) => [s.formId, s]));
    const ch = chains(f.brief);
    const depth = new Map<string, number>(); for (const c of ch) c.forEach((x, i) => depth.set(x, i + 1));
    for (const a of f.arts) {
      const s: any = stageOf.get(a.formId);
      art.push({ fam: f.id, form: a.formId, batch: batchOf.get(f.id) ?? '??', stage: depth.get(a.formId) ?? 1, cls: a.size.cls, h: displayHeightPx(a.size.cls, a.size.scale),
        s48: svg(a, 48), s64: svg(a, 64), s120: svg(a, 120), sil48: svg(a, 48, true), rig: rig(a) });
      key.push({ fam: f.id, form: a.formId, name: s?.name, types: s?.types, plan: f.brief.plan });
    }
  }
  // cross-family silhouette IoU of final forms (candidate confusions)
  const finals = fams.map((f) => f.arts[f.arts.length - 1]).filter(Boolean);
  const ious: any[] = [];
  for (let i = 0; i < finals.length; i++) for (let j = i + 1; j < finals.length; j++) { const v = silhouetteIoU(finals[i] as any, finals[j] as any); if (v > 0.8) ious.push([finals[i]!.familyId, finals[j]!.familyId, v]); }
  return { art, key, chains: fams.map((f) => ({ fam: f.id, chains: chains(f.brief) })), ious };
}
