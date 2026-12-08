/**
 * Tier 1, Basic: the best expected damage, type-aware (combos count both components at full power);
 * never switches by choice (owner direction v0.64); Rally at low stamina; Rest when no attack is affordable.
 */
import type { BattleAction, SlotIndex, SlotRef, TurnCommand, TurnRequest } from '../../../contracts/battle';
import type { ComboId } from '../../../contracts/ids';
import { legalActionsFromView } from '../../battle/core';
import { expectedDamage, legalCombosFromView } from '../../battle/view';
import { basicPlanAction } from '../plan';
import { type Ctx, findCall } from '../search';
import { allowed, perSlot } from './common';

/** Basic calls Rally below this stamina. */
export const BASIC_RALLY_BELOW = 30;

function damageOf(ctx: Ctx, a: BattleAction): number {
  if (a.kind !== 'move' && a.kind !== 'combo') return 0;
  const target: SlotRef | undefined =
    a.target && a.target.side === ctx.foe
      ? a.target
      : (() => {
          const i = ctx.view.foe.active.findIndex((f) => f !== null && f.hpPct > 0);
          return i < 0 ? undefined : { side: ctx.foe, slot: i as SlotIndex };
        })();
  if (!target) return 0;
  const user = { side: ctx.me, slot: a.slot };
  const pri = ctx.beliefs.priors;
  if (a.kind === 'move') {
    const m = ctx.data.moves.get(a.moveId);
    if (!m || m.category === 'status') return 0;
    return expectedDamage(ctx.view, user, a.moveId, target, ctx.data, pri);
  }
  const c = ctx.view.own.active[a.slot]?.kindrel.combos.find((x) => x.comboId === (a.comboId as ComboId));
  if (!c) return 0;
  return c.components.reduce((s, m) => s + expectedDamage(ctx.view, user, m, target, ctx.data, pri), 0);
}

export function basicTurn(ctx: Ctx, req: TurnRequest): TurnCommand {
  const actions = perSlot(req, (slot, again, taken) => {
    const legal = [
      ...legalActionsFromView(ctx.view, { slot, data: ctx.data }),
      ...legalCombosFromView(ctx.view, slot, ctx.data, ctx.memory.combos, ctx.registry),
    ].filter((a) => allowed(a, again, taken));
    // A planned trainer opens with its key field move or sets up its win condition (LEADERS-CORE).
    const planned = again ? null : basicPlanAction(ctx.plan, ctx.view, slot);
    if (
      planned &&
      legal.some((a) => a.kind === 'move' && planned.kind === 'move' && a.moveId === planned.moveId)
    )
      return planned;
    // Basic never switches by choice (owner direction v0.64: tiers below Smart).
    let best: BattleAction = { kind: 'rest', slot };
    let bestDmg = 0;
    for (const a of legal) {
      const d = damageOf(ctx, a);
      if (d > bestDmg) {
        best = a;
        bestDmg = d;
      }
    }
    return best;
  });
  const cmd: TurnCommand = { actions };
  const rally = findCall(ctx, 'restoreStamina');
  if (rally) {
    const low = actions.find((a) => {
      if (a.kind === 'rest' || !('slot' in a) || a.slot === undefined) return false;
      const k = ctx.view.own.active[a.slot]?.kindrel;
      return k !== undefined && k.stamina < BASIC_RALLY_BELOW;
    });
    if (low && 'slot' in low && low.slot !== undefined)
      cmd.call = { callId: rally.id, target: { side: ctx.me, slot: low.slot } };
  }
  return cmd;
}
