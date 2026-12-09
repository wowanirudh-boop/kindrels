/**
 * Where the Fjord Isles' trainers stand (track T24): every outdoor area in walking order from
 * the region gate, with the story position a trainer met there has, the band positions its
 * aces take and the habitats its teams are drawn from. Positions are per mille (contracts
 * `bands.ts`): a trainer's `relLevel` sits inside its area's `relLevel`, and its `storyPos`
 * equals the area's, so the evolution stage it fields follows the story (design document §10
 * rule 1). Faction trainers are the exception: their story positions follow the story's beats
 * (`FJORD_FACTION_BEATS` in `factions.ts`).
 *
 * Plain data, not a registry pack: `RegionDef` is not registered yet, so trainer and hall packs
 * naming `fjord` would dangle (planning/decisions/T24-fjord.md).
 */
import type { RelLevel } from '../../../../src/contracts/bands';
import type { AreaId, HabitatId } from '../../../../src/contracts/ids';

export interface FjordPlace {
  areaId: AreaId;
  /** Story position of a field trainer met here. */
  storyPos: number;
  /** The band positions field trainers' aces may take here. */
  relLevel: RelLevel;
  /** The habitats placed in this area (the world track's zones). */
  habitats: readonly HabitatId[];
}

const place = (
  areaId: string,
  storyPos: number,
  relLevel: RelLevel,
  habitats: readonly string[] = [],
): FjordPlace => ({
  areaId: areaId as AreaId,
  storyPos,
  relLevel,
  habitats: habitats as readonly HabitatId[],
});

/** The outdoor areas in walking order (`FJORD_OUTDOOR_AREAS`), with trainer placement. */
export const FJORD_PLACES: readonly FjordPlace[] = [
  place('harrowhaven', 50, [60, 120]),
  place('harrow-strand', 80, [70, 140], ['strand-shore', 'strand-tide']),
  place('heather-moor', 150, [120, 200], ['moor-heath', 'moor-peat']),
  place('pinecrest', 220, [170, 260]),
  place('pine-isles', 280, [180, 280], ['pine-floor', 'pine-sound']),
  place('kelp-sound', 330, [220, 320], ['kelp-water', 'kelp-dive', 'kelp-islet']),
  place('cliff-walk', 380, [260, 360], ['cliff-thrift']),
  place('beaconholm', 460, [320, 420]),
  place('sea-caves', 520, [320, 420], ['sea-cave-galleries', 'sea-cave-pools', 'sea-cave-dig']),
  place('copper-mine', 560, [360, 450], ['copper-mine-galleries', 'copper-mine-dig']),
  place('glacier-field', 620, [470, 580], ['glacier-snow', 'glacier-melt']),
  place('vent-fields', 680, [540, 660], ['vent-grate', 'vent-slope', 'vent-springs']),
  place('steamholt', 720, [560, 660]),
  place('basalt-flats', 780, [640, 760], ['basalt-sand', 'basalt-gully']),
  place('northsound', 820, [700, 780]),
];

export function fjordPlace(areaId: string): FjordPlace {
  const p = FJORD_PLACES.find((x) => x.areaId === areaId);
  if (!p) throw new Error(`no Fjord place "${areaId}"`);
  return p;
}
