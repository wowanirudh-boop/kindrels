/**
 * The eight regional catalogs (design document §4 v0.50): 200 forms per region, 60 of them
 * exclusive and 140 shared; 800 forms in all. Track CATALOG.
 *
 * Computed, not listed: every catalog comes from the catalog plan (`plan.json`, the solved slot
 * plan, with each family slot bound to a real family by the creatures integrator) and the
 * families' own data. Each slot form is resolved to the real form of the bound family with the
 * same stage, the same parent slot and (when they agree) the same types, so a change to the plan
 * or to a family (a rebinding, a legendary moved by LEGENDS) flows into the catalogs with no
 * edit here. `tests/content/catalog.test.ts` runs the catalog validators on the result.
 *
 * Membership rules the plan already keeps, and the tests pin:
 * - an evolved form is only in a region whose catalog also holds the form it evolves from, so
 *   every catalog form is reachable by capture or evolution in its region;
 * - each region's legendary slots are exclusive to it (40 legendaries, 5 per region);
 * - a shared family may list an early stage in more regions than a regional final.
 *
 * Forms outside the catalog: families bound to no plan slot (`CATALOG_EXTRA_FAMILIES`, the 32
 * pilot A/B families, field index 801 and up; DECISIONS 2026-12-07 "Pilot A and pilot B
 * families stay outside the catalog as extras"). The design document's 800 counts the catalog
 * forms; the extras are not part of it (planning/gap-catalog/STATUS.md).
 */
import type { FamilyDef, FormDef } from '../../src/contracts/form';
import type { FamilyId, FormId, RegionId } from '../../src/contracts/ids';
import type { RegionCatalog } from '../../src/contracts/world';
import { defineContent } from '../_lib';
import { catalogs as planCatalogs, families as planFamilies } from './plan.json';

/** One form slot of the plan. */
export interface PlanFormSlot {
  slot: string;
  stage: number;
  from?: string;
  types: readonly string[];
}

/** One family slot of the plan, with the family bound to it. */
export interface PlanFamilySlot {
  slot: string;
  kind: string;
  regions: readonly string[];
  forms: readonly PlanFormSlot[];
  family?: string;
}

export interface PlanCatalog {
  regionId: string;
  exclusive: readonly string[];
  shared: readonly string[];
}

/** A family as the resolver needs it: its definition and its forms. */
export interface FamilyForms {
  family: Pick<FamilyDef, 'id' | 'forms'>;
  forms: readonly Pick<FormDef, 'id' | 'stage' | 'types' | 'evolutions'>[];
}

const typeKey = (types: readonly string[]) => [...types].sort().join('/');

/**
 * The real form of each slot form of one family slot, or null when the family's shape does not
 * fit the slot (a different number of forms, stages or branches).
 */
export function matchFamilySlot(slot: PlanFamilySlot, fam: FamilyForms): Map<string, FormId> | null {
  if (fam.forms.length !== slot.forms.length) return null;
  const parentOf = new Map<FormId, FormId>();
  for (const f of fam.forms) for (const e of f.evolutions) parentOf.set(e.to, f.id);
  const ordered = [...fam.forms].sort((a, b) => a.stage - b.stage);
  const slotOf = new Map<FormId, string>();
  const used = new Set<string>();
  for (const f of ordered) {
    const parent = parentOf.get(f.id);
    const parentSlot = parent ? slotOf.get(parent) : undefined;
    const fits = slot.forms.filter(
      (s) => !used.has(s.slot) && s.stage === f.stage && (s.from ?? undefined) === parentSlot,
    );
    // Same types first; a hand-edited type change still binds by shape.
    const hit = fits.find((s) => typeKey(s.types) === typeKey(f.types)) ?? fits[0];
    if (!hit) return null;
    used.add(hit.slot);
    slotOf.set(f.id, hit.slot);
  }
  return new Map([...slotOf].map(([formId, s]) => [s, formId]));
}

export interface ResolvedCatalogs {
  catalogs: RegionCatalog[];
  /** Families bound to no plan slot: outside the catalog (the pilot extras). */
  extraFamilies: FamilyId[];
  /** Slots whose family is missing or does not fit; empty for valid content. */
  problems: string[];
}

/** The regional catalogs in real form ids, from the plan and the families. */
export function resolveCatalogs(
  plan: { families: readonly PlanFamilySlot[]; catalogs: readonly PlanCatalog[] },
  families: ReadonlyMap<string, FamilyForms>,
): ResolvedCatalogs {
  const real = new Map<string, FormId>();
  const bound = new Set<string>();
  const problems: string[] = [];
  for (const slot of plan.families) {
    const fam = slot.family ? families.get(slot.family) : undefined;
    if (!slot.family || !fam) {
      problems.push(`${slot.slot}: ${slot.family ? `family ${slot.family} is not registered` : 'no family'}`);
      continue;
    }
    if (bound.has(slot.family)) problems.push(`${slot.slot}: ${slot.family} is bound to two slots`);
    bound.add(slot.family);
    const match = matchFamilySlot(slot, fam);
    if (!match) {
      problems.push(`${slot.slot}: ${slot.family} does not fit the slot`);
      continue;
    }
    for (const [s, id] of match) real.set(s, id);
  }
  const ids = (xs: readonly string[]) =>
    xs.flatMap((s) => {
      const id = real.get(s);
      return id ? [id] : [];
    });
  const catalogs = plan.catalogs.map((c) => ({
    regionId: c.regionId as RegionId,
    exclusive: ids(c.exclusive),
    shared: ids(c.shared),
  }));
  const extraFamilies = [...families.keys()].filter((id) => !bound.has(id)).sort() as FamilyId[];
  return { catalogs, extraFamilies, problems };
}

const familyMods = import.meta.glob('../families/*/data.ts', { eager: true }) as Record<
  string,
  { FAMILY?: { entries?: readonly unknown[] } }
>;

function registeredFamilies(): Map<string, FamilyForms> {
  const out = new Map<string, FamilyForms>();
  for (const mod of Object.values(familyMods))
    for (const e of mod.FAMILY?.entries ?? []) {
      const d = e as FamilyForms;
      if (d.family?.id) out.set(d.family.id, d);
    }
  return out;
}

const RESOLVED = resolveCatalogs(
  { families: planFamilies as readonly PlanFamilySlot[], catalogs: planCatalogs },
  registeredFamilies(),
);

/** The eight regional catalogs, in real form ids. */
export const REGION_CATALOGS: readonly RegionCatalog[] = RESOLVED.catalogs;
/** One region's catalog (empty lists for a region the plan does not cover). */
export function regionCatalog(regionId: RegionId): RegionCatalog {
  return REGION_CATALOGS.find((c) => c.regionId === regionId) ?? { regionId, exclusive: [], shared: [] };
}
/** Families outside the catalog (bound to no plan slot); their forms are not counted in the 800. */
export const CATALOG_EXTRA_FAMILIES: readonly FamilyId[] = RESOLVED.extraFamilies;
/** Plan slots that could not be resolved; a content test requires none. */
export const CATALOG_PROBLEMS: readonly string[] = RESOLVED.problems;

export const REGION_CATALOG_PACK = defineContent(
  'catalog',
  {
    method: 'code-generated',
    author: 'assistant',
    brief: 'content/catalog/plan.json (catalog plan, CD-6) resolved to real forms; track CATALOG',
    briefVersion: 1,
    reviewedBatch: 'gap-catalog',
    date: '2026-12-08',
  },
  REGION_CATALOGS,
);
