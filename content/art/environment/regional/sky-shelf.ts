/**
 * Environment art for sky-shelf (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import type { MaterialSpec } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'lab',
  roof: 'panel',
  roofColor: 0x9ab0c8,
  wallColor: 0xe4e8f0,
  trim: 0xc8a040,
  stone: 0x9a9cb4,
  accent: 0x7a6ae0,
  grade: { color: 0xc8d0ff, alpha: 0.07 },
  foliage: { color: 0x4a8a7a, mix: 0.12 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {};
