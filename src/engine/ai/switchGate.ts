/**
 * The AI switch gate (owner direction v0.64, track SWITCH-K). On top of the legal-action
 * limits (settle lock and cap, `battle/core/switching.ts`), an AI trainer switches by choice
 * only when both hold:
 * 1. its Kindrel in the slot takes super-effective damage from a foe's known moves or
 *    same-type (STAB) types, or has no attack better than "not very effective";
 * 2. the switch-in resists or is immune to that threat and has a neutral-or-better attack.
 * A merely unfavourable matchup is not enough. Tiers below `SWITCH_RULES.AI_MIN_TIER` never
 * switch by choice (their code paths simply never pick a switch).
 */
import type {
  BattleData,
  OwnKindrelView,
  PublicKindrelView,
  SideView,
  SlotIndex,
} from '../../contracts/battle';
import type { TypeId } from '../../contracts/ids';
import { effectiveness } from '../battle/types';

/** What the gate reads of a decision context (`search.ts`'s `Ctx` has it). */
export interface GateCtx {
  view: SideView;
  data: BattleData;
}

function foesOf(ctx: GateCtx): PublicKindrelView[] {
  return ctx.view.foe.active.filter((f): f is PublicKindrelView => f !== null && f.hpPct > 0);
}

/** The attack types a foe is known to have: its revealed damaging moves and its own types. */
function threatTypes(ctx: GateCtx, f: PublicKindrelView): TypeId[] {
  const out = new Set<TypeId>(f.types);
  for (const id of f.revealedMoves) {
    const m = ctx.data.moves.get(id);
    if (m && m.category !== 'status' && m.power > 0) out.add(m.type);
  }
  return [...out];
}

/** The best type multiplier any of the Kindrel's damaging moves has against any foe. */
function bestAttack(ctx: GateCtx, k: OwnKindrelView, foes: readonly PublicKindrelView[]): number {
  let best = 0;
  for (const { moveId } of k.moveCosts) {
    const m = ctx.data.moves.get(moveId);
    if (!m || m.category === 'status' || m.power <= 0) continue;
    for (const f of foes)
      best = Math.max(best, effectiveness(ctx.data.typeChart, m.type, f.types, f.ability));
  }
  return best;
}

/** The threats that justify switching the Kindrel in `slot` out, or null when none does. */
export function switchThreat(ctx: GateCtx, slot: SlotIndex): { types: TypeId[]; walled: boolean } | null {
  const me = ctx.view.own.active[slot];
  const foes = foesOf(ctx);
  if (!me || foes.length === 0) return null;
  const chart = ctx.data.typeChart;
  const all = [...new Set(foes.flatMap((f) => threatTypes(ctx, f)))];
  const superEffective = all.filter((t) => effectiveness(chart, t, me.types, me.ability) > 1);
  const walled = bestAttack(ctx, me, foes) < 1;
  if (superEffective.length > 0) return { types: superEffective, walled };
  if (walled) return { types: foes.flatMap((f) => [...f.types]), walled };
  return null;
}

/** Whether the AI may switch the Kindrel in `slot` out for the bench member `incoming`. */
export function aiSwitchJustified(ctx: GateCtx, slot: SlotIndex, incoming: OwnKindrelView): boolean {
  const threat = switchThreat(ctx, slot);
  if (!threat || incoming.kindrel.hp <= 0) return false;
  const chart = ctx.data.typeChart;
  if (!threat.types.every((t) => effectiveness(chart, t, incoming.types, incoming.ability) < 1)) return false;
  return bestAttack(ctx, incoming, foesOf(ctx)) >= 1;
}
