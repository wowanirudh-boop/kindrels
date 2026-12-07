/**
 * Environment art for canopy (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import { type MaterialSpec, m, p } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'carved',
  roof: 'leaf',
  roofColor: 0x9a6a34,
  wallColor: 0xb4a888,
  trim: 0x3e6a34,
  stone: 0x8a846a,
  accent: 0xe0a030,
  grade: { color: 0x8ac860, alpha: 0.045 },
  foliage: { color: 0x1e6a3a, mix: 0.18 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  // Emergent rainforest trees: buttress roots, broad crowns, lianas; three shapes per area.
  'giant-tree': p('regional', undefined, 'canopy-giant'),
  // Sinkholes: the dark shaft with rising mist and the odd firefly.
  sinkhole: p('regional', 'void', 'canopy-sinkhole'),
  // The venue's terraces are overgrown ruin masonry, like the rest of the region.
  'arena-wall': m('wall', 'ruin'),
};
