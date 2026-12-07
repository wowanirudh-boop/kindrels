/**
 * Environment art for canopy (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'carved',
  roof: 'leaf',
  roofColor: 0x4a7a32,
  wallColor: 0x9a9a7a,
  trim: 0x4a6a3a,
  stone: 0x7a7a62,
  accent: 0xe0a030,
  grade: { color: 0x60c070, alpha: 0.06 },
  foliage: { color: 0x1e6a3a, mix: 0.18 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
