/**
 * Wild tables of the Canopy Ruins (world-regions draft §3.3–3.4; track T24), bound to the real
 * creature catalog (`content/catalog/plan.json`, PR #82). They replace the pilot stand-ins slot
 * for slot: the habitat ids, climates, methods and level positions are the region world's (R5).
 *
 * Rules (checked in `tests/sim/regions/canopy/`):
 * - every slot is a form of the Canopy catalog (`CANOPY_CATALOG`) whose `obtain` says `wild`;
 *   evolved forms are reached by evolution, so none spawns wild;
 * - every wild-obtained form of the catalog spawns in at least one habitat;
 * - placement follows each family brief's habitats (forest floor, ruins, aqueduct, caves…);
 * - single-stage forms (strong, no evolution) are rare, two-stage roots uncommon or common.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3), rising along the
 * intended route: the first forest route at [40, 100] up to the lava tubes at [560, 640].
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type {
  FieldWeather,
  HabitatDef,
  HabitatSlot,
  Period,
  Rarity,
  RegionCatalog,
} from '../../../../src/contracts/world';

/** Level placement per habitat (per mille of the band). */
export const CANOPY_LEVELS = {
  fernroot: [40, 100],
  savanna: [60, 120],
  lianaway: [100, 170],
  aqueduct: [170, 240],
  reef: [240, 310],
  riverCaves: [290, 360],
  scrubreach: [330, 400],
  sinkhole: [380, 450],
  snowfield: [440, 500],
  summit: [480, 540],
  caldera: [540, 600],
  tubes: [560, 640],
} as const satisfies Record<string, RelLevel>;

export const CANOPY_WILD_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (wild tables bound to content/catalog/plan.json and the family briefs)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

const NIGHT: Period[] = ['evening', 'night'];
const DUSK: Period[] = ['evening'];
const WIND: FieldWeather[] = ['wind'];
const WET: FieldWeather[] = ['rain', 'fog'];
const FOG: FieldWeather[] = ['fog'];
const STORM: FieldWeather[] = ['storm', 'rain'];

const slot = (
  formId: string,
  weight: number,
  relLevel: RelLevel,
  rarity: Rarity = 'common',
  extra: Partial<Pick<HabitatSlot, 'periods' | 'weather'>> = {},
): HabitatSlot => ({ formId: formId as FormId, weight, relLevel, rarity, ...extra });

const region: RegionId = 'canopy';
const L = CANOPY_LEVELS;
const id = (s: string) => s as HabitatId;

