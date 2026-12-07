/**
 * Environment art for hub (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import { type MaterialSpec, m } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'campus',
  roof: 'slate',
  roofColor: 0x4a5a78,
  wallColor: 0xe2dccc,
  trim: 0x3a5a9a,
  stone: 0x8a8478,
  accent: 0x3a6ad0,
  grade: { color: 0xffffff, alpha: 0 },
  foliage: { color: 0x3a7a3a, mix: 0.1 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  // The university's main hall is a building (facade and roof), not a boundary wall.
  'university-wall': m('building'),
};
