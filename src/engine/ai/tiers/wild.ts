/** Tier 0, Wild: weighted random among affordable damaging moves (weight = power × accuracy); no Calls. */
import type { BattleAction, SlotIndex, TurnCommand, TurnRequest } from '../../../contracts/battle';
import type { Rng } from '../../../contracts/rng';
import { legalActionsFromView } from '../../battle/core';
import type { Ctx } from '../search';
import { allowed, perSlot, weightedPick } from './common';

export function wildTurn(ctx: Ctx, req: TurnRequest, rng: Rng): TurnCommand {
  const actions = perSlot(req, (slot: SlotIndex, again, taken) => {
    const moves: BattleAction[] = [];
    const weights: number[] = [];
    for (const a of legalActionsFromView(ctx.view, { slot, data: ctx.data })) {
      if (a.kind !== 'move' || !allowed(a, again, taken)) continue;
      const m = ctx.data.moves.get(a.moveId);
      if (!m || m.category === 'status' || m.power <= 0) continue;
      moves.push(a);
      weights.push(m.power * ((m.accuracy ?? 100) / 100));
    }
    if (moves.length === 0) return { kind: 'rest', slot };
    return weightedPick(moves, weights, rng);
  });
  return { actions };
}
