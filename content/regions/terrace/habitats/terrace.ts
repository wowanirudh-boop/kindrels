/**
 * Habitats of the Terrace Highlands (world-regions draft §3.3–3.4; tracks R2 and T24).
 *
 * Wild tables bound to the real catalog (`./catalog.ts`): every slot is a form the plan binds
 * to this region whose `obtain` includes `wild`, placed in a habitat of a climate its family
 * brief lists (forms whose brief marks them underground go to the cellar and ice-cave
 * galleries where the climate allows). Every wild-obtainable catalog form has at least one
 * slot; evolved forms are obtained by evolution and legendaries by their story encounters, so
 * neither spawns here. `tests/sim/regions/terrace/` checks all of this.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). The region rises from
 * Barley Terraces [40, 120] to Glacier Lake [460, 540]. The habitat shapes, methods and level
 * positions are track R2's; T24 changed only the forms and their weights.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';
import { TERRACE_CATALOG } from './catalog';

/** Level placement per habitat (per mille of the band). */
export const TERRACE_LEVELS = {
  barley: [40, 120],
  meadow: [60, 140],
  shingle: [80, 160],
  harbour: [100, 180],
  ridge: [140, 220],
  cloudwood: [200, 280],
  cellars: [220, 300],
  icefall: [280, 360],
  lakeShore: [320, 400],
  cinder: [340, 420],
  iceCaves: [360, 440],
  plateau: [400, 480],
  dunes: [420, 500],
  glacier: [460, 540],
} as const satisfies Record<string, RelLevel>;

export const TERRACE_HABITAT_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (wild tables bound to the catalog plan)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

const slot = (
  formId: string,
  weight: number,
  relLevel: RelLevel,
  extra: Partial<Omit<HabitatSlot, 'formId' | 'weight' | 'relLevel'>> = {},
): HabitatSlot => ({ formId: formId as FormId, weight, relLevel, rarity: 'common', ...extra });
const rare = { rarity: 'rare' } as const;
const night = { periods: ['evening', 'night'] } as Pick<HabitatSlot, 'periods'>;

const region: RegionId = 'terrace';
const L = TERRACE_LEVELS;

