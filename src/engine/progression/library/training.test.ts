import { describe, expect, it } from 'vitest';
import { TRAINING_FEE_BY_RANK } from '../../../../content/economy/prices';
import { moveId } from '../../../contracts/ids';
import type { Kindrel } from '../../../contracts/kindrel';
import { newWallet } from '../../economy/wallet';
import { masteryRank, TRAINING_MAX_RANK } from './mastery';
import { trainableMoves, trainingFee, trainMove } from './training';

const k = (pts: number[]): Kindrel =>
  ({ library: pts.map((p, i) => ({ moveId: moveId(`m${i}`), masteryPts: p })) }) as unknown as Kindrel;

describe('mastery training (GDD §14 v0.32; track ECON)', () => {
  it('charges a fee for each rank up to the training cap and none beyond', () => {
    expect(TRAINING_MAX_RANK).toBe(2);
    expect(trainingFee(0)).toBe(TRAINING_FEE_BY_RANK[1]);
    expect(trainingFee(1)).toBe(TRAINING_FEE_BY_RANK[2]);
    expect(trainingFee(2)).toBeUndefined();
    expect(trainingFee(5)).toBeUndefined();
    expect(trainingFee(-1)).toBeUndefined();
  });

  it('raises one move one rank, pays the fee, and leaves the rest alone', () => {
    const r = trainMove(k([0, 30]), moveId('m0'), newWallet(1000));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.rank).toBe(1);
    expect(masteryRank(r.kindrel.library[0]?.masteryPts ?? 0)).toBe(1);
    expect(r.kindrel.library[1]?.masteryPts).toBe(30);
    expect(r.wallet.marks).toBe(1000 - (TRAINING_FEE_BY_RANK[1] ?? 0));
    const r2 = trainMove(r.kindrel, moveId('m0'), r.wallet);
    expect(r2.ok && masteryRank(r2.kindrel.library[0]?.masteryPts ?? 0)).toBe(2);
  });

  it('never trains past rank 2 and never lowers battle-earned points', () => {
    expect(trainMove(k([20]), moveId('m0'), newWallet(1000))).toEqual({ ok: false, reason: 'atTrainingCap' });
    expect(trainMove(k([50]), moveId('m0'), newWallet(1000))).toEqual({ ok: false, reason: 'atTrainingCap' });
    const r = trainMove(k([12]), moveId('m0'), newWallet(1000));
    expect(r.ok && r.kindrel.library[0]?.masteryPts).toBe(20);
    expect(trainableMoves(k([0, 8, 20, 80])).map((m) => m.moveId)).toEqual(['m0', 'm1']);
  });

  it('refuses without the marks or the move', () => {
    expect(trainMove(k([0]), moveId('m0'), newWallet(0))).toEqual({ ok: false, reason: 'cannotAfford' });
    expect(trainMove(k([0]), moveId('zz'), newWallet(1000))).toEqual({ ok: false, reason: 'notLearned' });
  });
});
