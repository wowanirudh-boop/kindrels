/**
 * Where the Canopy Ruins' trainers stand in the region's progression (track T24): the intended
 * walk from the gate, with each step's story window (per mille of the region's story, which
 * chooses NPC evolution stages) and level window (per mille of the region's band, which chooses
 * levels). The validators check every trainer against its area's windows, and the region sim
 * walks this order at k = 0 and k = 7.
 *
 * The order follows the world (`region.ts`, `NOTES.md`): the first hall is Rootfall's, taken
 * after the first forest route; the sixth is Caldera Rim's, before the lava tubes and Sunspire.
 */
import type { RelLevel } from '../../../../src/contracts/bands';

export interface WalkStep {
  areaId: string;
  /** Story positions of trainers met here, per mille. */
  story: readonly [number, number];
  /** Band positions of trainers met here (their `relLevel` lies inside), per mille. */
  levels: RelLevel;
  /** Set for a hall step: the hall's place in story order (1–6). */
  hall?: number;
}

export const CANOPY_WALK: readonly WalkStep[] = [
  { areaId: 'rootfall', story: [0, 120], levels: [50, 100] },
  { areaId: 'fernroot-trail', story: [40, 140], levels: [60, 120] },
  { areaId: 'rootfall-hall', story: [80, 120], levels: [60, 160], hall: 1 },
  { areaId: 'broadgrass-savanna', story: [120, 220], levels: [90, 150] },
  { areaId: 'lianaway', story: [180, 260], levels: [120, 200] },
  { areaId: 'pyramid-hall', story: [220, 260], levels: [140, 250], hall: 2 },
  { areaId: 'highbough', story: [260, 380], levels: [170, 260] },
  { areaId: 'highbough-hall', story: [330, 370], levels: [220, 330], hall: 3 },
  { areaId: 'aqueduct-run', story: [360, 460], levels: [200, 280] },
  { areaId: 'reefmouth', story: [420, 520], levels: [240, 310] },
  { areaId: 'reefmouth-hall', story: [480, 520], levels: [300, 410], hall: 4 },
  { areaId: 'reef-shallows', story: [480, 580], levels: [260, 340] },
  { areaId: 'river-caves', story: [540, 640], levels: [300, 390] },
  { areaId: 'scrubreach', story: [560, 660], levels: [340, 430] },
  { areaId: 'sinkward', story: [620, 720], levels: [380, 450] },
  { areaId: 'sinkward-hall', story: [680, 720], levels: [400, 520], hall: 5 },
  { areaId: 'great-sinkhole', story: [650, 780], levels: [400, 550] },
  { areaId: 'frostcap-ascent', story: [720, 830], levels: [460, 570] },
  { areaId: 'caldera-rim', story: [800, 880], levels: [540, 630] },
  { areaId: 'caldera-hall', story: [840, 880], levels: [580, 710], hall: 6 },
  { areaId: 'lava-tubes', story: [840, 920], levels: [580, 670] },
  { areaId: 'sunspire', story: [900, 1000], levels: [800, 1000] },
];
