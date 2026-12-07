/**
 * Environment art for iron-capital (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'brick',
  roof: 'iron',
  roofColor: 0x4a5058,
  wallColor: 0x8a4a3a,
  trim: 0x2a2e36,
  stone: 0x6a6662,
  accent: 0xe07a2a,
  grade: { color: 0xa08a70, alpha: 0.08 },
  foliage: { color: 0x4a6a40, mix: 0.15 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
