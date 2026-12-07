/**
 * Environment art for fjord (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 */
import { g, type MaterialSpec, m } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'timber',
  // Sod roofs: thatch courses in a turf green read as a roof; the flat turf painter reads as lawn.
  roof: 'thatch',
  roofColor: 0x6a7440,
  wallColor: 0x5a3a2e,
  trim: 0xe8e0d0,
  stone: 0x6a7078,
  accent: 0xc8453a,
  grade: { color: 0x8ab0d8, alpha: 0.08 },
  foliage: { color: 0x1f4a3e, mix: 0.2 },
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  // Lone sea-cliff tiles stand as sea stacks; blocks of them stay one cliff mass.
  'sea-cliff': { paint: 'regional', variant: 'fjord-sea-stack', cluster: m('cliff', 'sea') },
  // Lone glacier walls stand as seracs; blocks of them stay an ice cliff.
  'ice-wall': { paint: 'regional', variant: 'fjord-serac', cluster: m('cliff', 'ice') },
  // Kelp beds: fronds and floats at the surface over the deep water.
  kelp: { paint: 'regional', variant: 'fjord-kelp', under: 'water' },
  // The vent fields are sinter and hot clay, not a built grate: mud pots and reeds.
  'steam-grate': g('mud', 'hot', { tuft: 'mud' }),
  // The lighthouse is one tower block: whitewashed masonry with a red band.
  lighthouse: { paint: 'lighthouse', cluster: m('wall', 'monastery') },
};
