/**
 * Habitats of the First Wilds (world-regions draft §3.3–3.4, §3.7; tracks R8 and T24).
 *
 * Real forms (track T24): every slot is a form of the First Wilds catalog
 * (`content/catalog/plan.json`, the region's slots bound to families). Only forms whose
 * `obtain` lists `wild` spawn, and every one of them spawns somewhere: 82 forms over 24
 * habitats. Evolved forms are reached by evolution, and the five legendaries by their own
 * events, so neither is in a habitat. Single-stage forms are rare or very rare; forms follow
 * their briefs' habitat lines where a brief names a First Wilds place (the volcanic scree, the
 * estuary mud flats, the night forest), and otherwise their types' climate.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). First Wilds is the
 * third advanced region, so its band on first entry is `bandFor(FIRST_WILDS_COMPLETED)`
 * (five standard regions and two advanced ones completed). The first route sits low in the
 * band and the later routes, the landmarks and the caverns climb towards its top.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type {
  Climate,
  HabitatDef,
  HabitatMethod,
  HabitatSlot,
  Rarity,
  RegionCatalog,
} from '../../../../src/contracts/world';

/** Regions completed before First Wilds is entered: five standard and two advanced. */
export const FIRST_WILDS_COMPLETED = 7;

/** Level placement per habitat (per mille of the band). */
export const FIRST_WILDS_LEVELS = {
  cinderfall: [40, 120],
  firstNest: [180, 280],
  dawnstep: [100, 180],
  rimewind: [200, 300],
  glacier: [300, 420],
  glacierWater: [300, 420],
  mirrorLake: [240, 340],
  redrock: [220, 320],
  dunes: [240, 340],
  fossil: [320, 440],
  brackwater: [240, 340],
  greatroot: [360, 480],
  heartwood: [460, 600],
  heartwoodPools: [460, 600],
  originTree: [560, 720],
  hollows: [280, 420],
  magma: [420, 560],
  glowroot: [560, 720],
} as const satisfies Record<string, RelLevel>;

export const HABITAT_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T24.md (catalog forms; layout from planning/tracks/R8.md)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

/** The habitats' provenance under its R8 name, kept for existing imports. */
export const STAND_IN_PROVENANCE: Provenance = HABITAT_PROVENANCE;

const L = FIRST_WILDS_LEVELS;
const region: RegionId = 'first-wilds';

/** `[form, weight]` or `[form, weight, rarity, extra]`: one slot. */
type Row = readonly [string, number, Rarity?, Partial<Pick<HabitatSlot, 'periods' | 'weather'>>?];

function habitat(
  id: string,
  climate: Climate,
  biome: string,
  method: HabitatMethod,
  underground: boolean,
  relLevel: RelLevel,
  rows: readonly Row[],
): HabitatDef {
  return {
    id: id as HabitatId,
    regionId: region,
    climate,
    biome,
    underground,
    method,
    slots: rows.map(([form, weight, rarity, extra]) => ({
      formId: form as FormId,
      weight,
      relLevel,
      rarity: rarity ?? 'common',
      ...extra,
    })),
  };
}

const night = (): Pick<HabitatSlot, 'periods'> => ({ periods: ['evening', 'night'] });