export const CANOPY_HABITATS: readonly HabitatDef[] = [
  {
    id: id('fernroot-undergrowth'),
    regionId: region,
    climate: 'forest',
    biome: 'fern undergrowth',
    underground: false,
    method: 'walk',
    slots: [
      slot('mulchip', 35, L.fernroot), // bug: forest floor trails
      slot('nookfern', 30, L.fernroot), // grass: understorey
      slot('nubhowl', 25, L.fernroot), // normal: canopy
      slot('mortwig', 15, L.fernroot, 'common', { periods: NIGHT }), // dark/bug: leaf litter
      slot('oakshoot', 12, L.fernroot, 'uncommon'), // grass/metal: canopy floor
      slot('exojab', 10, L.fernroot, 'uncommon'), // bug/fighting: vine walls
    ],
  },
  {
    id: id('savanna-grass'),
    regionId: region,
    climate: 'plains',
    biome: 'savanna grassland',
    underground: false,
    method: 'walk',
    slots: [
      // Track WD-COUNTERS: uncommon (was 30, 29% of daytime encounters). It resists both of
      // the fire starter's moves and hits it with rock, and Canopy has no later plains habitat.
      slot('onyxcoil', 12, L.savanna, 'uncommon'), // rock: boulder fields
      slot('loamsnout', 22, L.savanna), // terra: grassy mounds
      slot('rushpip', 20, L.savanna), // air: open sky
      slot('fieldbore', 18, L.savanna), // terra: field banks
      slot('folihop', 15, L.savanna, 'uncommon', { weather: WIND }), // air/grass: windy hedgerows
      slot('heedkit', 14, L.savanna, 'uncommon', { periods: NIGHT }), // normal/astra: open ground under night skies
      slot('charlug', 12, L.savanna, 'uncommon'), // normal/fire: burnt stubble
      slot('threnwhelp', 8, L.savanna, 'uncommon', { periods: DUSK }), // dragon/ghost: memorial fields at dusk
    ],
  },
  {
    id: id('lianaway-ruins'),
    regionId: region,
    climate: 'forest',
    biome: 'vine-hung ruins',
    underground: false,
    method: 'walk',
    slots: [
      slot('moxidart', 30, L.lianaway), // normal/dragon: step-pyramid ruins
      slot('marblenip', 25, L.lianaway), // rock: collapsed pyramid steps
      slot('mindstomp', 22, L.lianaway), // fighting/psychic: open ruin plazas
      slot('mythroll', 20, L.lianaway), // psychic/rock: step-pyramid ruins
      slot('outcrag', 15, L.lianaway, 'uncommon'), // fighting/rock: pyramid terraces
      slot('maltap', 15, L.lianaway, 'common', { periods: NIGHT }), // dark: ruins at night
      slot('micaflit', 20, L.lianaway), // air/rock: ruin pillars, pyramid summits
      slot('oxsickle', 4, L.lianaway, 'rare'), // bug/metal, single stage
      slot('nebulmoth', 3, L.lianaway, 'rare', { periods: NIGHT }), // astra/ghost, single stage: pyramid tops at night
    ],
  },
  {
    id: id('lianaway-grove'),
    regionId: region,
    climate: 'forest',
    biome: 'fruiting grove',
    underground: false,
    method: 'walk',
    slots: [
      slot('mesmit', 30, L.lianaway), // electric/psychic: flowering walkways, orchid terraces
      slot('noxfuzz', 25, L.lianaway), // poison/bug: bromeliad silk retreats
      slot('mossnip', 20, L.lianaway), // grass/dragon: forest floor
      slot('impkin', 30, L.lianaway), // normal: treetops
      slot('maulbruin', 14, L.lianaway, 'uncommon'), // fighting/light: canopy walkways, fig trees
      slot('tickeen', 12, L.lianaway, 'uncommon'), // psychic/normal: lookout branches
      slot('nettlepuff', 10, L.lianaway, 'uncommon'), // air/poison: canopy updrafts
      slot('lyngdrone', 4, L.lianaway, 'rare'), // bug, single stage: flower glades
    ],
  },
  {
    id: id('aqueduct-undergrowth'),
    regionId: region,
    climate: 'forest',
    biome: 'aqueduct undergrowth',
    underground: false,
    method: 'walk',
    slots: [
      slot('mizzlet', 30, L.aqueduct, 'common', { weather: WET }), // water/air: rain-soaked aqueduct
      slot('noctkit', 20, L.aqueduct, 'common', { periods: NIGHT }), // electric/dark: aqueduct at night
      slot('oozeskip', 20, L.aqueduct), // terra/water: aqueduct puddles
      slot('tumbhare', 15, L.aqueduct), // normal: canopy hollows
      slot('riftspin', 12, L.aqueduct, 'uncommon'), // electric/rock: ruined towers
      slot('thrumbit', 12, L.aqueduct, 'uncommon'), // bug/electric: old cuttings
      slot('jetwisp', 12, L.aqueduct, 'uncommon', { weather: WIND }), // air: treetop air
      slot('oldbrowse', 3, L.aqueduct, 'rare'), // normal/dragon, single stage: high walls
      slot('ridgetusk', 3, L.aqueduct, 'rare'), // terra/fighting, single stage: forest edges (v0.77: not before the third hall)
      slot('nightgape', 3, L.aqueduct, 'rare', { periods: NIGHT }), // normal, single stage: canopy hollows (v0.77: not before the third hall)
      slot('fifecada', 4, L.aqueduct, 'rare'), // bug, single stage: treetops (v0.77: not before the third hall)
    ],
  },
  {
    id: id('aqueduct-channel'),
    regionId: region,
    climate: 'forest',
    biome: 'river below the aqueduct',
    underground: false,
    method: 'water',
    slots: [
      slot('nectwade', 35, L.aqueduct), // water: aqueduct
      slot('muckdrift', 30, L.aqueduct), // water/grass: flooded forest
      slot('nimbdip', 20, L.aqueduct), // air/water: aqueduct
      slot('nacrab', 12, L.aqueduct, 'uncommon'), // water/rock: aqueduct
    ],
  },
  {
    id: id('reef-strand'),
    regionId: region,
    climate: 'coast',
    biome: 'reef beach',
    underground: false,
    method: 'walk',
    slots: [
      slot('cirrip', 30, L.reef), // air: tidal flats
      slot('clodskip', 28, L.reef), // terra: mud flats
      slot('tuskpup', 20, L.reef), // rock: breakwaters, river stones
      slot('lunspur', 15, L.reef), // fighting: river stones, piers
      slot('cowlwhip', 12, L.reef, 'uncommon'), // dark: mangrove pools
      slot('lampip', 12, L.reef, 'uncommon', { periods: NIGHT }), // light: harbour lanes at night
      slot('aurapuff', 3, L.reef, 'rare'), // light, single stage: sunny coastal shallows
    ],
  },
  {
    id: id('reef-water'),
    regionId: region,
    climate: 'coast',
    biome: 'reef shallows',
    underground: false,
    method: 'water',
    slots: [
      slot('langlet', 35, L.reef), // water: kelp, rocky floors
      slot('muckdrift', 20, L.reef), // water/grass: mangrove river mouth
      slot('nimbdip', 18, L.reef), // air/water: mangrove river mouth
      slot('orbwade', 15, L.reef, 'uncommon'), // astra: mangrove river mouth
      slot('tinsbill', 15, L.reef, 'uncommon', { periods: NIGHT }), // light/electric: reed margins at night
      slot('ebbpinch', 15, L.reef), // water: estuary mud banks
      slot('rheokit', 12, L.reef, 'uncommon', { weather: STORM }), // electric/dragon: estuary channels in storms
      slot('eeriefoal', 10, L.reef, 'uncommon', { weather: FOG }), // ghost: foggy estuary
    ],
  },
  {
    id: id('river-caves-pool'),
    regionId: region,
    climate: 'coast',
    biome: 'cave pool',
    underground: true,
    method: 'water',
    slots: [
      slot('newtflick', 30, L.riverCaves), // water/ghost: river caves
      slot('ohmbarb', 25, L.riverCaves), // normal/electric: river caves
      slot('nacrab', 20, L.riverCaves), // water/rock: river caves
      slot('tanglewisp', 12, L.riverCaves, 'uncommon'), // electric/ghost: sea caves
      slot('irnscute', 4, L.riverCaves, 'rare'), // metal/dark, single stage: flooded sinkholes
    ],
  },
  {
    id: id('river-caves-gallery'),
    regionId: region,
    climate: 'coast',
    biome: 'river cave gallery',
    underground: true,
    method: 'walk',
    slots: [
      slot('oozeskip', 25, L.riverCaves), // terra/water: river caves with muddy banks
      slot('chasmole', 20, L.riverCaves), // psychic/dark: flooded catacomb walls
      slot('illumite', 15, L.riverCaves, 'uncommon'), // light: ruin crypts
      slot('nivisnout', 4, L.riverCaves, 'rare'), // bug/ice, single stage: cool river caves
    ],
  },
  {
    id: id('sinkhole-galleries'),
    regionId: region,
    climate: 'forest',
    biome: 'sinkhole rubble galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('mudlid', 30, L.sinkhole), // terra/bug: sinkhole earth banks
      slot('mazemite', 30, L.sinkhole), // bug: dark corridors
      slot('mortwig', 20, L.sinkhole), // dark/bug: leaf litter washed into the sinkhole
      slot('newtflick', 15, L.sinkhole), // water/ghost: sinkholes
    ],
  },
  {
    id: id('sinkhole-dig'),
    regionId: region,
    climate: 'forest',
    biome: 'sinkhole dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('mudlid', 35, L.sinkhole), // terra/bug: burrows
      slot('oozeskip', 25, L.sinkhole), // terra/water: sinkholes with muddy banks
      slot('mortwig', 20, L.sinkhole), // dark/bug: buried leaf litter
      slot('mazemite', 15, L.sinkhole), // bug: wet leaf litter
      slot('asterfist', 3, L.sinkhole, 'rare'), // fighting/astra, single stage: soft burrows (v0.77: not before the third hall)
    ],
  },
  {
    id: id('scrubreach-thorns'),
    regionId: region,
    climate: 'arid',
    biome: 'thornscrub',
    underground: false,
    method: 'walk',
    slots: [
      slot('heedkit', 30, L.scrubreach), // normal/astra: open scrub
      slot('hailcub', 25, L.scrubreach), // rock/astra: desert flats
      slot('jetwisp', 20, L.scrubreach, 'common', { weather: WIND }), // air: dust devils
      slot('jadebud', 20, L.scrubreach, 'common', { periods: NIGHT }), // light/grass: dry washes at night
      slot('jaspling', 12, L.scrubreach, 'uncommon'), // dragon: canyon ledges
      slot('jotquoll', 30, L.scrubreach), // astra/terra: rock-crevice burrows, night dunes
    ],
  },
  {
    id: id('frostcap-snowfield'),
    regionId: region,
    climate: 'cold',
    biome: 'lower snowfield',
    underground: false,
    method: 'walk',
    slots: [
      slot('logcub', 25, L.snowfield), // fire/normal: pine woods
      slot('icequill', 20, L.snowfield), // poison/ice: meltwater streams
      slot('lampip', 15, L.snowfield, 'common', { periods: DUSK }), // light: birch woods at dusk
      slot('lockantler', 4, L.snowfield, 'rare'), // metal, single stage: mountain passes
    ],
  },
  {
    id: id('frostcap-summit'),
    regionId: region,
    climate: 'cold',
    biome: 'summit plateau',
    underground: false,
    method: 'walk',
    slots: [
      slot('mittenfold', 30, L.summit), // ice/light: misty summit meadows
      slot('mimleaf', 25, L.summit), // ice: frost-capped summit
      slot('rivglim', 12, L.summit, 'uncommon', { weather: FOG }), // metal/light: damp ledges
      slot('lodestride', 4, L.summit, 'rare'), // metal/astra, single stage: iron-rich scree under the northern lights
    ],
  },
  {
    id: id('caldera-ash'),
    regionId: region,
    climate: 'hot',
    biome: 'ash fields',
    underground: false,
    method: 'walk',
    slots: [
      slot('oasthatch', 30, L.caldera), // fire: lava tubes, terraces
      slot('meltbead', 20, L.caldera), // bug/fire: volcanic caldera
      slot('hailcub', 18, L.caldera), // rock/astra: crater rims
      slot('outcrag', 15, L.caldera), // fighting/rock: caldera
      slot('obsipede', 4, L.caldera, 'rare'), // fire, single stage: lava tubes
    ],
  },
  {
    id: id('lava-tubes-gallery'),
    regionId: region,
    climate: 'hot',
    biome: 'lava tube rubble gallery',
    underground: true,
    method: 'walk',
    slots: [
      slot('meltbead', 30, L.tubes), // bug/fire: lava tubes
      slot('oasthatch', 25, L.tubes), // fire: lava tubes
      slot('outcrag', 15, L.tubes), // fighting/rock: lava tubes
      slot('obsipede', 5, L.tubes, 'rare'), // fire, single stage: lava tubes
    ],
  },
  {
    id: id('lava-tubes-dig'),
    regionId: region,
    climate: 'hot',
    biome: 'lava tube dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('clodskip', 35, L.tubes), // terra: mud-volcano fields
      slot('jotquoll', 20, L.tubes), // astra/terra: burrows
      slot('obsipede', 4, L.tubes, 'rare'), // fire, single stage: lava tubes
      slot('lodestride', 5, L.tubes, 'rare'), // metal/astra, single stage
    ],
  },
];

