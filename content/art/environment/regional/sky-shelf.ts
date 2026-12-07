/**
 * Environment art for sky-shelf (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 *
 * Identity: pale Astra stone with gold seams over open sky. Loose rock floats (a small inverted
 * island over its shadow), the laboratories hold tanks, consoles and field rings, and hall pillars
 * carry a hovering capstone. The hollow core under the islands is raw rock, not lab wall.
 */
import { g, type MaterialSpec, m, p } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'lab',
  roof: 'panel',
  roofColor: 0x9ab0c8,
  wallColor: 0xe4e8f0,
  trim: 0xc8a040,
  // Astra stone: a lilac grey, deep enough that island undersides and rock faces read as stone.
  stone: 0x847a9e,
  accent: 0x7a6ae0,
  grade: { color: 0xc8d0ff, alpha: 0.07 },
  foliage: { color: 0x4a8a7a, mix: 0.12 },
};

const ASTRA_ROCK: MaterialSpec = {
  ...p('regional', undefined, 'sky-shelf-astra-rock'),
  cluster: m('cliff'),
};

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  rock: ASTRA_ROCK,
  machinery: p('regional', undefined, 'sky-shelf-lab-machine'),
  pillar: p('regional', undefined, 'sky-shelf-pylon'),
  'core-wall': m('cliff', 'cave'),
  'astra-crystal': p('regional', undefined, 'sky-shelf-astra-crystal'),
  'steam-vent': p('regional', undefined, 'sky-shelf-kiln-vent'),
  // Kiln Atoll's hot basalt: ember tufts mark the wild ground instead of grey rubble.
  basalt: g('rock-ground', 'basalt', { solid: m('cliff'), tuft: 'ember' }),
};
