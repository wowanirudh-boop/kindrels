/** All catalog validators in one call (track CP1). An empty list means the catalog passes. */

import type { FormId } from '../../../contracts/ids';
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
  /** Forms outside the catalog by design (not counted; see `CatalogCountOptions`). */
  outside?: ReadonlySet<FormId>;
}

export function validateCatalog(db: CatalogView, options: ValidateCatalogOptions): CatalogIssue[] {
  return [
    ...validateCatalogCounts(db, options.rules, options.outside ? { outside: options.outside } : {}),
    ...validateEvolutionGraph(db, options.rules.threeStageProgression),
    ...validateStatTotals(db, options.rules.threeStageProgression),
    ...validateObtainability(db, options.sources ?? []),
    ...(options.learnsets === false ? [] : validateLearnsets(db)),
  ];
}
