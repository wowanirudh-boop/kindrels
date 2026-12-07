/**
 * Environment art for starwell (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 *
 * Identity: banded red sandstone and sun-baked adobe under a warm light, with lapis and gold for
 * the night sky the region watches (observatory city, star stones, sun obelisks).
 */
import { g, type MaterialSpec, m, p, s } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'adobe',
  roof: 'tile',
  // Fired clay: red enough that a roof never reads as boards or wicker.
  roofColor: 0xc8603a,
  wallColor: 0xe0b07a,
  // Lapis shutters and sills.
  trim: 0x2f5a9a,
  // Banded red sandstone.
  stone: 0xc0744a,
  accent: 0x3a62c8,
  grade: { color: 0xffb860, alpha: 0.06 },
  foliage: { color: 0x7a8a3a, mix: 0.12 },
};

const regional = (variant: string): MaterialSpec => p('regional', undefined, `starwell-${variant}`);

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  // One-tile canyon rims stand as sandstone stacks; thick walls stay the canyon cliff.
  'canyon-wall': { ...regional('butte'), cluster: m('cliff', 'canyon') },
  // The slot canyon's climbable walls (CLIMB) show hand and foot holds, not a blocking cliff.
  'slot-wall': s('climb-face'),
  'sun-pillar': regional('sun-obelisk'),
  'star-gate': regional('star-stone'),
  'observatory-dome': regional('observatory'),
  'hall-lens': regional('telescope'),
  // Saltbush on the lake's crust: wild creatures here, not loose gravel.
  'salt-crust': g('salt', undefined, { tuft: 'scrub' }),
};
