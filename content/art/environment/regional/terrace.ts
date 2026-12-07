/**
 * Environment art for terrace (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'monastery',
  roof: 'tile',
  roofColor: 0xa8432e,
  wallColor: 0xeae2d2,
  trim: 0x8a2e22,
  stone: 0x8c8478,
  accent: 0xd8a23a,
  grade: { color: 0xd8e8ff, alpha: 0.05 },
  foliage: { color: 0x3f7a52, mix: 0.12 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
