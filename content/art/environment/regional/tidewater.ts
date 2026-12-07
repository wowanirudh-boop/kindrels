/**
 * Environment art for tidewater (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'stilt',
  roof: 'thatch',
  roofColor: 0xb89a5a,
  wallColor: 0xa9784c,
  trim: 0x5a3a24,
  stone: 0x7d7468,
  accent: 0x2f9e9a,
  grade: { color: 0x6fd0c0, alpha: 0.05 },
  foliage: { color: 0x2f6a3c, mix: 0.15 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
