/**
 * The final stage (trainers-competition draft §3.7; REVIEW.md D7, minor resolution m7). After
 * the High Council the player meets the champion and one or more persistent rivals:
 *
 * - every rival who finished in the bracket's top three is in it;
 * - if none did, the best-placed rival challenges anyway, so the stage always has a rival;
 * - each rival is simulated against the champion by the rating model: a rival who wins faces
 *   the player after the champion, otherwise before. The title never changes hands (D11).
 */
import { type LevelBand, levelAt } from '../../contracts/bands';
import type { RivalId, TrainerId } from '../../contracts/ids';
import type { TrainerRole } from '../../contracts/trainer';
import { aiTierFor } from '../scaling';
import { type BracketState, finishRank, placings } from './bracket';
import { type EntrantSpec, matchSeed, RATING, simulateMatch } from './entrant';

export interface FinalBattle {
  trainerId: TrainerId;
  role: 'champion' | 'rival';
  rivalId?: RivalId;
}

/** Band positions of the High Council members in order (draft §3.7: 0.96–0.99), per mille. */
export const COUNCIL_BAND_POS: readonly number[] = Object.freeze([960, 970, 980, 990]);
/** The champion's band position. */
export const CHAMPION_BAND_POS = 1000;
/**
 * A regional champion's band position (integrator ruling P6, provisional, track T25c): the ace
 * sits at most 2 levels above the player's expected ace (band position 900) at every k, so no
 * longer at the top of the band. The global championship keeps `CHAMPION_BAND_POS`.
 */
export const REGIONAL_CHAMPION_BAND_POS = 930;
/** Rating tier index of the High Council and the champion: above an S entrant's 4. */
export const STAFF_TIER_INDEX: Readonly<Record<'councillor' | 'champion', number>> = Object.freeze({
  councillor: 5,
  champion: 6,
});

/** The rating-model strength of a High Council member or the champion. */
export function staffRating(
  role: 'councillor' | 'champion',
  relPos: number,
  band: LevelBand,
  k: number,
): number {
  const ai = aiTierFor(role as TrainerRole, k, 'normal');
  return (
    RATING.base +
    RATING.perTier * STAFF_TIER_INDEX[role] +
    RATING.perAiTier * ai +
    RATING.perLevelAboveBandLo * (levelAt(band, relPos) - band.lo)
  );
}

export interface FinalOrderInput {
  regionId: string;
  saveSeed: number;
  attempt: number;
  bracket: BracketState;
  entrants: readonly EntrantSpec[];
  championId: TrainerId;
  championRating: number;
}

/** The final stage's rivals, best placed first: the top-three rivals, or the best-placed one. */
export function finalStageRivals(bracket: BracketState, entrants: readonly EntrantSpec[]): EntrantSpec[] {
  const rivals = entrants.filter((e) => e.source === 'rival');
  if (rivals.length === 0) return [];
  const top = placings(bracket) ?? [];
  const inTop = top.flatMap((id) => rivals.filter((r) => r.id === id));
  if (inTop.length > 0) return inTop;
  const rank = (e: EntrantSpec) => finishRank(bracket, e.id) ?? Number.MAX_SAFE_INTEGER;
  const best = [...rivals].sort(
    (a, b) => rank(a) - rank(b) || b.rating - a.rating || (a.id < b.id ? -1 : 1),
  )[0];
  return best ? [best] : [];
}

/** The ordered final stage: rivals who lose to the champion in simulation, the champion, then the rest. */
export function buildFinalOrder(input: FinalOrderInput): FinalBattle[] {
  const before: FinalBattle[] = [];
  const after: FinalBattle[] = [];
  for (const r of finalStageRivals(input.bracket, input.entrants)) {
    const seed = matchSeed(input.saveSeed, input.regionId, input.attempt, `final:${r.id}`);
    const beatsChampion = simulateMatch(r, { rating: input.championRating }, seed) === 'a';
    const battle: FinalBattle = {
      trainerId: r.id,
      role: 'rival',
      ...(r.rivalId !== undefined ? { rivalId: r.rivalId } : {}),
    };
    (beatsChampion ? after : before).push(battle);
  }
  return [...before, { trainerId: input.championId, role: 'champion' }, ...after];
}
