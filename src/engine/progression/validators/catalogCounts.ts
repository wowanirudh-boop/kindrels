/**
 * Catalog membership and counts (design document §4 v0.50; creatures-progression draft §3.1).
 * Each region's catalog has 200 forms, 60 exclusive and 140 shared; globally 800 forms,
 * 480 exclusive and 320 shared, with 1,120 shared entries and no shared form in fewer than
 * two regions. `CatalogRules` scales the same rules down for fixtures.
 */
import type { ContentDb } from '../../../contracts/content';
import { type FormId, REGION_IDS, type RegionId } from '../../../contracts/ids';
import type { CatalogIssue } from './issues';

export interface CatalogRules {
  /** The regions that must each have a catalog. */
  regions: readonly RegionId[];
  formsPerRegion: number;
  exclusivePerRegion: number;
  sharedPerRegion: number;
  totalForms: number;
  totalExclusive: number;
  totalShared: number;
  /** The sum over shared forms of the number of regions each appears in. */
  sharedEntries: number;
  /** The fewest regions a shared form may appear in. */
  minSharedRegions: number;
}

/** The full game's rules (design document §4 v0.50). */
export const FULL_CATALOG_RULES: CatalogRules = Object.freeze({
  regions: REGION_IDS,
  formsPerRegion: 200,
  exclusivePerRegion: 60,
  sharedPerRegion: 140,
  totalForms: 800,
  totalExclusive: 480,
  totalShared: 320,
  sharedEntries: 1120,
  minSharedRegions: 2,
});

export type CatalogView = Pick<ContentDb, 'forms' | 'families' | 'catalogs'>;

/** Each form's catalog appearances: exclusive regions and shared regions. */
export interface Membership {
  exclusive: RegionId[];
  shared: RegionId[];
}

export function catalogMembership(db: Pick<ContentDb, 'catalogs'>): Map<FormId, Membership> {
  const out = new Map<FormId, Membership>();
  const entry = (id: FormId) => {
    const found = out.get(id);
    if (found) return found;
    const m: Membership = { exclusive: [], shared: [] };
    out.set(id, m);
    return m;
  };
  for (const catalog of db.catalogs.values()) {
    for (const id of catalog.exclusive) entry(id).exclusive.push(catalog.regionId);
    for (const id of catalog.shared) entry(id).shared.push(catalog.regionId);
  }
  return out;
}

function count(
  issues: CatalogIssue[],
  code: CatalogIssue['code'],
  what: string,
  actual: number,
  expected: number,
  regionId?: RegionId,
): void {
  if (actual !== expected)
    issues.push({
      code,
      message: `${what}: ${actual}, expected ${expected}`,
      ...(regionId ? { regionId } : {}),
    });
}

/**
 * Forms the design document's count leaves out (track CATALOG): content that exists but is in no
 * catalog by design, such as the pilot families kept as extras. They are not counted in the
 * totals, are not reported as uncatalogued, and are reported if a catalog lists them.
 */
export interface CatalogCountOptions {
  outside?: ReadonlySet<FormId>;
}

export function validateCatalogCounts(
  db: CatalogView,
  rules: CatalogRules,
  options: CatalogCountOptions = {},
): CatalogIssue[] {
  const outside = options.outside ?? new Set<FormId>();
  const issues: CatalogIssue[] = [];
  for (const regionId of rules.regions)
    if (!db.catalogs.has(regionId))
      issues.push({ code: 'missing-catalog', regionId, message: `${regionId} has no catalog` });

  for (const catalog of db.catalogs.values()) {
    const r = catalog.regionId;
    if (!rules.regions.includes(r)) {
      issues.push({ code: 'unexpected-region', regionId: r, message: `${r} is not a catalog region here` });
      continue;
    }
    const seen = new Set<FormId>();
    for (const id of [...catalog.exclusive, ...catalog.shared]) {
      if (seen.has(id))
        issues.push({
          code: 'duplicate-catalog-entry',
          regionId: r,
          formId: id,
          message: `${id} listed twice in ${r}`,
        });
      seen.add(id);
      if (!db.forms.has(id))
        issues.push({
          code: 'unknown-form',
          regionId: r,
          formId: id,
          message: `${r} lists unknown form ${id}`,
        });
      if (outside.has(id))
        issues.push({
          code: 'outside-form-in-catalog',
          regionId: r,
          formId: id,
          message: `${r} lists ${id}, a form declared outside the catalog`,
        });
    }
    count(issues, 'region-size', `${r} catalog size`, seen.size, rules.formsPerRegion, r);
    count(
      issues,
      'exclusive-count',
      `${r} exclusive forms`,
      catalog.exclusive.length,
      rules.exclusivePerRegion,
      r,
    );
    count(issues, 'shared-count', `${r} shared forms`, catalog.shared.length, rules.sharedPerRegion, r);
  }

  const membership = catalogMembership(db);
  let exclusive = 0;
  let shared = 0;
  let sharedEntries = 0;
  for (const [id, m] of membership) {
    const regions = new Set([...m.exclusive, ...m.shared]);
    if (m.exclusive.length > 0) {
      exclusive++;
      if (regions.size > 1)
        issues.push({
          code: 'exclusive-elsewhere',
          formId: id,
          message: `${id} is listed as exclusive but appears in ${[...regions].join(', ')}`,
        });
    } else {
      shared++;
      sharedEntries += regions.size;
      if (regions.size < rules.minSharedRegions)
        issues.push({
          code: 'shared-too-few-regions',
          formId: id,
          message: `shared form ${id} is in ${regions.size} region(s), needs at least ${rules.minSharedRegions}`,
        });
    }
  }
  let counted = 0;
  for (const id of db.forms.keys()) {
    if (outside.has(id)) continue;
    counted++;
    if (!membership.has(id))
      issues.push({ code: 'uncatalogued-form', formId: id, message: `${id} is in no catalog` });
  }

  count(issues, 'total-forms', 'distinct forms', counted, rules.totalForms);
  count(issues, 'total-exclusive', 'exclusive forms', exclusive, rules.totalExclusive);
  count(issues, 'total-shared', 'shared forms', shared, rules.totalShared);
  count(issues, 'shared-entries', 'shared entries', sharedEntries, rules.sharedEntries);
  return issues;
}
