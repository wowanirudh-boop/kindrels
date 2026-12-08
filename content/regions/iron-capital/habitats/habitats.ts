/**
 * Habitats of the Iron Capital (world-regions draft §3.3–3.4; tracks R7 and T24).
 *
 * Every slot is a real catalog form of the region (`catalog.ts`), and every wild form of the
 * catalog spawns in at least one habitat. A slot's habitat climate is one its family brief lists
 * (`FamilyData.habitats`): the briefs put most of the city's Kindrels (foundries, rooftops,
 * sewers, bunkers) in the plains climate, so the two city undergrounds, the metro tunnel and the
 * bunker barracks, are plains habitats, while the metro dig chamber stays on the geothermal heat.
 * An underground habitat spawns only forms whose brief lives underground; the city's surface
 * Kindrels (chimneys, foundry yards, towers) spawn on the plains meadow.
 * Single-stage forms of 470+ base total and the region's late arrivals are rare or very rare.
 * The five legendary forms are not wild: they come from story or event encounters.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). Iron Capital is the
 * second advanced region (k = 6 on a first visit: band 255–325). The routes climb from the
 * first placement `[40, 110]` (Smelter Road) to `[340, 420]` (Frostline Pass); the underground
 * sits above the routes that lead to it.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type {
  Climate,
  HabitatDef,
  HabitatMethod,
  HabitatSlot,
  Period,
} from '../../../../src/contracts/world';

export const IRON_CAPITAL_HABITAT_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (wild tables bound to the catalog; levels from R7)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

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
  form: string,
  weight: number,
  relLevel: RelLevel,
  rarity: HabitatSlot['rarity'] = 'common',
  extra: Extra = {},
): HabitatSlot => ({ formId: form as FormId, weight, relLevel, rarity, ...extra });

const habitat = (
  id: string,
  climate: Climate,
  biome: string,
  method: HabitatMethod,
  underground: boolean,
  slots: HabitatSlot[],
): HabitatDef => ({ id: id as HabitatId, regionId: region, climate, biome, underground, method, slots });

const NIGHT: Period[] = ['evening', 'night'];
const EVENING: Period[] = ['evening'];

export const IRON_CAPITAL_HABITATS: readonly HabitatDef[] = [
  // Hot: the geothermal field.
  // Track WD-COUNTERS: the fire forms of the two ash fields wall the grass starter (they resist
  // grass and ice and burn it). Iron Capital has no later hot habitat, so they stay, uncommon,
  // below 15% of encounters each; Impkin (normal) carries the fields.
  habitat('smelter-ash', 'hot', 'ash flats', 'walk', false, [
    slot('impkin', 40, L.smelterRoad),
    slot('ignitad', 7, L.smelterRoad, 'uncommon'),
    slot('speckshell', 10, L.smelterRoad, 'uncommon', { periods: NIGHT }),
    slot('tektibun', 6, L.smelterRoad, 'rare'),
  ]),
  habitat('slagfield-ash', 'hot', 'slag fields under the smokestacks', 'walk', false, [
    slot('tektibun', 8, L.slagfield, 'uncommon'),
    slot('ignitad', 8, L.slagfield, 'uncommon'),
    slot('impkin', 40, L.slagfield),
    slot('speckshell', 8, L.slagfield, 'uncommon', { periods: NIGHT }),
    slot('lodestride', 2, L.slagfield, 'very-rare'),
  ]),
  // Cold: the northern mountains.
  habitat('depot-snowbank', 'cold', 'snowbanks by the depots', 'walk', false, [
    slot('twillow', 30, L.depotRow),
    slot('loamsnout', 25, L.depotRow),
    slot('tizzfly', 20, L.depotRow),
    slot('logcub', 15, L.depotRow),
    slot('twigjab', 25, L.depotRow),
    slot('ulubell', 10, L.depotRow),
    slot('lampip', 12, L.depotRow, 'common', { periods: NIGHT }),
    slot('nivisnout', 3, L.depotRow, 'rare'),
  ]),
  habitat('frostline-drift', 'cold', 'high snow drifts', 'walk', false, [
    slot('jamkit', 25, L.frostline),
    slot('twillow', 20, L.frostline),
    slot('lithgaze', 20, L.frostline),
    slot('nettlepuff', 10, L.frostline),
    slot('logcub', 10, L.frostline),
    slot('lycespin', 10, L.frostline),
    slot('asterfist', 3, L.frostline, 'very-rare'),
    slot('thrasaur', 3, L.frostline, 'very-rare'),
    slot('lodestride', 2, L.frostline, 'very-rare', { periods: ['night'] }),
  ]),
  habitat('frostline-tarn', 'cold', 'frozen tarn', 'water', false, [
    slot('ebbpinch', 35, L.frostline),
    slot('tuskpup', 30, L.frostline),
    slot('lunspur', 25, L.frostline, 'uncommon'),
    slot('jamkit', 10, L.frostline),
  ]),
  // Plains: the farmland, and the city's underground (the briefs' city Kindrels are plains).
  habitat('harvest-meadow', 'plains', 'farm meadows', 'walk', false, [
    slot('sedgejab', 22, L.harvestLane),
    slot('snugcheek', 18, L.harvestLane),
    slot('seedgaze', 15, L.harvestLane),
    slot('fieldbore', 15, L.harvestLane),
    slot('ryefawn', 15, L.harvestLane),
    slot('rushpip', 15, L.harvestLane),
    slot('furlcoil', 15, L.harvestLane),
    slot('folihop', 12, L.harvestLane),
    slot('fenstilt', 12, L.harvestLane),
    slot('lycespin', 15, L.harvestLane),
    slot('sparkflue', 12, L.harvestLane),
    slot('eonfern', 10, L.harvestLane),
    slot('tongpinch', 10, L.harvestLane),
    slot('charlug', 10, L.harvestLane),
    slot('torchkin', 10, L.harvestLane),
    slot('scaldwade', 8, L.harvestLane, 'uncommon'),
    slot('rivglim', 8, L.harvestLane, 'uncommon'),
    slot('sunpray', 12, L.harvestLane, 'uncommon', { periods: EVENING }),
    slot('spurbrawl', 3, L.harvestLane, 'rare'),
    slot('eavehang', 3, L.harvestLane, 'rare'),
    slot('thatchgeck', 3, L.harvestLane, 'rare'),
    slot('tapermoth', 3, L.harvestLane, 'rare', { periods: ['night'] }),
    slot('tombcarp', 3, L.harvestLane, 'rare', { periods: ['night'] }),
    slot('ridgetusk', 2, L.harvestLane, 'very-rare'),
    // City Kindrels of the plains that live above ground (foundries, rooftops, towers).
    slot('smudgelid', 20, L.harvestLane),
    slot('sootflit', 20, L.harvestLane),
    slot('tenebrit', 15, L.harvestLane),
    slot('scrapmutt', 15, L.harvestLane),
    slot('slinkpaw', 15, L.harvestLane),
    slot('threnwhelp', 6, L.harvestLane, 'rare'),
    slot('turrivet', 3, L.harvestLane, 'very-rare'),
    slot('trellshade', 3, L.harvestLane, 'very-rare'),
  ]),
  // Arid: the quarry desert.
  // Track WD-COUNTERS: Tuffcub (rock) and Jotquoll (astra/terra) wall the fire starter, so they
  // moved down into the mine galleries; Lycespin (bug), from the harvest lane, fills the scrub.
  habitat('quarry-scrub', 'arid', 'quarry scrub', 'walk', false, [
    slot('rubbun', 30, L.quarryTrack),
    slot('lycespin', 20, L.quarryTrack),
    slot('jetwisp', 15, L.quarryTrack),
    slot('jaspling', 8, L.quarryTrack, 'uncommon', { periods: NIGHT }),
    slot('conduray', 3, L.quarryTrack, 'very-rare', { weather: ['storm', 'sandstorm'] }),
  ]),
  // Coast: the port.
  habitat('canal-basin', 'coast', 'canal basin', 'water', false, [
    slot('shoalgill', 30, L.canal),
    slot('tarnewtle', 25, L.canal),
    slot('nimbdip', 15, L.canal),
    slot('orbwade', 12, L.canal),
    slot('ohmbarb', 10, L.canal),
    slot('ebbpinch', 10, L.canal),
    slot('eeriefoal', 8, L.canal, 'uncommon', { periods: NIGHT }),
  ]),
  habitat('tideway-flats', 'coast', 'tidal sandbars', 'walk', false, [
    slot('tinsbill', 20, L.tideway),
    slot('cowlwhip', 15, L.tideway),
    slot('nookfern', 15, L.tideway),
    slot('jamkit', 15, L.tideway),
    slot('lampip', 15, L.tideway),
    slot('lithgaze', 10, L.tideway),
    slot('nettlepuff', 10, L.tideway),
    slot('urslow', 10, L.tideway, 'uncommon', { periods: NIGHT }),
    slot('eavehang', 3, L.tideway, 'rare'),
    slot('aurapuff', 3, L.tideway, 'rare'),
  ]),
  habitat('tideway-channel', 'coast', 'open channel', 'water', false, [
    slot('sheenink', 25, L.tideway),
    slot('shockbarb', 20, L.tideway),
    slot('zestink', 20, L.tideway),
    slot('shoalgill', 15, L.tideway),
    slot('nimbdip', 10, L.tideway),
    slot('lunspur', 10, L.tideway),
    slot('tuskpup', 10, L.tideway),
    slot('tanglewisp', 6, L.tideway, 'rare', { weather: ['storm', 'rain'] }),
  ]),
  // Forest: the logging forest.
  habitat('sawmill-fern', 'forest', 'fern thickets', 'walk', false, [
    slot('thrumbit', 25, L.sawmill),
    slot('tumbhare', 20, L.sawmill),
    slot('tickeen', 15, L.sawmill),
    slot('sloethorn', 15, L.sawmill),
    slot('elmsprig', 15, L.sawmill),
    slot('logcub', 10, L.sawmill),
    slot('nookfern', 10, L.sawmill),
    slot('jetwisp', 10, L.sawmill),
    slot('urslow', 8, L.sawmill, 'uncommon', { periods: NIGHT }),
    slot('zoltpillar', 3, L.sawmill, 'rare'),
  ]),
  // Underground.
  habitat('mines-galleries', 'arid', 'mine galleries', 'walk', true, [
    slot('jotquoll', 25, L.mines),
    slot('speckshell', 15, L.mines),
    slot('tuffcub', 25, L.mines), // track WD-COUNTERS: from the quarry scrub
  ]),
  habitat('mines-dig', 'arid', 'mine dig chamber', 'dig', true, [
    slot('jotquoll', 30, L.mines),
    slot('speckshell', 10, L.mines),
  ]),
  habitat('metro-tunnel', 'plains', 'metro tunnel', 'walk', true, [
    // Sumpcrawl's brief places it in sewers and flooded metro sumps, words the generated
    // underground flag does not read yet; it stays here until the brief wording is fixed.
    slot('sumpcrawl', 25, L.metro),
    slot('illumite', 15, L.metro),
    slot('sablepinch', 10, L.metro),
    slot('jotquoll', 10, L.metro),
  ]),
  habitat('metro-dig', 'hot', 'metro dig chamber', 'dig', true, [
    slot('speckshell', 35, L.metro),
    slot('impkin', 20, L.metro),
  ]),
  habitat('bunker-halls', 'plains', 'bunker barracks', 'walk', true, [
    // Silkchime's brief has it shelter by day in the bunker ventilation shafts (as above).
    slot('silkchime', 25, L.bunker),
    slot('sablepinch', 20, L.bunker),
    slot('illumite', 15, L.bunker),
  ]),
  habitat('bunker-dig', 'cold', 'bunker vault', 'dig', true, [
    slot('nivisnout', 8, L.bunker, 'rare'),
    slot('asterfist', 3, L.bunker, 'very-rare'),
  ]),
];
