/**
 * Tier 1, Basic: the best expected damage, type-aware (combos count both components at ×0.7);
 * switches only when every attack it has would do nothing to the foe (immunity); Rally at
 * low stamina; Rest when no attack is affordable.
 */
import type { BattleAction, SlotIndex, SlotRef, TurnCommand, TurnRequest } from '../../../contracts/battle';
import type { ComboId } from '../../../contracts/ids';
import { legalActionsFromView } from '../../battle/core';
import { COMBO_POWER_MUL } from '../../battle/features';
import { effectiveness } from '../../battle/types';
import { expectedDamage, legalCombosFromView } from '../../battle/view';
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
  return (
    0.85 *
    c.components.reduce(
      (s, m) => s + expectedDamage(ctx.view, user, m, target, ctx.data, pri, COMBO_POWER_MUL),
      0,
    )
  );
}

/** True when no affordable attack of `slot` can touch any foe (all immune). */
function walledByImmunity(ctx: Ctx, slot: SlotIndex): boolean {
  const me = ctx.view.own.active[slot];
  if (!me) return false;
  const foes = ctx.view.foe.active.filter((f) => f !== null && f.hpPct > 0);
  let attacks = 0;
  for (const { moveId, cost } of me.moveCosts) {
    const m = ctx.data.moves.get(moveId);
    if (!m || m.category === 'status' || cost > me.kindrel.stamina) continue;
    attacks++;
    if (foes.some((f) => effectiveness(ctx.data.typeChart, m.type, f?.types ?? []) > 0)) return false;
  }
  return attacks > 0;
}

export function basicTurn(ctx: Ctx, req: TurnRequest): TurnCommand {
  const actions = perSlot(req, (slot, again, taken) => {
    const legal = [
      ...legalActionsFromView(ctx.view, { slot, data: ctx.data }),
      ...legalCombosFromView(ctx.view, slot, ctx.data, ctx.memory.combos, ctx.registry),
    ].filter((a) => allowed(a, again, taken));
    if (!again && walledByImmunity(ctx, slot)) {
      const foes = ctx.view.foe.active.filter((f) => f !== null && f.hpPct > 0);
      for (const a of legal) {
        if (a.kind !== 'switch') continue;
        const b = ctx.view.own.bench.find((x) => x.rosterIndex === a.rosterIndex);
        const hits = b?.moveCosts.some((mc) => {
          const m = ctx.data.moves.get(mc.moveId);
          return (
            m !== undefined &&
            m.category !== 'status' &&
            foes.some((f) => effectiveness(ctx.data.typeChart, m.type, f?.types ?? []) > 0)
          );
        });
        if (hits) return a;
      }
    }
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
