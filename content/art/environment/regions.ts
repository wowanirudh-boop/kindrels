/**
 * Environment art kit, per-region identity (track E1; GDD §4 v0.54 line-up, planning/world-regions.md).
 * The legends give each tile its base colour; a region's style adds what a colour alone cannot:
 * how the region builds (walls, roofs, windows), how its trees grow, the stone of its cliffs and
 * one light grade over the whole area. Each region's style and its material overrides live in
 * `regional/<region>.ts`, so each region's art can be tuned without touching the others.
 */
import type { RegionId } from '../../../src/contracts/ids';
import type { MaterialSpec } from './materials';
import * as canopy from './regional/canopy';
import * as firstWilds from './regional/first-wilds';
import * as fjord from './regional/fjord';
import * as hub from './regional/hub';
import * as ironCapital from './regional/iron-capital';
import * as skyShelf from './regional/sky-shelf';
import * as starwell from './regional/starwell';
import * as terrace from './regional/terrace';
import * as tidewater from './regional/tidewater';
import type { RegionArtStyle } from './types';

export type { BuildingStyle, RegionArtStyle, RoofStyle } from './types';

const REGIONS = {
  tidewater: tidewater,
  terrace: terrace,
  starwell: starwell,
  fjord: fjord,
  canopy: canopy,
  'sky-shelf': skyShelf,
  'iron-capital': ironCapital,
  'first-wilds': firstWilds,
  hub: hub,
} as const satisfies Record<
  RegionId | 'hub',
  { STYLE: RegionArtStyle; OVERRIDES: Readonly<Record<string, MaterialSpec>> }
>;

export const REGION_STYLES: Readonly<Record<RegionId | 'hub', RegionArtStyle>> = Object.fromEntries(
  Object.entries(REGIONS).map(([id, r]) => [id, r.STYLE]),
) as Record<RegionId | 'hub', RegionArtStyle>;

export const REGION_OVERRIDES: Readonly<Record<RegionId | 'hub', Readonly<Record<string, MaterialSpec>>>> =
  Object.fromEntries(Object.entries(REGIONS).map(([id, r]) => [id, r.OVERRIDES])) as Record<
    RegionId | 'hub',
    Readonly<Record<string, MaterialSpec>>
  >;
