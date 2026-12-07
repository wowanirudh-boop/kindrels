/** Loads plans, briefs and family art through Vite's glob imports (used by the review tools and tests). */

import type { FamilyBrief, PlanDef } from '../../content/art/plans/types';
import type { BodyPlanId, FormArt, FormArtModule } from '../../src/contracts/art';

const planMods = import.meta.glob<{ plan?: PlanDef }>('../../content/art/plans/*.ts', { eager: true });
const briefMods = import.meta.glob<{ brief: FamilyBrief }>('../../content/families/*/brief.ts', {
  eager: true,
});
const artMods = import.meta.glob<{ default: FormArtModule }>('../../content/families/*/art.ts', {
  eager: true,
});

/** Pilot-A families in the order of creature-design §3.9. */
export const PILOT_A = [
  'shagling',
  'curlguard',
  'puffwick',
  'sandsift',
  'narwee',
  'nutgrub',
  'brimbub',
  'raggard',
  'dropod',
  'zapsand',
  'kiteray',
  'echolet',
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
  const rank = (id: string) => {
    const i = (PILOT_A as readonly string[]).indexOf(id);
    return i < 0 ? 99 : i;
  };
  return out.sort((a, b) => rank(a.id) - rank(b.id) || a.id.localeCompare(b.id));
}
