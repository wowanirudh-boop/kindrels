/**
 * Habitats of the Iron Capital (world-regions draft §3.3–3.4).
 *
 * STAND-INS: every form is a `standin-iron-*` placeholder (see `stand-ins.ts`); the real
 * families replace them one for one when the catalog exists. Evolved and legendary-adjacent
 * forms are rare or very rare.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). Iron Capital is the
 * second advanced region (k = 6 on a first visit: band 250–325). The routes climb from the
 * first placement `[40, 110]` (Smelter Road) to `[340, 420]` (Frostline Pass); the underground
 * sits above the routes that lead to it.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { HabitatId, RegionId } from '../../../../src/contracts/ids';
import type {
  Climate,
  HabitatDef,
  HabitatMethod,
  HabitatSlot,
  Period,
  RegionCatalog,
} from '../../../../src/contracts/world';
import { IRON_STAND_IN_FORMS, type StandInName, standInId } from './stand-ins';

/** Level placement per habitat (per mille of the band). */
export const IRON_CAPITAL_LEVELS = {
  smelterRoad: [40, 110],
  harvestLane: [60, 130],
  depotRow: [90, 160],
  canal: [110, 180],
  slagfield: [140, 210],
  quarryTrack: [180, 250],
  metro: [200, 270],
  tideway: [230, 300],
  sawmill: [270, 340],
  mines: [300, 380],
  frostline: [340, 420],
  bunker: [380, 460],
} as const satisfies Record<string, RelLevel>;

const region: RegionId = 'iron-capital';
const L = IRON_CAPITAL_LEVELS;

type Extra = Partial<Pick<HabitatSlot, 'periods' | 'weather'>>;
const slot = (
  name: StandInName,
  weight: number,
  relLevel: RelLevel,
  rarity: HabitatSlot['rarity'] = 'common',
  extra: Extra = {},
): HabitatSlot => ({ formId: standInId(name), weight, relLevel, rarity, ...extra });

const habitat = (
  id: string,
  climate: Climate,
  biome: string,
  method: HabitatMethod,
  underground: boolean,
  slots: HabitatSlot[],
): HabitatDef => ({ id: id as HabitatId, regionId: region, climate, biome, underground, method, slots });

const NIGHT: Period[] = ['evening', 'night'];

