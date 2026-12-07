/**
 * Tier 2, Smart: a 1-ply evaluation of every own option (moves, status moves, combos,
 * switches, Rest; items when low) against the single most likely foe action. The payoff
 * covers the KO race (Speed and priority order, faint chances), safe setup (setup is worth
 * less when the user is low), statuses, switching to resist and stamina budgeting. Calls are
 * rule-based on top: Withdraw carries a switch, then Coordinate when the allies' moves make a
 * cooperative combo (T25b), then Recover, Rally and Focus. Withdraw, Coordinate, Rally and Focus
 * are skipped once they would exceed `PAYOFF.CALL_RATE_TARGET` of the turns (T25).
 */
import type { BattleAction, SlotIndex, TurnCommand, TurnRequest } from '../../../contracts/battle';
import { WITHDRAW_KIND } from '../../battle/features';
import {
  bestIncomingMove,
  type Call,
  type Ctx,
  coopCommand,
  findCall,
  ownOptions,
  PAYOFF,
  payoff,
  predictFoe,
} from '../search';
import { allowed, perSlot } from './common';

/** Smart heals with an item at or below this HP per cent. */
export const SMART_ITEM_BELOW_PCT = 35;
/** Smart calls Rally below this stamina. */
export const SMART_RALLY_BELOW = 35;
/** Smart calls Focus for moves at or below this accuracy. */
export const SMART_FOCUS_AT_OR_BELOW = 80;

export function smartTurn(ctx: Ctx, req: TurnRequest): TurnCommand {
  const foeCmd = (predictFoe(ctx, { switches: false, perSlot: 1 })[0] as { cmd: TurnCommand }).cmd;
  const repeated = new Set(req.slots).size !== req.slots.length;
  const actions = perSlot(req, (slot, again, taken) => {
    const low = !repeated && (ctx.view.own.active[slot]?.hpPct ?? 100) <= SMART_ITEM_BELOW_PCT;
    const opts = ownOptions(ctx, slot, {
      switches: true,
      combos: true,
      items: low,
      withdraw: false,
      statusMoves: true,
    }).filter((o) => allowed(o.action, again, taken));
    let best: BattleAction = { kind: 'rest', slot };
    let bestV = Number.NEGATIVE_INFINITY;
    for (const o of opts) {
      const v = payoff(ctx, { actions: [o.action] }, foeCmd).value;
      if (v > bestV) {
        bestV = v;
        best = o.action;
      }
    }
    return best;
  });
  const cmd: TurnCommand = { actions };
  const call = ruleCall(ctx, actions);
  if (call) {
    cmd.call = call.call;
    if (call.actions) cmd.actions = call.actions;
    const r = call.replace;
    if (r && 'slot' in r && r.slot !== undefined)
      cmd.actions = actions.map((a) => ('slot' in a && a.slot === r.slot ? r : a));
  }
  return cmd;
}

interface RuleCall {
  call: Call;
  /** Withdraw: the action the incoming Kindrel takes in place of the switch. */
  replace?: BattleAction & { slot: SlotIndex };
  /** Coordinate: the actions re-aimed for the cooperative combo. */
  actions?: BattleAction[];
}

/** The Call rules of tier 2 (one Call per turn, the first rule that fires). */
export function ruleCall(ctx: Ctx, actions: readonly BattleAction[]): RuleCall | null {
  const p = ctx.profile;
  // A habit Call is dropped once it would be made on more than the target share of turns.
  const habit = (kind: string) => {
    const c = findCall(ctx, kind);
    return c && ctx.memory.callRateIfUsed(c.id, ctx.view.field.turn) <= PAYOFF.CALL_RATE_TARGET ? c : null;
  };
  const own = (slot: SlotIndex) => ({ side: ctx.me, slot });
  // Withdraw turns a plain switch into a switch plus an attack.
  const sw = actions.find((a) => a.kind === 'switch');
  const withdraw = habit(WITHDRAW_KIND);
  const slots = actions.flatMap((a) => ('slot' in a ? [a.slot] : []));
  const repeated = new Set(slots).size !== slots.length;
  if (sw && sw.kind === 'switch' && withdraw && !repeated) {
    const b = ctx.view.own.bench.find((x) => x.rosterIndex === sw.rosterIndex);
    const move = b ? bestIncomingMove(ctx, sw.slot, b) : null;
    if (move && move.kind === 'move')
      return {
        call: {
          callId: withdraw.id,
          withdraw: { kind: 'switch', slot: sw.slot, rosterIndex: sw.rosterIndex },
        },
        replace: move,
      };
  }
  // Coordinate when the allies' two moves make a cooperative combo (GDD v0.59).
  const coordinate = habit('coordinate');
  if (coordinate && !repeated) {
    const coop = coopCommand(ctx, { actions: [...actions] }, coordinate.id);
    if (coop?.call) return { call: coop.call, actions: coop.actions };
  }
  for (const a of actions) {
    if (!('slot' in a) || a.slot === undefined || a.kind === 'switch') continue;
    const me = ctx.view.own.active[a.slot];
    if (!me) continue;
    const recover = findCall(ctx, 'cure');
    if (recover && me.status !== null && me.status !== undefined)
      return { call: { callId: recover.id, target: own(a.slot) } };
    if (p.callUse < 0.7) continue;
    const rally = habit('restoreStamina');
    if (rally && a.kind !== 'rest' && me.kindrel.stamina < SMART_RALLY_BELOW)
      return { call: { callId: rally.id, target: own(a.slot) } };
    const focus = habit('skipAccuracy');
    if (focus && a.kind === 'move' && ctx.view.own.cp >= focus.cost + 1) {
      const m = ctx.data.moves.get(a.moveId);
      if (m && m.category !== 'status' && m.accuracy !== null && m.accuracy <= SMART_FOCUS_AT_OR_BELOW)
        return { call: { callId: focus.id, target: own(a.slot) } };
    }
  }
  return null;
}
