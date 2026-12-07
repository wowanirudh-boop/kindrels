/**
 * Environment art for starwell (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'adobe',
  roof: 'tile',
  roofColor: 0xc98a52,
  wallColor: 0xd8a872,
  trim: 0x3a5a8a,
  stone: 0xb4785a,
  accent: 0x4a6ad0,
  grade: { color: 0xffc070, alpha: 0.07 },
  foliage: { color: 0x7a8a3a, mix: 0.15 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