export const IRON_CAPITAL_HABITATS: readonly HabitatDef[] = [
  // Hot: the geothermal field.
  habitat('smelter-ash', 'hot', 'ash flats', 'walk', false, [
    slot('kilnpup', 35, L.smelterRoad),
    slot('ashmoth', 25, L.smelterRoad),
    slot('slagmole', 20, L.smelterRoad),
    slot('tallymouse', 20, L.smelterRoad),
    slot('emberrivet', 6, L.smelterRoad, 'rare'),
  ]),
  habitat('slagfield-ash', 'hot', 'slag fields under the smokestacks', 'walk', false, [
    slot('emberrivet', 30, L.slagfield),
    slot('slagmole', 25, L.slagfield),
    slot('soothawk', 20, L.slagfield),
    slot('sootcat', 20, L.slagfield, 'common', { periods: NIGHT }),
    slot('ironrat', 15, L.slagfield),
    slot('slagwyrm', 3, L.slagfield, 'very-rare'),
  ]),
  // Cold: the northern mountains.
  habitat('depot-snowbank', 'cold', 'snowbanks by the depots', 'walk', false, [
    slot('rimehare', 35, L.depotRow),
    slot('haulmule', 25, L.depotRow),
    slot('clockowl', 20, L.depotRow),
    slot('lampfly', 15, L.depotRow),
    slot('knucklehen', 15, L.depotRow),
    slot('snowjack', 5, L.depotRow, 'rare'),
  ]),
  habitat('frostline-drift', 'cold', 'high snow drifts', 'walk', false, [
    slot('snowjack', 30, L.frostline),
    slot('rimehare', 20, L.frostline),
    slot('anvilbear', 15, L.frostline),
    slot('geodeling', 15, L.frostline),
    slot('gearmask', 10, L.frostline, 'common', { periods: ['night'] }),
    slot('beaconmoth', 10, L.frostline),
    slot('boilerdrake', 3, L.frostline, 'very-rare'),
  ]),
  habitat('frostline-tarn', 'cold', 'frozen tarn', 'water', false, [
    slot('tarnotter', 40, L.frostline),
    slot('canalnewt', 30, L.frostline),
    slot('dockeel', 20, L.frostline, 'uncommon'),
  ]),
  // Plains: the farmland.
  habitat('harvest-meadow', 'plains', 'farm meadows', 'walk', false, [
    slot('loamsprig', 30, L.harvestLane),
    slot('cornwren', 25, L.harvestLane),
    slot('voltmite', 20, L.harvestLane),
    slot('threshgnat', 15, L.harvestLane),
    slot('hoistcub', 12, L.harvestLane),
    slot('ledgerseer', 8, L.harvestLane, 'rare'),
  ]),
  // Arid: the quarry desert.
  habitat('quarry-scrub', 'arid', 'quarry scrub', 'walk', false, [
    slot('pitmole', 30, L.quarryTrack),
    slot('dustweevil', 25, L.quarryTrack),
    slot('flintram', 20, L.quarryTrack),
    slot('shaleback', 15, L.quarryTrack),
    slot('gallowrat', 10, L.quarryTrack, 'common', { periods: NIGHT }),
    slot('shardling', 4, L.quarryTrack, 'very-rare'),
  ]),
  // Coast: the port.
  habitat('canal-basin', 'coast', 'canal basin', 'water', false, [
    slot('canalnewt', 35, L.canal),
    slot('dockeel', 25, L.canal),
    slot('tidepipe', 20, L.canal),
    slot('mudgill', 15, L.canal),
  ]),
  habitat('tideway-flats', 'coast', 'tidal sandbars', 'walk', false, [
    slot('mossgrub', 30, L.tideway),
    slot('cablefinch', 25, L.tideway),
    slot('beaconmoth', 20, L.tideway),
    slot('slimecoil', 15, L.tideway),
    slot('fumebat', 5, L.tideway, 'rare', { periods: NIGHT }),
  ]),
  habitat('tideway-channel', 'coast', 'open channel', 'water', false, [
    slot('dockeel', 30, L.tideway),
    slot('tidepipe', 25, L.tideway),
    slot('mudgill', 25, L.tideway),
    slot('smokekite', 8, L.tideway, 'rare', { weather: ['storm', 'fog'] }),
  ]),
  // Forest: the logging forest.
  habitat('sawmill-fern', 'forest', 'fern thickets', 'walk', false, [
    slot('fernbat', 25, L.sawmill, 'common', { periods: NIGHT }),
    slot('gasbloom', 22, L.sawmill),
    slot('mossgrub', 20, L.sawmill),
    slot('chimneywisp', 15, L.sawmill, 'common', { periods: ['night'] }),
    slot('threshgnat', 10, L.sawmill),
    slot('knucklehen', 10, L.sawmill),
  ]),
  // Underground.
  habitat('mines-galleries', 'arid', 'mine galleries', 'walk', true, [
    slot('ironrat', 30, L.mines),
    slot('boltsnail', 25, L.mines),
    slot('anvilbear', 15, L.mines),
    slot('geodeling', 15, L.mines),
    slot('pitmole', 15, L.mines),
  ]),
  habitat('mines-dig', 'arid', 'mine dig chamber', 'dig', true, [
    slot('pitmole', 30, L.mines),
    slot('dustweevil', 25, L.mines),
    slot('shaleback', 20, L.mines),
    slot('shardling', 5, L.mines, 'very-rare'),
  ]),
  habitat('metro-tunnel', 'hot', 'metro tunnel', 'walk', true, [
    slot('dynamole', 30, L.metro),
    slot('voltmite', 25, L.metro),
    slot('gearmask', 15, L.metro),
    slot('sootcat', 15, L.metro),
  ]),
  habitat('metro-dig', 'hot', 'metro dig chamber', 'dig', true, [
    slot('rivetbeetle', 30, L.metro),
    slot('dynamole', 25, L.metro),
    slot('sootcat', 25, L.metro),
  ]),
  habitat('bunker-halls', 'cold', 'bunker barracks', 'walk', true, [
    slot('gearmask', 25, L.bunker),
    slot('gallowrat', 25, L.bunker),
    slot('knucklehen', 20, L.bunker),
    slot('ledgerseer', 15, L.bunker),
    slot('slimecoil', 15, L.bunker),
  ]),
  habitat('bunker-dig', 'cold', 'bunker vault', 'dig', true, [
    slot('shaleback', 30, L.bunker),
    slot('flintram', 25, L.bunker),
    slot('shardling', 5, L.bunker, 'very-rare'),
  ]),
];

/** A stand-in catalog for the validators: the forms the region spawns. */
export const IRON_CAPITAL_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...IRON_STAND_IN_FORMS.keys()].filter((id) =>
    IRON_CAPITAL_HABITATS.some((h) => h.slots.some((s) => s.formId === id)),
  ),
};
