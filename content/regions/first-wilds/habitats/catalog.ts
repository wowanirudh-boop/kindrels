/**
 * The full regional catalog (wild, evolved and legendary forms), as the other regions export
 * one (integrator ruling on track EVO). It is the plan's catalog resolved to real forms
 * (`content/catalog/regions.ts`, track CATALOG), so it never drifts from it. The region pack
 * reads it; the habitats' wild-only catalog stays for the world validators that want one.
 */
import type { RegionCatalog } from '../../../../src/contracts/world';
import { REGION_CATALOGS } from '../../../catalog/regions';

const found = REGION_CATALOGS.find((c) => c.regionId === 'first-wilds');
if (!found) throw new Error('no first-wilds catalog in content/catalog/regions.ts');

export const FIRST_WILDS_CATALOG: RegionCatalog = found;
