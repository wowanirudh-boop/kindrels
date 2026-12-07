/**
 * Fixtures for the championship, rival and hall tests (track T19): a synthetic family pool
 * spread over the nineteen types, five rival definitions, and helpers that build a roster and
 * a championship from a save seed.
 */
import { bandFor, type LevelBand } from '../../../src/contracts/bands';
import {
  type FamilyId,
  familyId,
  type RegionId,
  type RivalId,
  type TrainerId,
  TYPE_IDS,
  type TypeId,
  trainerId,
} from '../../../src/contracts/ids';
import {
  type ChampionshipState,
  createChampionship,
  type EntrantSpec,
  generateEntrants,
  type RosterFamily,
} from '../../../src/engine/competition';
import {
  advanceRivalCareers,
  type CareerDeps,
  initRivals,
  type RivalDef,
  type RivalState,
  rivalEntrant,
} from '../../../src/engine/rivals';

export const REGION: RegionId = 'tidewater';

/** Four families per type: one single-typed, three paired with other types. */
function pool(): RosterFamily[] {
  const out: RosterFamily[] = [];
  TYPE_IDS.forEach((t, i) => {
    const other = (n: number) => TYPE_IDS[(i + n) % TYPE_IDS.length] as TypeId;
    out.push({ familyId: familyId(`fam-${t}-a`), types: [t] });
    out.push({ familyId: familyId(`fam-${t}-b`), types: [t, other(5)] });
    out.push({ familyId: familyId(`fam-${t}-c`), types: [t, other(9)] });
    out.push({ familyId: familyId(`fam-${t}-d`), types: [t] });
  });
  return out;
}
export const POOL = pool();
/** Three quarters of the pool belong to the region; the rest are travelling families. */
export const REGION_FAMILIES = POOL.filter((_, i) => i % 4 !== 3);
export const TRAVEL_FAMILIES = POOL.filter((_, i) => i % 4 === 3);
export const TYPES_OF: ReadonlyMap<FamilyId, readonly TypeId[]> = new Map(
  POOL.map((f) => [f.familyId, f.types]),
);

export const NAMES = Array.from({ length: 80 }, (_, i) => `Name ${i + 1}`);

export const COUNCIL: TrainerId[] = ['council-a', 'council-b', 'council-c', 'council-d'].map(trainerId);
export const CHAMPION: TrainerId = trainerId('champion-x');

export function rivalDefs(): RivalDef[] {
  return Array.from({ length: 5 }, (_, i) => ({
    id: `rival-${i + 1}` as RivalId,
    trainerId: trainerId(`rival-${i + 1}`),
    name: `Rival ${i + 1}`,
    aiProfile: 'adaptive',
    regionOrder: [
      'tidewater',
      'terrace',
      'starwell',
      'fjord',
      'canopy',
      'sky-shelf',
      'iron-capital',
      'first-wilds',
    ],
    startFamilies: [
      REGION_FAMILIES[i * 7]?.familyId as FamilyId,
      REGION_FAMILIES[i * 7 + 3]?.familyId as FamilyId,
    ],
    startCareerTenths: 20 + 5 * i,
  }));
}

export const CAREER_DEPS = (saveSeed: number): CareerDeps => ({
  saveSeed,
  familiesOf: () => REGION_FAMILIES,
});

/** Five rivals advanced through the region's entry and its six hall crests. */
export function rivalsAtChampionship(
  saveSeed: number,
  band: LevelBand = bandFor(0),
  halls = 6,
): RivalState[] {
  let rivals = initRivals(rivalDefs(), saveSeed, band);
  const deps = CAREER_DEPS(saveSeed);
  rivals = advanceRivalCareers(rivals, { kind: 'regionEntered', regionId: REGION, k: 0, band }, deps);
  for (let h = 0; h < halls; h++)
    rivals = advanceRivalCareers(
      rivals,
      { kind: 'crest', regionId: REGION, hallIndex: h, hallCount: halls, k: 0, band },
      deps,
    );
  return rivals;
}

export function roster(
  saveSeed: number,
  o: { npcCount?: number; k?: number; rivals?: boolean } = {},
): EntrantSpec[] {
  const k = o.k ?? 0;
  const band = bandFor(k);
  const rivals =
    o.rivals === false ? [] : rivalsAtChampionship(saveSeed, band).map((r) => rivalEntrant(r, band, k));
  return generateEntrants({
    regionId: REGION,
    band,
    k,
    saveSeed,
    regionFamilies: REGION_FAMILIES,
    travelFamilies: TRAVEL_FAMILIES,
    rivals,
    returning: [],
    names: NAMES,
    ...(o.npcCount !== undefined ? { npcCount: o.npcCount } : {}),
  });
}

export function championship(saveSeed: number, o: { npcCount?: number } = {}): ChampionshipState {
  return createChampionship({
    regionId: REGION,
    k: 0,
    band: bandFor(0),
    saveSeed,
    entrants: roster(saveSeed, o),
    councilIds: COUNCIL,
    championId: CHAMPION,
  });
}
