/** Loads plans, briefs and family art through Vite's glob imports (used by the review tools and tests). */

import type { FamilyBrief, PlanDef } from '../../content/art/plans/types';
import type { BodyPlanId, FormArt, FormArtModule } from '../../src/contracts/art';
import type { FormId } from '../../src/contracts/ids';

const planMods = import.meta.glob<{ plan?: PlanDef }>('../../content/art/plans/*.ts', { eager: true });
const briefMods = import.meta.glob<{ brief: FamilyBrief }>('../../content/families/*/brief.ts', {
  eager: true,
});
const artMods = import.meta.glob<{ default: FormArtModule }>('../../content/families/*/art.ts', {
  eager: true,
});

/** Pilot-A families in the order of creature-design §3.9. */
export const PILOT_A = [
  'slateling',
  'curlguard',
  'puffwick',
  'sandsift',
  'narwee',
  'nutgrub',
  'brimbub',
  'raggard',
  'dripseed',
  'zapsand',
  'kiteray',
  'echolet',
] as const;

/** Pilot-B families (track T23a): one per body plan pilot A did not use, in plan order of the brief. */
export const PILOT_B = [
  'nocivet',
  'lofthop',
  'thumpot',
  'fernokap',
  'lumoris',
  'glacinip',
  'thornash',
  'forgling',
  'rimestilt',
  'zingfish',
  'prongstat',
  'whorlip',
  'sepiro',
  'blarecalf',
  'pebclaw',
  'spindot',
  'palipede',
  'sereclaw',
  'whirrmoth',
  'sporestar',
] as const;

export interface Family {
  id: string;
  brief: FamilyBrief;
  arts: FormArt[];
}

export function plans(): PlanDef[] {
  const out: PlanDef[] = [];
  for (const m of Object.values(planMods)) if (m.plan) out.push(m.plan);
  return out;
}

export function planById(id: BodyPlanId): PlanDef | undefined {
  return plans().find((p) => p.id === id);
}

export function families(): Family[] {
  const out: Family[] = [];
  for (const [path, m] of Object.entries(briefMods)) {
    const id = path.split('/').at(-2) as string;
    const art = artMods[path.replace('brief.ts', 'art.ts')];
    out.push({ id, brief: m.brief, arts: art ? art.default.arts : [] });
  }
  const order: readonly string[] = [...PILOT_A, ...PILOT_B];
  const rank = (id: string) => {
    const i = order.indexOf(id);
    return i < 0 ? 99 : i;
  };
  return out.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
}

/** Evolution chains from the brief: every root-to-leaf path (branches give one chain each). */
export function chains(brief: FamilyBrief): FormId[][] {
  const kids = new Map<string, FormId[]>();
  for (const s of brief.stages) if (s.from) kids.set(s.from, [...(kids.get(s.from) ?? []), s.formId]);
  const out: FormId[][] = [];
  const walk = (path: FormId[]) => {
    const next = kids.get(path[path.length - 1] as string) ?? [];
    if (next.length === 0) out.push(path);
    for (const k of next) walk([...path, k]);
  };
  for (const s of brief.stages) if (!s.from) walk([s.formId]);
  return out;
}
