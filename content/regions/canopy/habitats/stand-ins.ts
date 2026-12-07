/**
 * Compatibility module. The Canopy Ruins' habitats were first written with pilot stand-ins
 * (track R5); track T24 bound them to the real catalog in `wild.ts`. The game's slice entry and
 * the region world test still import from this path, so it re-exports the real tables under the
 * old names. New code should import `wild.ts`.
 */
import type { RegionCatalog } from '../../../../src/contracts/world';
import { CANOPY_CATALOG, CANOPY_WILD_PROVENANCE } from './wild';

export { CANOPY_HABITATS, CANOPY_LEVELS } from './wild';

/** The provenance of the habitat tables (now the real catalog binding). */
export const STAND_IN_PROVENANCE = CANOPY_WILD_PROVENANCE;

/** The region catalog the validators read (now the real catalog). */
export const CANOPY_STAND_IN_CATALOG: RegionCatalog = CANOPY_CATALOG;
