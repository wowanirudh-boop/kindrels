/** All catalog validators in one call (track CP1). An empty list means the catalog passes. */
import { type CatalogRules, type CatalogView, validateCatalogCounts } from './catalogCounts';
import { validateEvolutionGraph } from './evolutionGraph';
import type { CatalogIssue } from './issues';
import { validateLearnsets } from './learnsets';
import { type RegionSources, validateObtainability } from './obtainability';
import { validateStatTotals } from './statTotals';

export interface ValidateCatalogOptions {
  rules: CatalogRules;
  /** Per-region sources for the obtainability check; regions left out are not checked. */
  sources?: readonly RegionSources[];
  /** Also check level learnset band coverage (default true). */
  learnsets?: boolean;
}

export function validateCatalog(db: CatalogView, options: ValidateCatalogOptions): CatalogIssue[] {
  return [
    ...validateCatalogCounts(db, options.rules),
    ...validateEvolutionGraph(db),
    ...validateStatTotals(db),
    ...validateObtainability(db, options.sources ?? []),
    ...(options.learnsets === false ? [] : validateLearnsets(db)),
  ];
}
