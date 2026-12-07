/**
 * Environment art for terrace (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 *
 * Terrace Highlands: whitewashed monasteries with lacquered red trim and gilded accents, clay
 * roofs, dry-stone terrace walls, flag masts on cairns, and a thin, cool mountain light.
 */
import { g, type MaterialSpec, m, p } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'monastery',
  roof: 'tile',
  roofColor: 0xc04a2c,
  wallColor: 0xf0e8d8,
  trim: 0x9a2a20,
  stone: 0x8e877c,
  accent: 0xf0b030,
  grade: { color: 0xdceaff, alpha: 0.06 },
  foliage: { color: 0x3f7a58, mix: 0.12 },
};

const regional = (variant: string, under?: MaterialSpec['under']): MaterialSpec =>
  p('regional', under, variant);

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  // Open hill grass: the shared "terrace" contour lines read as ruled paper at this density.
  'terrace-grass': g('grass'),
  // One-way ledges: a dry-stone terrace wall below a turf lip, its shadow on the step below.
  'terrace-ledge': regional('terrace-ledge', 'grass'),
  // Boulders and cairns; a 2 × 2 block still becomes an outcrop.
  rock: { ...regional('terrace-rock'), cluster: m('cliff') },
  // Flag masts on cairns.
  'prayer-flags': regional('terrace-flags'),
  // Climbable rock bands (the Grapple Line): stepped strata and pegged ropes.
  'cliff-face': regional('terrace-crag'),
  // Lone ice blocks stand as seracs; a 2 × 2 block or more is still an ice cliff.
  'ice-wall': { ...p('crystal', undefined, 'ice'), cluster: m('cliff', 'ice') },
  // The old aqueduct is a mossy ruin.
  'aqueduct-stone': g('paving', 'block', { solid: m('wall', 'ruin') }),
  // Monastery halls: lacquered columns and flagstone floors.
  'hall-pillar': regional('terrace-pillar'),
  'hall-floor': g('paving', 'hall'),
};
