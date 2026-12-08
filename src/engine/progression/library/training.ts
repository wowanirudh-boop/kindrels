/**
 * Mastery training (design document §14 v0.32; track ECON): a coach raises a learned move's
 * mastery one rank at a time, for marks, never past `TRAINING_MAX_RANK`. Battle use is the only
 * way past it. Training never lowers points earned in battle (`applyTraining`).
 */
import { TRAINING_FEE_BY_RANK } from '../../../../content/economy/prices';
import type { MoveId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import { spend, type WalletState } from '../../economy/wallet';
import { applyTraining, type MasteryRank, masteryRank, pointsForRank, TRAINING_MAX_RANK } from './mastery';

/** The fee to train a move from `rank` to the next rank, or undefined when training cannot. */
export function trainingFee(
  rank: number,
  fees: readonly number[] = TRAINING_FEE_BY_RANK,
): number | undefined {
  if (!Number.isInteger(rank) || rank < 0 || rank >= TRAINING_MAX_RANK) return undefined;
  return fees[rank + 1];
}

export interface TrainableMove {
  readonly moveId: MoveId;
  readonly rank: MasteryRank;
  /** The fee for the next rank. */
  readonly fee: number;
}

/** The Kindrel's learned moves that training can still raise, in library order. */
export function trainableMoves(k: Pick<Kindrel, 'library'>, fees?: readonly number[]): TrainableMove[] {
  const out: TrainableMove[] = [];
  for (const e of k.library) {
    const rank = masteryRank(e.masteryPts);
    const fee = trainingFee(rank, fees);
    if (fee !== undefined) out.push({ moveId: e.moveId, rank, fee });
  }
  return out;
}

export type TrainResult =
  | {
      readonly ok: true;
      readonly kindrel: Kindrel;
      readonly wallet: WalletState;
      readonly rank: MasteryRank;
      readonly fee: number;
    }
  | { readonly ok: false; readonly reason: 'notLearned' | 'atTrainingCap' | 'cannotAfford' };

/** Trains one move one rank: pays the fee and raises its points to the next rank's threshold. */
export function trainMove(
  k: Kindrel,
  moveId: MoveId,
  wallet: WalletState,
  fees?: readonly number[],
): TrainResult {
  const i = k.library.findIndex((e) => e.moveId === moveId);
  const entry = k.library[i];
  if (!entry) return { ok: false, reason: 'notLearned' };
  const rank = masteryRank(entry.masteryPts);
  const fee = trainingFee(rank, fees);
  if (fee === undefined) return { ok: false, reason: 'atTrainingCap' };
  const after = spend(wallet, fee);
  if (!after) return { ok: false, reason: 'cannotAfford' };
  const next = (rank + 1) as MasteryRank;
  const trained = applyTraining(entry, pointsForRank(next) - entry.masteryPts);
  const library = k.library.map((e, j) => (j === i ? trained : e));
  return { ok: true, kindrel: { ...k, library }, wallet: after, rank: next, fee };
}

/**
 * Extra mastery from a drill (track CLASS: the Beastmaster's field perk, "training facilities
 * give extra mastery progress"): `share` of the points between the move's rank and the next is
 * added, rounded down to a whole point, and always kept below the next rank's threshold. Training
 * still never raises a rank past `TRAINING_MAX_RANK`; only battle use does.
 */
export function withTrainingBonus(k: Kindrel, moveId: MoveId, share: number): Kindrel {
  if (!(share > 0)) return k;
  const i = k.library.findIndex((e) => e.moveId === moveId);
  const entry = k.library[i];
  if (!entry) return k;
  const rank = masteryRank(entry.masteryPts);
  if (rank >= 5) return k;
  const lo = pointsForRank(rank);
  const hi = pointsForRank((rank + 1) as MasteryRank);
  const bonus = Math.floor(share * (hi - lo));
  if (bonus <= 0) return k;
  const pts = Math.min(hi - 1, entry.masteryPts + bonus);
  if (pts <= entry.masteryPts) return k;
  const library = k.library.map((e, j) => (j === i ? { ...e, masteryPts: pts } : e));
  return { ...k, library };
}
