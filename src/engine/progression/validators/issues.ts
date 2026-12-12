/** One problem found by a catalog validator (creatures-progression draft §3.1, track CP1). */
import type { FormId, RegionId } from '../../../contracts/ids';

export const CATALOG_ISSUE_CODES = [
  // Catalog membership and counts.
  'missing-catalog',
  'unexpected-region',
  'unknown-form',
  'duplicate-catalog-entry',
  'region-size',
  'exclusive-count',
  'shared-count',
  'exclusive-elsewhere',
  'shared-too-few-regions',
  'uncatalogued-form',
  'outside-form-in-catalog',
  'total-forms',
  'total-exclusive',
  'total-shared',
  'shared-entries',
  // The evolution graph.
  'unknown-evolution-target',
  'evolution-cycle',
  'stage-mismatch',
  'final-mismatch',
  'family-mismatch',
  'root-mismatch',
  'orphan-form',
  'legendary-lineage-mismatch',
  'legendary-obtain-mismatch',
  // Base stats.
  'stat-out-of-range',
  'attack-not-specialised',
  'total-out-of-band',
  'evolution-total-gain',
  // Obtainability.
  'unobtainable',
  // Level learnsets.
  'learnset-band-coverage',
  'learnset-level-range',
] as const;
export type CatalogIssueCode = (typeof CATALOG_ISSUE_CODES)[number];

export interface CatalogIssue {
  code: CatalogIssueCode;
  message: string;
  formId?: FormId;
  regionId?: RegionId;
}
