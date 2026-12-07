/**
 * Habitats of the Tidewater slice (world-regions draft §3.3–3.4).
 *
 * STAND-INS: every form below is one of the twelve pilot families, used in place of the
 * Tidewater families that batch 1 will bring (track T23, after the owner's art approval).
 * Only `dropod` (mangroves, tidal flats) is a Tidewater family; the rest were picked by type to
 * fit the climate and replace one for one later. See `STAND_IN_PROVENANCE`.
 *
 * Levels: `relLevel` positions are per mille of the region's band (§3.3). The first route sits
 * at [40, 120] (levels 3–6 on a first visit), the mangrove higher, the catacombs higher again.
 * Evolved forms are rare.
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { FormId, HabitatId, RegionId } from '../../../../src/contracts/ids';
import type { Provenance } from '../../../../src/contracts/provenance';
import type { HabitatDef, HabitatSlot, RegionCatalog } from '../../../../src/contracts/world';

/** Level placement per habitat (per mille of the band). */
export const TIDEWATER_LEVELS = {
  flats: [40, 120],
  lagoon: [60, 140],
  mangrove: [100, 180],
  catacombs: [150, 240],
} as const satisfies Record<string, RelLevel>;

export const STAND_IN_PROVENANCE: Provenance = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/tracks/T21.md (stand-in forms from the pilot families)',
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

const region: RegionId = 'tidewater';
const L = TIDEWATER_LEVELS;

export const TIDEWATER_HABITATS: readonly HabitatDef[] = [
  {
    id: 'glasswater-saltgrass' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'tidal flats',
    underground: false,
    method: 'walk',
    slots: [
      slot('dropod', 40, L.flats), // stand-in (a Tidewater family)
      slot('puffwick', 30, L.flats), // stand-in
      slot('zapsand', 20, L.flats, { weather: ['rain', 'storm'] }), // stand-in: storm flats
      slot('stiltsprout', 10, L.flats, { rarity: 'rare' }), // stand-in, evolved
    ],
  },
  {
    id: 'glasswater-lagoon' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'lagoon and tidal channel',
    underground: false,
    method: 'water',
    slots: [
      slot('puffwick', 50, L.lagoon), // stand-in
      slot('narwee', 30, L.lagoon), // stand-in
      slot('beaconbill', 8, L.lagoon, { rarity: 'rare' }), // stand-in, evolved
    ],
  },
  {
    id: 'rootwater-reeds' as HabitatId,
    regionId: region,
    climate: 'forest',
    biome: 'mangrove reeds',
    underground: false,
    method: 'walk',
    slots: [
      slot('dropod', 35, L.mangrove), // stand-in (a Tidewater family)
      slot('nutgrub', 35, L.mangrove), // stand-in
      slot('raggard', 25, L.mangrove, { periods: ['evening', 'night'] }), // stand-in, nocturnal
      slot('seedroller', 8, L.mangrove, { rarity: 'rare' }), // stand-in, evolved
      slot('stiltsprout', 8, L.mangrove, { rarity: 'rare' }), // stand-in, evolved
    ],
  },
  {
    id: 'drowned-catacombs-galleries' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'flooded catacomb galleries',
    underground: true,
    method: 'walk',
    slots: [
      slot('echolet', 40, L.catacombs), // stand-in
      slot('raggard', 30, L.catacombs), // stand-in
      slot('brimbub', 20, L.catacombs), // stand-in: underground springs
      slot('hushfang', 5, L.catacombs, { rarity: 'rare' }), // stand-in, evolved
    ],
  },
  {
    id: 'drowned-catacombs-dig' as HabitatId,
    regionId: region,
    climate: 'coast',
    biome: 'catacomb dig chamber',
    underground: true,
    method: 'dig',
    slots: [
      slot('sandsift', 60, L.catacombs), // stand-in
      slot('zapsand', 30, L.catacombs), // stand-in
      slot('duneloop', 10, L.catacombs, { rarity: 'rare' }), // stand-in, evolved
    ],
  },
];

/**
 * A stand-in catalog for the validators: the forms the slice spawns. The real catalog is
 * creature-design's (`content/catalog/tidewater.ts`) and comes with batch 1.
 */
export const TIDEWATER_STAND_IN_CATALOG: RegionCatalog = {
  regionId: region,
  exclusive: [],
  shared: [...new Set(TIDEWATER_HABITATS.flatMap((h) => h.slots.map((s) => s.formId)))],
};
