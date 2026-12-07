/**
 * Fixtures for the endgame sims (track T27): a save that has completed all eight regions, with
 * the five rivals' careers stepped through every region, each region's championship played to
 * completion, and authored champions and High Councils.
 */
import { bandFor } from '../../../src/contracts/bands';
import { REGION_IDS, type RegionId, type TrainerId, trainerId } from '../../../src/contracts/ids';
import type { TrainerDef } from '../../../src/contracts/trainer';
import {
  beginBattle,
  type ChampionshipState,
  createChampionship,
  currentBattle,
  finishRank,
  generateEntrants,
  type RegionalRecord,
  register,
  reportBattle,
} from '../../../src/engine/competition';
import { advanceRivalCareers, initRivals, type RivalState, rivalEntrant } from '../../../src/engine/rivals';
import { CAREER_DEPS, NAMES, REGION_FAMILIES, rivalDefs, TRAVEL_FAMILIES } from '../competition/fixtures';

/** The order the fixture save completed the regions in (standard five, then advanced three). */
export const COMPLETION_ORDER: readonly RegionId[] = REGION_IDS;
const HALLS = 6;
const ROSTER = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'];

function staffDef(id: string, role: 'champion' | 'councillor', regionId: RegionId, n: number): TrainerDef {
  const fams = REGION_FAMILIES.slice((n * 5) % REGION_FAMILIES.length).concat(REGION_FAMILIES);
  return {
    id: trainerId(id),
    name: `${role === 'champion' ? 'Champion' : 'Councillor'} of ${regionId}${role === 'councillor' ? ` ${n}` : ''}`,
    title: role === 'champion' ? 'Champion' : 'High Councillor',
    role,
    regionId,
    relLevel: [1000, 1000],
    storyPos: 1000,
    aiProfile: 'adaptive',
    team: { members: fams.slice(0, 8).map((f) => ({ familyId: f.familyId })) },
    format: 'singles',
    intro: [],
    defeat: [],
  };
}

export const championOf = (r: RegionId): TrainerId => trainerId(`${r}-champion`);

/** Plays a regional championship with a player who wins every battle. */
function playThrough(s: ChampionshipState): ChampionshipState {
  let state = register(s);
  for (let n = 0; n < 50 && currentBattle(state); n++)
    state = reportBattle(beginBattle(state, ROSTER), true).state;
  if (state.stage !== 'complete') throw new Error('regional fixture championship did not complete');
  return state;
}

export interface EndgameSave {
  saveSeed: number;
  regions: RegionalRecord[];
  rivals: RivalState[];
}

/** A save after all eight regional championships. Deterministic for the seed. */
export function completedSave(saveSeed: number): EndgameSave {
  const deps = CAREER_DEPS(saveSeed);
  let rivals = initRivals(rivalDefs(), saveSeed, bandFor(0));
  const regions: RegionalRecord[] = [];
  COMPLETION_ORDER.forEach((regionId, k) => {
    const band = bandFor(k);
    rivals = advanceRivalCareers(rivals, { kind: 'regionEntered', regionId, k, band }, deps);
    for (let h = 0; h < HALLS; h++)
      rivals = advanceRivalCareers(
        rivals,
        { kind: 'crest', regionId, hallIndex: h, hallCount: HALLS, k, band },
        deps,
      );
    const entrants = generateEntrants({
      regionId,
      band,
      k,
      saveSeed,
      regionFamilies: REGION_FAMILIES,
      travelFamilies: TRAVEL_FAMILIES,
      rivals: rivals.map((r) => rivalEntrant(r, band, k)),
      returning: [],
      names: NAMES,
    });
    const council = [1, 2, 3, 4].map((n) => staffDef(`${regionId}-council-${n}`, 'councillor', regionId, n));
    const champion = staffDef(championOf(regionId), 'champion', regionId, 0);
    const championship = playThrough(
      createChampionship({
        regionId,
        k,
        band,
        saveSeed,
        entrants,
        councilIds: council.map((c) => c.id),
        championId: champion.id,
      }),
    );
    const finishes: Record<string, number> = {};
    for (const r of rivals) {
      const rank = championship.bracket ? finishRank(championship.bracket, r.trainerId) : null;
      if (rank !== null) finishes[r.id] = rank;
    }
    rivals = advanceRivalCareers(rivals, { kind: 'championshipEnd', regionId, k, band, finishes }, deps);
    regions.push({ regionId, k, champion, council, championship });
  });
  return { saveSeed, regions, rivals };
}
