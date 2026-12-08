/**
 * Where each Starwell area sits in the region's story and band (track T24). The trainers placed
 * in an area take their story position (which picks NPC evolution stages, design document §10
 * rule 1) and band position (levels, trainers-competition draft §3.1) from these windows, and
 * the validators check that they do.
 *
 * The walking order follows R3's layout (`NOTES.md`): the first ring on foot from Oasis Rest
 * (dunes, steppe, salt lake, the canyon floor, the forest's west bank, the tomb antechamber),
 * then the Reed Skiff ring (the coast, Fogwharf), then the Grapple Line ring (the lava fields,
 * the crater, the range, Starwell and its vault). Trainer band positions sit a little above the
 * area's wild levels (`habitats/wild.ts`) and below the next hall master's.
 *
 * The hall story order (`STARWELL_HALL_ORDER`) is the order `RegionDef.hallIds` should list:
 * the three halls of the first ring, then Fogwharf, Ember and, last, the Starwell Dome.
 */
import type { RelLevel } from '../../../../src/contracts/bands';

export interface AreaProgress {
  /** Story positions of the area's trainers, per mille, inclusive. */
  story: readonly [number, number];
  /** Band positions of the area's trainers (ace), per mille, inclusive. */
  band: RelLevel;
}

/** Field areas (towns, routes, underground) in walking order. */
export const STARWELL_AREA_PROGRESS = {
  'oasis-rest': { story: [20, 80], band: [60, 120] },
  'glass-dunes': { story: [30, 100], band: [80, 150] },
  'steppe-road': { story: [50, 130], band: [100, 170] },
  canyonmouth: { story: [80, 160], band: [120, 190] },
  'salt-lake-shore': { story: [160, 260], band: [180, 260] },
  'gallery-forest': { story: [200, 300], band: [200, 300] },
  grassreach: { story: [180, 280], band: [200, 280] },
  'slot-canyon': { story: [220, 320], band: [240, 320] },
  'sun-tombs': { story: [300, 400], band: [290, 380] },
  'fog-coast': { story: [440, 520], band: [400, 480] },
  fogwharf: { story: [460, 540], band: [420, 490] },
  'ember-fields': { story: [580, 680], band: [500, 590] },
  'crater-core': { story: [620, 700], band: [530, 590] },
  'observatory-range': { story: [700, 780], band: [580, 650] },
  starwell: { story: [760, 820], band: [600, 670] },
  'starfall-vault': { story: [780, 840], band: [620, 680] },
} as const satisfies Record<string, AreaProgress>;

export type StarwellFieldArea = keyof typeof STARWELL_AREA_PROGRESS;

/** The six halls in story order: interior area, story position and the master's band position. */
export const STARWELL_HALL_ORDER = [
  // PERFBAL: 240–260 → 200–220, in line with the other regions' first halls. With Starwell's own
  // starters the naive player won it within 2 tries in 62% of runs (target 87–100%); now 92%.
  { hall: 'canyonmouth', area: 'canyonmouth-hall', story: 150, band: [200, 220] },
  { hall: 'grassreach', area: 'grassreach-hall', story: 280, band: [330, 350] },
  { hall: 'nightwatch', area: 'nightwatch-hall', story: 420, band: [420, 440] },
  { hall: 'fogwharf', area: 'fogwharf-hall', story: 560, band: [510, 530] },
  { hall: 'ember', area: 'ember-hall', story: 700, band: [600, 620] },
  { hall: 'starwell', area: 'starwell-hall', story: 830, band: [690, 710] },
] as const satisfies readonly { hall: string; area: string; story: number; band: RelLevel }[];

/** The championship's story position (the engine's `CHAMPIONSHIP_STORY_POS`, 900). */
export const STARWELL_CHAMPIONSHIP_STORY = 900;