export const FIRST_WILDS_HABITATS: readonly HabitatDef[] = [
  // Volcanic badlands (hot).
  habitat('cinderfall-ashscrub', 'hot', 'ash scrub', 'walk', false, L.cinderfall, [
    ['oasthatch', 35],
    ['logcub', 30],
    ['tuffcub', 25],
    ['charlug', 20],
    ['wickwing', 8, 'rare'],
  ]),
  habitat('firstnest-embers', 'hot', 'caldera embers', 'walk', false, L.firstNest, [
    ['hexember', 30],
    ['charlug', 25],
    ['wickwing', 20, 'uncommon'],
    ['tektibun', 15, 'uncommon', night()],
    ['rakulit', 15, 'uncommon'],
  ]),
  // Ancient grassland (plains).
  habitat('dawnstep-longgrass', 'plains', 'tall grass', 'walk', false, L.dawnstep, [
    ['nubhowl', 35],
    ['twigjab', 30],
    ['rushpip', 25],
    ['whambud', 15, 'uncommon'],
    ['fenstilt', 15, 'uncommon'],
    ['asterfist', 4, 'very-rare'],
  ]),
  habitat('dawnstep-meadow', 'plains', 'flower meadow', 'walk', false, L.dawnstep, [
    ['ryefawn', 30],
    ['aerofuzz', 25],
    ['vowpetal', 20, 'uncommon'],
    ['whirnymph', 20],
    ['revclick', 15, 'uncommon', night()],
    ['hopleaf', 5, 'rare'],
  ]),
  // Primeval glacier (cold).
  habitat('rimewind-snowdrift', 'cold', 'snowdrifts', 'walk', false, L.rimewind, [
    ['firnfinch', 35],
    ['veerpip', 30],
    ['eiderpuff', 20, 'uncommon'],
    ['rungkin', 20],
    ['wynmote', 10, 'uncommon', night()],
    ['zastrino', 5, 'rare'],
  ]),
  habitat('glacier-icefield', 'cold', 'ice field', 'walk', false, L.glacier, [
    ['zirbud', 30],
    ['firnfinch', 25],
    ['wynmote', 15, 'uncommon', night()],
    ['nivisnout', 6, 'rare'],
    ['algiloth', 3, 'very-rare'],
  ]),
  habitat('glacier-tarn', 'cold', 'glacial tarn', 'water', false, L.glacierWater, [
    ['woblobe', 35],
    ['eiderpuff', 30],
    ['axomere', 15, 'uncommon'],
    ['zastrino', 5, 'rare'],
  ]),
  habitat('mirror-lake-water', 'cold', 'still lake', 'water', false, L.mirrorLake, [
    ['axomere', 35],
    ['ebbpinch', 30],
    ['wetwader', 20, 'uncommon'],
    ['algiloth', 3, 'very-rare'],
  ]),
  // Red-rock desert (arid).
  habitat('redrock-scrub', 'arid', 'red scrub', 'walk', false, L.redrock, [
    ['rubbun', 35],
    ['tuskpup', 25],
    ['lunspur', 20, 'uncommon'],
    ['leadwart', 15, 'uncommon'],
    ['vanacurl', 10, 'uncommon'],
  ]),
  habitat('redrock-dunes', 'arid', 'deep dunes', 'walk', false, L.dunes, [
    ['voidhatch', 30, 'common', night()],
    ['wallowmud', 30],
    ['rubbun', 20],
    ['jaspling', 8, 'rare'],
    ['crinoplume', 4, 'very-rare'],
  ]),
  habitat('fossil-grit', 'arid', 'bone grit', 'walk', false, L.fossil, [
    ['eonfern', 30],
    ['vanacurl', 25],
    ['wakefoal', 20, 'uncommon'],
    ['whambud', 15, 'uncommon'],
    ['cymbolt', 8, 'rare'],
  ]),
  habitat('fossil-dig', 'arid', 'fossil beds', 'dig', false, L.fossil, [
    ['wardnub', 35],
    ['onyxcoil', 30],
    ['jotquoll', 15, 'uncommon'],
    ['zenorbit', 4, 'very-rare'],
  ]),
  // Tidal estuary (coast).
  habitat('brackwater-reeds', 'coast', 'reed beds', 'walk', false, L.brackwater, [
    ['voltmite', 35],
    ['wetwader', 25],
    ['zodiweb', 20, 'uncommon', night()],
    ['whirnymph', 15],
    ['vigilpod', 10, 'uncommon', night()],
  ]),
  habitat('brackwater-channel', 'coast', 'estuary channel', 'water', false, L.brackwater, [
    ['woblobe', 40],
    ['zestink', 25],
    ['arcfledge', 20, 'uncommon'],
    ['ebbpinch', 15, 'uncommon'],
    ['aurapuff', 5, 'rare'],
  ]),
  // Giant-tree forest (forest).
  habitat('greatroot-ferns', 'forest', 'root ferns', 'walk', false, L.greatroot, [
    ['yewcurl', 35],
    ['exojab', 30],
    ['nookfern', 25],
    ['xylonip', 15, 'uncommon'],
    ['fifecada', 5, 'rare'],
  ]),
  habitat('heartwood-floor', 'forest', 'forest floor', 'walk', false, L.heartwood, [
    ['elmsprig', 30],
    ['oakshoot', 25],
    ['noctkit', 20, 'uncommon', night()],
    ['urslow', 15, 'uncommon', night()],
    ['rheokit', 15, 'uncommon'],
    ['eavehang', 5, 'rare'],
  ]),
  habitat('heartwood-pools', 'forest', 'root pools', 'water', false, L.heartwoodPools, [
    ['oozeskip', 35],
    ['zestink', 25],
    ['orbwade', 20, 'uncommon'],
    ['nettlepuff', 15, 'uncommon'],
  ]),
  habitat('origintree-roots', 'forest', 'ancient roots', 'walk', false, L.originTree, [
    ['threnwhelp', 25, 'uncommon'],
    ['xylonip', 25],
    ['wispaw', 20, 'uncommon', night()],
    ['oldbrowse', 5, 'rare'],
    ['rheokit', 15, 'uncommon'],
  ]),
  // Primordial caverns (underground).
  habitat('hollow-echoes', 'arid', 'echoing galleries', 'walk', true, L.hollows, [
    ['velkit', 35],
    ['ulubell', 25],
    ['tuskpup', 20],
    ['asterfist', 5, 'rare'],
    ['leadwart', 15, 'uncommon'],
  ]),
  habitat('hollow-dig', 'arid', 'hollow dig chamber', 'dig', true, L.hollows, [
    ['jotquoll', 35],
    ['wallowmud', 25],
    ['hailcub', 20, 'uncommon'],
    ['crinoplume', 4, 'very-rare'],
  ]),
  habitat('magma-gallery', 'hot', 'lava galleries', 'walk', true, L.magma, [
    ['rakulit', 35],
    ['hexember', 25],
    ['tuffcub', 20],
    ['zincoil', 15, 'uncommon'],
    ['roastork', 5, 'rare'],
  ]),
  habitat('magma-dig', 'hot', 'magma dig chamber', 'dig', true, L.magma, [
    ['onyxcoil', 35],
    ['hailcub', 25],
    ['wardnub', 15, 'uncommon'],
    ['zenorbit', 4, 'very-rare'],
  ]),
  habitat('glowroot-hollow', 'forest', 'glowing root galleries', 'walk', true, L.glowroot, [
    ['lampip', 30],
    ['eeriefoal', 25],
    ['rivglim', 20, 'uncommon'],
    ['tombcarp', 5, 'rare'],
    ['zoltpillar', 5, 'rare'],
  ]),
  habitat('glowroot-pools', 'forest', 'root-lit pools', 'water', true, L.glowroot, [
    ['orbwade', 30],
    ['ebbpinch', 25],
    ['arcfledge', 15, 'uncommon'],
    ['zincoil', 10, 'uncommon'],
    ['aurapuff', 4, 'rare'],
  ]),
];

/**
 * The forms the region spawns, as a catalog for the world validators. The full region catalog
 * (wild, evolved and legendary forms) is the catalog plan's; tests/sim/regions/first-wilds
 * checks that every slot here is in it and that every catalog form is obtainable.
 */
export const FIRST_WILDS_WILD_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(FIRST_WILDS_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};

/** The R8 name of the same catalog, kept for existing imports. */
export const FIRST_WILDS_STAND_IN_CATALOG: RegionCatalog = FIRST_WILDS_WILD_CATALOG;
