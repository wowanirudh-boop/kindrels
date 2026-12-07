/**
 * The Tidewater pacing plan (track T24): the halls in story order, and per area the story
 * window (per mille of the region's story) and the band window (per mille of the level band) a
 * trainer standing there sits in. Story position picks NPC evolution stages (design document
 * §10 rule 1); band position picks levels, relative to the band the region was entered at.
 *
 * The order follows the habitat levels (`TIDEWATER_LEVELS`) and the travel items: the hub and
 * the flats first, then the floodplain and Upriver Mill on foot, the mangrove, maze and market
 * by skiff, Eveningtide, the cellars, the dunes and Saltreach, the headwaters with the grapple
 * line, Cinderfen last, and the championship at Delta Crown. Players may go another way; the
 * levels stay where the plan puts them.
 */
import type { RelLevel } from '../../../../src/contracts/bands';

export interface AreaPlan {
  /** Story positions of trainers here, per mille. */
  story: RelLevel;
  /** Band positions of trainers here, per mille. */
  level: RelLevel;
}

/** The six halls in story order: hall id, building area, story position, master band position. */
export const TIDEWATER_HALL_ORDER = [
  { hallId: 'tidewater-hall-stiltmoor', areaId: 'stiltmoor-hall', story: 100, master: [220, 240] },
  { hallId: 'tidewater-hall-upriver-mill', areaId: 'upriver-mill-hall', story: 250, master: [320, 340] },
  { hallId: 'tidewater-hall-lantern-market', areaId: 'lantern-market-hall', story: 400, master: [420, 440] },
  { hallId: 'tidewater-hall-saltreach', areaId: 'saltreach-hall', story: 550, master: [520, 540] },
  { hallId: 'tidewater-hall-headwater', areaId: 'headwater-hall', story: 700, master: [620, 640] },
  { hallId: 'tidewater-hall-cinderfen', areaId: 'cinderfen-hall', story: 800, master: [720, 740] },
] as const satisfies readonly { hallId: string; areaId: string; story: number; master: RelLevel }[];

/** Story and band windows per area. Halls: the hall's own story position, juniors below the master. */
export const TIDEWATER_AREA_PLAN: Readonly<Record<string, AreaPlan>> = {
  stiltmoor: { story: [0, 150], level: [60, 140] },
  'glasswater-flats': { story: [0, 150], level: [60, 160] },
  'stiltmoor-hall': { story: [100, 100], level: [150, 240] },
  'ricegrass-floodplain': { story: [100, 300], level: [150, 260] },
  'rootwater-mangrove': { story: [100, 300], level: [150, 260] },
  'upriver-mill': { story: [150, 300], level: [200, 280] },
  'upriver-mill-hall': { story: [250, 250], level: [260, 340] },
  'drowned-catacombs': { story: [150, 500], level: [200, 380] },
  'eveningtide-flats': { story: [250, 750], level: [250, 620] },
  'fogreed-maze': { story: [250, 450], level: [280, 380] },
  'lantern-market': { story: [300, 450], level: [300, 400] },
  'lantern-market-hall': { story: [400, 400], level: [360, 440] },
  'customs-cellars': { story: [300, 600], level: [320, 420] },
  'leeward-dunes': { story: [400, 650], level: [380, 480] },
  saltreach: { story: [450, 600], level: [420, 500] },
  'saltreach-hall': { story: [550, 550], level: [460, 540] },
  'headwater-pass': { story: [550, 750], level: [480, 580] },
  'headwater-hall': { story: [700, 700], level: [560, 640] },
  cinderfen: { story: [650, 850], level: [560, 660] },
  'steamvent-tubes': { story: [700, 900], level: [620, 700] },
  'cinderfen-hall': { story: [800, 800], level: [650, 740] },
  'delta-crown': { story: [800, 1000], level: [720, 820] },
};
