/**
 * The full regional catalog (wild, evolved and legendary forms), as the other regions export
 * one (integrator ruling on track EVO). It is the plan's catalog resolved to real forms
 * (`content/catalog/regions.ts`, track CATALOG), so it never drifts from it. The region pack
 * reads it; the habitats' wild-only catalog stays for the world validators that want one.
 */
import type { RegionCatalog } from '../../../../src/contracts/world';
import { REGION_CATALOGS } from '../../../catalog/regions';

const found = REGION_CATALOGS.find((c) => c.regionId === 'tidewater');
if (!found) throw new Error('no tidewater catalog in content/catalog/regions.ts');

export const TIDEWATER_CATALOG: RegionCatalog = found;