export const TERRACE_HABITATS: readonly HabitatDef[] = [
  // ---- plains: the valley terraces and the ridge ----------------------------------------
  {
    id: 'barley-grass' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'barley terraces',
    underground: false,
    method: 'walk',
    slots: [
      slot('fodderpip', 30, L.barley), // normal
      slot('furlcoil', 25, L.barley), // grass
      slot('ryefawn', 20, L.barley), // grass
      slot('fenstilt', 20, L.barley), // normal
      slot('dynaflit', 15, L.barley), // bug, electric
      slot('fieldbore', 12, L.barley), // terra
      slot('dawnsprig', 10, L.barley), // grass, water
      slot('fanemoth', 5, L.barley, rare), // light
    ],
  },
  {
    id: 'barley-lower-meadow' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'lower terrace meadow',
    underground: false,
    method: 'walk',
    slots: [
      slot('dukehop', 20, L.meadow), // fighting, electric
      slot('folihop', 20, L.meadow), // air, grass
      slot('cablefry', 18, L.meadow), // electric
      slot('drumspade', 15, L.meadow), // terra, grass
      slot('cloakit', 15, L.meadow, night), // ghost
      slot('dimnook', 12, L.meadow, { periods: ['night'] }), // dark, normal
      slot('torchkin', 12, L.meadow), // fire
      slot('eonfern', 10, L.meadow), // grass, terra
      slot('zincoil', 8, L.meadow), // bug, metal
      slot('illumite', 6, L.meadow, rare), // light
    ],
  },
  {
    id: 'ridge-flags' as HabitatId,
    regionId: region,
    climate: 'plains',
    biome: 'prayer-flag ridge',
    underground: false,
    method: 'walk',
    slots: [
      slot('dingwhelk', 20, L.ridge), // metal
      slot('dauntfang', 15, L.ridge), // dragon
      slot('dashember', 15, L.ridge), // fire, fighting
      slot('draftkite', 15, L.ridge, { weather: ['wind'] }), // dragon
      slot('rivglim', 12, L.ridge), // metal, light
      slot('tombcarp', 4, L.ridge, { ...night, ...rare }), // ghost (v0.78: a rare early find, at most 5%)
      slot('threnwhelp', 6, L.ridge, rare), // dragon, ghost
      slot('cuspecter', 4, L.ridge, rare), // metal, ghost (v0.78: a rare early find, at most 5%)
    ],
  },
  // ---- coast: the escarpment shingle and the harbour -------------------------------------
  {
    id: 'aqueduct-shingle' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'escarpment shingle',
    underground: false,
    method: 'walk',
    slots: [
      slot('dockpinch', 25, L.shingle), // metal, water
      // Track WD-COUNTERS: uncommon (was 20). It walls the fire starter, and the terraces have
      // no later coast walking habitat to move it to.
      slot('cobblecalf', 12, L.shingle, { rarity: 'uncommon' }), // rock
      slot('tarnewtle', 15, L.shingle), // poison, dark
      slot('clackpip', 15, L.shingle), // metal, astra
      slot('cowlwhip', 15, L.shingle, night), // dark
      slot('oakshoot', 12, L.shingle), // grass, metal
      slot('axomere', 10, L.shingle), // psychic
      slot('aurapuff', 5, L.shingle, rare), // light
    ],
  },
  {
    id: 'harbour-water' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'harbour water',
    underground: false,
    method: 'water',
    slots: [
      slot('ebbpinch', 35, L.harbour), // water
      slot('tinsbill', 25, L.harbour), // light, electric
      slot('dockpinch', 20, L.harbour), // metal, water
      slot('nettlepuff', 10, L.harbour), // air, poison
      slot('lampip', 6, L.harbour, rare), // light
    ],
  },
  // ---- forest: the cloud forest ------------------------------------------------------------
  {
    id: 'cloudwood-ferns' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'cloud-forest ferns',
    underground: false,
    method: 'walk',
    slots: [
      slot('dreylift', 25, L.cloudwood), // air
      slot('xylonip', 22, L.cloudwood), // bug
      slot('nookfern', 20, L.cloudwood), // grass
      slot('flitglow', 18, L.cloudwood), // light, air
      slot('charlug', 15, L.cloudwood), // normal, fire
      slot('orbwade', 12, L.cloudwood, night), // astra
      slot('frostbur', 12, L.cloudwood), // grass, ice
      slot('lampip', 15, L.cloudwood), // light: birch woods at dusk
      slot('oldbrowse', 5, L.cloudwood, rare), // normal, dragon
    ],
  },
  // ---- hot: the geothermal gorge -------------------------------------------------------------
  {
    id: 'cinder-embers' as HabitatId,
    regionId: region,
    climate: 'hot',
    biome: 'ember scrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('dazfume', 30, L.cinder), // fire, poison
      slot('roastork', 25, L.cinder), // fire
      slot('ignitad', 20, L.cinder), // psychic, fire
      slot('impkin', 15, L.cinder), // normal
      slot('fumarax', 5, L.cinder, rare), // dragon, fire
    ],
  },
  // ---- arid: the rain-shadow plateau -----------------------------------------------------------
  {
    id: 'dustwind-scrub' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'plateau scrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('tuffcub', 25, L.plateau), // rock
      slot('itchspin', 25, L.plateau), // poison
      slot('ferrumble', 20, L.plateau), // metal
      slot('rockpika', 20, L.plateau), // rock
      slot('humdrom', 12, L.plateau), // psychic
      slot('firnfinch', 10, L.plateau), // ice, air
    ],
  },
  {
    id: 'dustwind-dunes' as HabitatId,
    regionId: region,
    climate: 'arid',
    biome: 'deep-sand dunes',
    underground: false,
    method: 'walk',
    slots: [
      slot('jotquoll', 30, L.dunes), // astra, terra
      slot('lycespin', 20, L.dunes), // bug
      slot('tuffcub', 15, L.dunes), // rock
      slot('hauntmite', 15, L.dunes, night), // ghost, light
      slot('jaspling', 8, L.dunes, rare), // dragon
    ],
  },
  // ---- cold: the pass and the glacier lake -----------------------------------------------------
  {
    id: 'icefall-snow' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'icefall snow fields',
    underground: false,
    method: 'walk',
    slots: [
      slot('hoarsprig', 25, L.icefall), // ice
      slot('denrime', 20, L.icefall), // ice, rock
      slot('delfkid', 20, L.icefall), // rock
      slot('firnfinch', 20, L.icefall), // ice, air
      slot('draftkite', 15, L.icefall), // dragon
      slot('chillcurl', 15, L.icefall), // bug, ice
      slot('dartmite', 25, L.icefall), // bug, metal: the high pass
      slot('fissurefang', 5, L.icefall, rare), // rock, dragon
    ],
  },
  {
    id: 'lake-shore' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'glacier lake shore',
    underground: false,
    method: 'walk',
    slots: [
      slot('dipotter', 25, L.lakeShore), // water
      slot('fossipinch', 20, L.lakeShore), // rock
      slot('loamsnout', 20, L.lakeShore), // terra
      slot('dunlurk', 15, L.lakeShore), // rock, terra
      slot('leamling', 15, L.lakeShore), // light
      slot('icequill', 15, L.lakeShore), // poison, ice
      slot('irnscute', 12, L.lakeShore), // metal, dark
      slot('inkwisp', 12, L.lakeShore, { periods: ['night'] }), // ghost
      slot('fellstride', 10, L.lakeShore), // normal
      slot('nettlepuff', 8, L.lakeShore), // air, poison
      slot('tuskpup', 15, L.lakeShore), // rock: river stone banks
    ],
  },
  {
    id: 'glacier-water' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'glacier lake',
    underground: false,
    method: 'water',
    slots: [
      slot('dipotter', 35, L.glacier), // water
      slot('ebbpinch', 30, L.glacier), // water
      slot('icequill', 15, L.glacier), // poison, ice
      slot('lampip', 6, L.glacier, rare), // light
    ],
  },
  // ---- underground ---------------------------------------------------------------------------------
  {
    id: 'cellar-galleries' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'monastery cellar galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('impkin', 30, L.cellars), // normal
      slot('elmsprig', 25, L.cellars), // grass
      slot('jinxnip', 25, L.cellars), // ghost
      slot('asterfist', 5, L.cellars, rare), // fighting, astra
      // Moved from the cloudwood (v0.77: no never-evolving final form before the third hall).
      slot('fifecada', 10, L.cellars), // bug
      slot('lockantler', 8, L.cellars), // metal
      slot('ridgetusk', 8, L.cellars), // terra, fighting
    ],
  },
  {
    id: 'cellar-dig' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'monastery dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('elmsprig', 45, L.cellars), // grass: burrows
      slot('impkin', 30, L.cellars), // normal
      slot('asterfist', 6, L.cellars, rare), // fighting, astra
    ],
  },
  {
    id: 'ice-caves-galleries' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'ice cave galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('drippoda', 30, L.iceCaves), // poison, ice
      slot('asterfist', 5, L.iceCaves, rare), // fighting, astra
    ],
  },
  {
    id: 'ice-caves-dig' as HabitatId,
    regionId: region,
    climate: 'cold',
    biome: 'ice cave dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('drippoda', 30, L.iceCaves), // poison, ice: frozen grottoes
      slot('asterfist', 6, L.iceCaves, rare), // fighting, astra: cavern burrows
    ],
  },
];

/** The region's catalog, for the validators (`./catalog.ts`, copied from the plan). */
export const TERRACE_HABITAT_CATALOG: RegionCatalog = TERRACE_CATALOG;