const ids = (s: string) => s.split(' ') as FormId[];

/**
 * The Canopy catalog in real form ids: `content/catalog/plan.json`'s `canopy` entry with every
 * slot resolved to its bound family's form (a test checks it against the plan).
 */
export const CANOPY_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: ids(
    'mantlegrip meandrel mournloom murkshroud moonwisp mesmit mesmerhum mesmeray mulchip mulchant ' +
      'mulcharch mudlid mudlatch mudvault mizzlet mizzlehop mizzlesail mortwig mortleaf mortcloak ' +
      'moxidart moxiglide moxidrake meltbead meltdome meltlantern mossnip mosstalon muckdrift muckbloom ' +
      'maltap malgloom mazemite mazeweaver mythroll mythseer micaflit micaglide marblenip marbleclaw ' +
      'maulbruin maulshine mindstomp mindquill mimleaf mimfrost mittenfold mittenglow nectwade ' +
      'nectopond nightgape oxsickle obsipede nebulmoth oastvolt nimbburrow noxcinder oozecrust ' +
      'nacrebrawl ohmspine',
  ),
  shared: ids(
    'impkin impolith impugil imprime impulsite impshade impcinder newtflick newtshade newtwraith ' +
      'onyxcoil onyxwhorl onyxspire hailcub hailbrawn hailcrater heedkit heedmeer heedwatch cirrip ' +
      'cirrotern cirrogust charlug charsnout chartusk clodskip clodfin clodcrater loamsnout loambore ' +
      'loamhulk jotquoll jotstalk jothowler oakshoot oakshear oakglaive exojab exohook exopummel ' +
      'logcub logsmolder logblaze nubhowl nubbellow nubthunder oasthatch oastrunner oastcrown nimbdip ' +
      'nimbplunge nimbstorm rushpip rushwing rushgale lampip lampbeam lampcrown jadebud jadethorn ' +
      'jadefrond langlet langclaw langrampart rheokit rheowyrm rheostorm noxfuzz noxbristle noxdread ' +
      'jetwisp jetswift jetcyclone riftspin riftlasso riftloom thrumbit thrumcoil thrumline oozeskip ' +
      'oozewade oozebarrow nettlepuff nettlesail tanglewisp tanglevolt illumite illumipede tinsbill ' +
      'tinselstilt fieldbore fieldtusk cowlwhip cowlfang ebbpinch ebbcleaver folihop foliscythe ' +
      'nookfern nookhart orbwade orbcrescent eeriefoal eeriesteed icequill icenettle rivglim ' +
      'rivlantern threnwhelp threndrake lunspur lunbrute nacrab nacrestone outcrag outbastion ' +
      'noctkit noctvolt jaspling jaspermaw tumbhare tumblebuck ohmbarb ohmgulper tuskpup tuskboulder ' +
      'chasmole chasmseer tickeen ticksentry lockantler ridgetusk nivisnout aurapuff lyngdrone ' +
      'irnscute lodestride oldbrowse asterfist fifecada',
  ),
};
