/**
 * The catalog report for the registered content. Loaded through Vite (see `run.mjs`),
 * because the content registry uses `import.meta.glob`.
 *
 * Wild sources come from the habitats. Gift, excavation, starter and legendary placements
 * have no table contract yet, so a form whose `obtain` names one of them counts as directly
 * obtainable in every region whose catalog lists it, and catalysts count as available
 * everywhere (`RegionSources.items` left out).
 */
import { CONTENT } from '../../content/index';
import type { ObtainMethod } from '../../src/contracts/form';
import type { FormId } from '../../src/contracts/ids';
import {
  FULL_CATALOG_RULES,
  type RegionSources,
  wildSourcesFromHabitats,
} from '../../src/engine/progression/validators';
import { buildCatalogReport } from './report';

/** Obtain methods treated as a placement in every region that catalogs the form. */
export const PLACED_OBTAIN_METHODS: readonly ObtainMethod[] = ['gift', 'excavation', 'starter', 'legendary'];

export function contentSources(): RegionSources[] {
  const wild = wildSourcesFromHabitats(CONTENT.habitats.values());
  const out: RegionSources[] = [];
  for (const catalog of CONTENT.catalogs.values()) {
    const placed = [...catalog.exclusive, ...catalog.shared].filter((id) =>
      CONTENT.forms.get(id)?.obtain.some((m) => PLACED_OBTAIN_METHODS.includes(m)),
    );
    const w = wild.get(catalog.regionId);
    const direct: FormId[] = [...new Set([...(w?.direct ?? []), ...placed])];
    out.push({ regionId: catalog.regionId, direct, ...(w?.habitats ? { habitats: w.habitats } : {}) });
  }
  return out;
}

export function contentCatalogReport(): string {
  return buildCatalogReport({
    db: CONTENT,
    rules: FULL_CATALOG_RULES,
    sources: contentSources(),
    title: 'Catalog report: registered content',
    notes: [
      'Wild sources come from habitats; gift, excavation, starter and legendary forms count as placed in every region that catalogs them.',
      'Catalysts count as available in every region until item placement has a contract.',
    ],
  });
}
