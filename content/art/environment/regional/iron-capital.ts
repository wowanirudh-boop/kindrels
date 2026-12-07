/**
 * Environment art for iron-capital (track E1): the region's style, and material overrides for tile keys
 * that should look different here than the shared table says (`../materials.ts`). Owned by
 * the region's art pass; the shared painters live in `src/game/world/render/paint/`.
 *
 * Identity: an industrial capital of soot-dark brick under corrugated iron, rails, smokestacks,
 * cranes and machinery, in a smoggy amber light with hazard-orange accents. The biomes outside the
 * city (snow, farmland, quarry desert, port, logging forest) keep their own grounds; only the
 * region's blockers (slag boulders, ore heaps) and its built things carry the iron look.
 */
import { g, type MaterialSpec, m } from '../materials';
import type { RegionArtStyle } from '../types';

export const STYLE: RegionArtStyle = {
  building: 'brick',
  roof: 'iron',
  roofColor: 0x4a4e56,
  wallColor: 0x8a4a3a,
  trim: 0x262a32,
  stone: 0x625e5a,
  accent: 0xe8782a,
  grade: { color: 0x9a7a5a, alpha: 0.07 },
  foliage: { color: 0x3e5a3a, mix: 0.18 },
};

const regional = (name: string, extra: Partial<MaterialSpec> = {}): MaterialSpec => ({
  paint: 'regional',
  variant: `iron-capital-${name}`,
  ...extra,
});

/** Battle-hall themes (`ironHallLegend` in the region legend): wall, floor, mat and pillar keys. */
const HALL_THEMES = ['metal', 'electric', 'poison', 'fighting', 'dark', 'doubles', 'fire'] as const;
type HallTheme = (typeof HALL_THEMES)[number];

/** Each hall's floor and its mats (the battle lanes), so the seven halls read apart. */
const HALL_FLOORS: Record<HallTheme, { floor: MaterialSpec; mat: MaterialSpec }> = {
  metal: { floor: g('metal'), mat: g('metal', 'track') },
  electric: { floor: g('tiles', 'hall'), mat: g('metal', 'energy') },
  poison: { floor: g('tiles', 'hall'), mat: g('carpet', 'aisle') },
  fighting: { floor: g('paving', 'hall'), mat: g('carpet') },
  dark: { floor: g('tiles', 'dim'), mat: g('carpet', 'aisle') },
  doubles: { floor: g('tiles', 'wet'), mat: g('carpet') },
  fire: { floor: g('tiles', 'ember'), mat: g('carpet', 'aisle') },
};

const HALLS: Record<string, MaterialSpec> = {};
for (const theme of HALL_THEMES) {
  HALLS[`hall-wall-${theme}`] = m('hall-wall');
  HALLS[`hall-floor-${theme}`] = HALL_FLOORS[theme].floor;
  HALLS[`hall-mat-${theme}`] = HALL_FLOORS[theme].mat;
  HALLS[`hall-pillar-${theme}`] = regional('girder');
}

/** Tile key → material, used before the shared table for areas of this region. */
export const OVERRIDES: Readonly<Record<string, MaterialSpec>> = {
  // Industry.
  smokestack: regional('stack'),
  crane: regional('crane'),
  'steam-vent': regional('steampipe'),
  'ore-heap': regional('ore', { cluster: regional('ore-bed') }),
  // Rock is slag here; a 2 × 2 block still becomes an outcrop.
  rock: regional('slag', { cluster: m('cliff') }),
  // The metro platform is dressed stone, not boards.
  platform: g('paving', 'plaza'),
  // Hall interiors.
  ...HALLS,
};
