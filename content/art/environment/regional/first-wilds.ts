/**
 * Environment art for first-wilds (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 *
 * Identity (GDD §4): a primordial land. Ancient giant trees, banded fossil cliffs, lichened
 * standing stones and settlements of rough stone and bone under hide roofs. The accent is the
 * amber of old resin and fire; the light is a faint warm haze.
 */
import { g, type MaterialSpec, m } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'primal',
  // Hide roofs: overlapping tanned skins (drawn as broad scales), pale against earth and bark.
  roof: 'leaf',
  roofColor: 0xc8a070,
  // Ochre daub: warms the hall stone and the house walls.
  wallColor: 0xc8965a,
  trim: 0x4a3424,
  // Warm, weathered sandstone: the cliffs read as old sedimentary rock.
  stone: 0x8a7258,
  accent: 0xe0962e,
  grade: { color: 0xffd8a0, alpha: 0.05 },
  foliage: { color: 0x1f4a26, mix: 0.25 },
};

const regional = (name: string, extra: Partial<MaterialSpec> = {}): MaterialSpec => ({
  paint: 'regional',
  variant: `first-wilds-${name}`,
  ...extra,
});

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  // The border rock of every area shows its strata: the region is built on fossil cliffs.
  bedrock: m('cliff', 'canyon'),
  'giant-tree': regional('giant-tree'),
  'root-pillar': regional('root-pillar'),
  'standing-stone': regional('menhir'),
  'fossil-bone': regional('fossil'),
  'red-rock': regional('hoodoo', { cluster: m('cliff', 'canyon') }),
  brazier: regional('fire-bowl'),
  // A primal settlement's square is laid with rough rounded stones, not cut flags.
  plaza: g('paving', 'cobble'),
};
