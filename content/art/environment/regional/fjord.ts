/**
 * Environment art for fjord (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'timber',
  roof: 'turf',
  roofColor: 0x5f7a3e,
  wallColor: 0x5a3a2e,
  trim: 0xe8e0d0,
  stone: 0x6a7078,
  accent: 0xc8453a,
  grade: { color: 0x8ab0d8, alpha: 0.08 },
  foliage: { color: 0x1f4a3e, mix: 0.2 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
