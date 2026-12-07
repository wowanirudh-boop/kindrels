/**
 * Environment art for first-wilds (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'primal',
  roof: 'hide',
  roofColor: 0x9a7a5a,
  wallColor: 0x8a7a66,
  trim: 0x4a3a2a,
  stone: 0x7a6a5a,
  accent: 0x5ac080,
  grade: { color: 0xc0ff90, alpha: 0.05 },
  foliage: { color: 0x2a5a2a, mix: 0.2 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
