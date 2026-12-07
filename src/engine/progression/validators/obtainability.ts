/**
 * Obtainability (design document §4 v0.50; creatures-progression draft §3.1). Every form
 * in a region's catalog must be obtainable in that region: directly (wild habitats, gifts,
 * excavation, starters, static encounters), or by evolving an obtainable form along an
 * edge whose conditions can be met there.
 *
 * Gift and excavation tables and per-region item availability have no contract yet, so
 * callers pass `RegionSources`; `wildSourcesFromHabitats` derives the wild part from the
 * world's habitats.
 */
import type { ContentDb } from '../../../contracts/content';
import type { EvoCondition, FormDef } from '../../../contracts/form';
import type { FormId, HabitatId, ItemId, RegionId } from '../../../contracts/ids';
import type { HabitatDef } from '../../../contracts/world';
import type { CatalogIssue } from './issues';

/** What a region offers. A list left out means "unknown": its conditions count as met. */
export interface RegionSources {
  regionId: RegionId;
  /** Forms obtainable without evolving: wild, gift, excavation, starter, static. */
  direct: readonly FormId[];
  /** Items obtainable in the region (found, given or sold); gates catalyst edges. */
  items?: readonly ItemId[];
  /** Habitats in the region; gates habitat edges that name a habitat. */
  habitats?: readonly HabitatId[];
}

/**
 * Edge conditions not tied to a region's contents: every region has zones of all six
 * climates (v0.55) and underground areas, weather is assumed reachable everywhere, and
 * techniques, talents and expertise travel with the Kindrel.
 */
export const REGION_FREE_CONDITIONS: readonly EvoCondition['kind'][] = Object.freeze([
  'weather',
  'technique',
  'talent',
  'expertise',
]);

export function conditionMetIn(condition: EvoCondition, sources: RegionSources): boolean {
  switch (condition.kind) {
    case 'catalyst':
      return sources.items === undefined || sources.items.includes(condition.itemId);
    case 'habitat':
      return (
        condition.habitatId === undefined ||
        sources.habitats === undefined ||
        sources.habitats.includes(condition.habitatId)
      );
    default:
      return REGION_FREE_CONDITIONS.includes(condition.kind);
  }
}

/** Every form obtainable in a region, evolutions included. */
export function obtainableIn(forms: ReadonlyMap<FormId, FormDef>, sources: RegionSources): Set<FormId> {
  const out = new Set<FormId>(sources.direct.filter((id) => forms.has(id)));
  const queue = [...out];
  for (let id = queue.shift(); id !== undefined; id = queue.shift()) {
    for (const edge of forms.get(id)?.evolutions ?? []) {
      if (out.has(edge.to) || !forms.has(edge.to)) continue;
      if (edge.conditions.every((c) => conditionMetIn(c, sources))) {
        out.add(edge.to);
        queue.push(edge.to);
      }
    }
  }
  return out;
}

/** The wild part of each region's sources, from its habitats' spawn slots. */
export function wildSourcesFromHabitats(habitats: Iterable<HabitatDef>): Map<RegionId, RegionSources> {
  const out = new Map<RegionId, { regionId: RegionId; direct: FormId[]; habitats: HabitatId[] }>();
  for (const h of habitats) {
    const s = out.get(h.regionId) ?? { regionId: h.regionId, direct: [], habitats: [] };
    out.set(h.regionId, s);
    s.habitats.push(h.id);
    for (const slot of h.slots) if (!s.direct.includes(slot.formId)) s.direct.push(slot.formId);
  }
  return out;
}

/** Checks each catalog against its region's sources; regions without sources are skipped. */
export function validateObtainability(
  db: Pick<ContentDb, 'forms' | 'catalogs'>,
  sources: readonly RegionSources[],
): CatalogIssue[] {
  const issues: CatalogIssue[] = [];
  for (const s of sources) {
    const catalog = db.catalogs.get(s.regionId);
    if (!catalog) continue;
    const reachable = obtainableIn(db.forms, s);
    for (const id of [...catalog.exclusive, ...catalog.shared])
      if (db.forms.has(id) && !reachable.has(id))
        issues.push({
          code: 'unobtainable',
          formId: id,
          regionId: s.regionId,
          message: `${id} is in the ${s.regionId} catalog but cannot be obtained there`,
        });
  }
  return issues;
}
