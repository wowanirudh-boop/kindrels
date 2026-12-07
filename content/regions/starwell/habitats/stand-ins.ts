/**
 * Former home of R3's stand-in habitats. Track T24 bound every slot to a real catalog form
 * (`wild.ts`, with the catalog in `catalog.ts`); this module keeps R3's export names so the world
 * test and the slice import unchanged. New code imports `wild.ts` and `catalog.ts` directly.
 */
import type { RegionCatalog } from '../../../../src/contracts/world';
import { STARWELL_CATALOG } from './catalog';
import { STARWELL_WILD_PROVENANCE } from './wild';

export { STARWELL_HABITATS, STARWELL_LEVELS } from './wild';

/** The habitats' provenance (no longer stand-ins; the name is R3's). */
export const STAND_IN_PROVENANCE = STARWELL_WILD_PROVENANCE;

/** The region's real catalog (the name is R3's). */
export const STARWELL_STAND_IN_CATALOG: RegionCatalog = STARWELL_CATALOG;
