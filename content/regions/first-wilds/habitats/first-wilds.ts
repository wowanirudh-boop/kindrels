/**
 * Habitats of the First Wilds (world-regions draft §3.3–3.4, §3.7; track R8).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the First
 * Wilds families that later catalog batches will bring. The type mix per habitat is listed in
 * `NOTES.md`; a real family replaces a stand-in one for one when it has the same types. See
 * `STAND_IN_PROVENANCE`.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). First Wilds is the
 * third advanced region, so its band on first entry is `bandFor(FIRST_WILDS_COMPLETED)`
 * (five standard regions and two advanced ones completed). The first route sits low in the
 * band and the later routes, the landmarks and the caverns climb towards its top. Evolved
 * forms are rare.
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

export const STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/R8.md (stand-in forms from the pilot families)',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
};

const L = FIRST_WILDS_LEVELS;
const region: RegionId = 'first-wilds';

/** `[form, weight]` or `[form, weight, rarity, extra]`: one stand-in slot. */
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
      formId: form as FormId, // stand-in: a pilot family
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
    ['brimbub', 35],
    ['sandsift', 30],
    ['zapsand', 20],
    ['curlguard', 15],
    ['brimboil', 6, 'rare'],
  ]),
  habitat('firstnest-embers', 'hot', 'caldera embers', 'walk', false, L.firstNest, [
    ['brimbub', 30],
    ['kiteray', 25],
    ['zapsand', 20],
    ['hushfang', 8, 'rare', night()],
    ['raydrake', 8, 'rare'],
  ]),
  // Ancient grassland (plains).
  habitat('dawnstep-longgrass', 'plains', 'tall grass', 'walk', false, L.dawnstep, [
    ['shagling', 35],
    ['dropod', 30],
    ['nutgrub', 25],
    ['kiteray', 10],
    ['ledgehorn', 6, 'rare'],
  ]),
  habitat('dawnstep-meadow', 'plains', 'flower meadow', 'walk', false, L.dawnstep, [
    ['nutgrub', 30],
    ['kiteray', 20],
    ['raggard', 20, 'common', night()],
    ['curlguard', 15],
    ['seedroller', 6, 'rare'],
  ]),
  // Primeval glacier (cold).
  habitat('rimewind-snowdrift', 'cold', 'snowdrifts', 'walk', false, L.rimewind, [
    ['narwee', 25],
    ['shagling', 25],
    ['raggard', 20],
    ['curlguard', 15],
    ['pennantom', 6, 'rare'],
  ]),
  habitat('glacier-icefield', 'cold', 'ice field', 'walk', false, L.glacier, [
    ['narwee', 30],
    ['echolet', 25],
    ['kiteray', 15],
    ['choirwing', 8, 'rare'],
    ['spirewhal', 6, 'rare'],
  ]),
  habitat('glacier-tarn', 'cold', 'glacial tarn', 'water', false, L.glacierWater, [
    ['puffwick', 40],
    ['narwee', 35],
    ['raggard', 8, 'rare'],
    ['spirewhal', 6, 'rare'],
  ]),
  habitat('mirror-lake-water', 'cold', 'still lake', 'water', false, L.mirrorLake, [
    ['puffwick', 40],
    ['stiltsprout', 30],
    ['narwee', 25],
    ['choirwing', 10, 'rare'],
  ]),
  // Red-rock desert (arid).
  habitat('redrock-scrub', 'arid', 'red scrub', 'walk', false, L.redrock, [
    ['sandsift', 30],
    ['zapsand', 25],
    ['shagling', 20],
    ['brimbub', 15],
    ['ledgehorn', 6, 'rare'],
  ]),
  habitat('redrock-dunes', 'arid', 'deep dunes', 'walk', false, L.dunes, [
    ['sandsift', 35],
    ['nutgrub', 20],
    ['kiteray', 15],
    ['duneloop', 10, 'rare'],
  ]),
  habitat('fossil-grit', 'arid', 'bone grit', 'walk', false, L.fossil, [
    ['echolet', 25],
    ['raggard', 25],
    ['curlguard', 20],
    ['starwinder', 4, 'very-rare'],
  ]),
  habitat('fossil-dig', 'arid', 'fossil beds', 'dig', false, L.fossil, [
    ['sandsift', 40],
    ['zapsand', 25],
    ['duneloop', 12, 'rare'],
    ['starwinder', 4, 'very-rare'],
  ]),
  // Tidal estuary (coast).
  habitat('brackwater-reeds', 'coast', 'reed beds', 'walk', false, L.brackwater, [
    ['dropod', 35],
    ['echolet', 25],
    ['nutgrub', 20],
    ['seedroller', 8, 'rare'],
  ]),
  habitat('brackwater-channel', 'coast', 'estuary channel', 'water', false, L.brackwater, [
    ['puffwick', 45],
    ['narwee', 25],
    ['dropod', 20],
    ['beaconbill', 8, 'rare'],
    ['mangrovern', 4, 'rare'],
  ]),
  // Giant-tree forest (forest).
  habitat('greatroot-ferns', 'forest', 'root ferns', 'walk', false, L.greatroot, [
    ['nutgrub', 35],
    ['dropod', 25],
    ['shagling', 15],
    ['raggard', 15, 'common', night()],
    ['seedroller', 8, 'rare'],
  ]),
  habitat('heartwood-floor', 'forest', 'forest floor', 'walk', false, L.heartwood, [
    ['seedroller', 15],
    ['kiteray', 20],
    ['raggard', 20, 'common', night()],
    ['echolet', 20],
    ['grovescarab', 5, 'rare'],
  ]),
  habitat('heartwood-pools', 'forest', 'root pools', 'water', false, L.heartwoodPools, [
    ['stiltsprout', 30],
    ['puffwick', 30],
    ['dropod', 25],
    ['mangrovern', 8, 'rare'],
  ]),
  habitat('origintree-roots', 'forest', 'ancient roots', 'walk', false, L.originTree, [
    ['kiteray', 25],
    ['seedroller', 25],
    ['hushfang', 20, 'common', night()],
    ['raydrake', 10, 'rare'],
    ['starwinder', 3, 'very-rare'],
  ]),
  // Primordial caverns (underground).
  habitat('hollow-echoes', 'arid', 'echoing galleries', 'walk', true, L.hollows, [
    ['echolet', 40],
    ['raggard', 25],
    ['zapsand', 20],
    ['hushfang', 8, 'rare'],
    ['choirwing', 5, 'rare'],
  ]),
  habitat('hollow-dig', 'arid', 'hollow dig chamber', 'dig', true, L.hollows, [
    ['sandsift', 40],
    ['zapsand', 30],
    ['duneloop', 15, 'rare'],
    ['starwinder', 4, 'very-rare'],
  ]),
  habitat('magma-gallery', 'hot', 'lava galleries', 'walk', true, L.magma, [
    ['brimbub', 35],
    ['zapsand', 25],
    ['curlguard', 20],
    ['brimboil', 8, 'rare'],
    ['platefist', 4, 'rare'],
  ]),
  habitat('magma-dig', 'hot', 'magma dig chamber', 'dig', true, L.magma, [
    ['sandsift', 40],
    ['brimbub', 25],
    ['platefist', 8, 'rare'],
    ['starwinder', 4, 'very-rare'],
  ]),
  habitat('glowroot-hollow', 'forest', 'glowing root galleries', 'walk', true, L.glowroot, [
    ['echolet', 30],
    ['nutgrub', 25],
    ['raggard', 20],
    ['choirwing', 8, 'rare'],
    ['pennantom', 6, 'rare'],
  ]),
  habitat('glowroot-pools', 'forest', 'root-lit pools', 'water', true, L.glowroot, [
    ['stiltsprout', 30],
    ['puffwick', 30],
    ['beaconbill', 10, 'rare'],
    ['spirewhal', 5, 'rare'],
  ]),
];

/**
 * A stand-in catalog for the validators: the forms the region spawns. The real catalog is
 * creature-design's (`content/catalog/first-wilds.ts`) and arrives with its batch.
 */
export const FIRST_WILDS_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(FIRST_WILDS_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
