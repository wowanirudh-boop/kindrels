/**
 * Legal actions for the singles core, from the engine's state (to validate commands) and
 * from a side's view (for agents). The universal actions: Rest is always legal; Strain only
 * when no equipped move is affordable (§3.2).
 */
import type { BattleAction, BattleData, SideId, SideView, TurnCommand } from '../../../contracts/battle';
import { moveStaminaCost } from './stamina';
import { activeAt, type BattleState, isAble, type SideState } from './state';
import type { CoreOwnKindrelView } from './view';

/** Action kinds the core resolves; the rest arrive with later tracks (T7 and on). */
export const CORE_ACTION_KINDS = ['move', 'switch', 'rest', 'strain'] as const;

export class IllegalCommandError extends Error {
  override name = 'IllegalCommandError';
}

function switchTargets(side: SideState): number[] {
  return side.roster
    .filter((ks) => isAble(ks) && !side.active.includes(ks.rosterIndex))
    .map((ks) => ks.rosterIndex);
}

/** Every legal action for slot 0 of a side, from the engine's state. */
export function legalActions(state: BattleState, side: SideId, data: BattleData): BattleAction[] {
  const ks = activeAt(state, side, 0);
  if (!ks || !isAble(ks)) return [];
  const out: BattleAction[] = [];
  for (const em of ks.k.moves) {
    const def = data.moves.get(em.moveId);
    if (def && moveStaminaCost(def, em, ks) <= ks.k.stamina)
      out.push({ kind: 'move', slot: 0, moveId: em.moveId });
  }
  if (out.length === 0) out.push({ kind: 'strain', slot: 0 });
  out.push({ kind: 'rest', slot: 0 });
  for (const rosterIndex of switchTargets(state.sides[side]))
    out.push({ kind: 'switch', slot: 0, rosterIndex });
  return out;
}

/** The same list, from what the side can see (uses the core's view fields). */
export function legalActionsFromView(view: SideView): BattleAction[] {
  const me = view.own.active[0] as CoreOwnKindrelView | null | undefined;
  if (!me || me.kindrel.hp <= 0) return [];
  const out: BattleAction[] = [];
  for (const { moveId, cost } of me.moveCosts)
    if (cost <= me.kindrel.stamina) out.push({ kind: 'move', slot: 0, moveId });
  if (out.length === 0) out.push({ kind: 'strain', slot: 0 });
  out.push({ kind: 'rest', slot: 0 });
  for (const b of view.own.bench as CoreOwnKindrelView[])
    if (b.kindrel.hp > 0) out.push({ kind: 'switch', slot: 0, rosterIndex: b.rosterIndex });
  return out;
}

/** Legal replacements for an empty slot, from the view. */
export function replacementOptions(view: SideView): number[] {
  return (view.own.bench as CoreOwnKindrelView[]).filter((b) => b.kindrel.hp > 0).map((b) => b.rosterIndex);
}

function sameAction(a: BattleAction, b: BattleAction): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'move' && b.kind === 'move') return a.moveId === b.moveId;
  if (a.kind === 'switch' && b.kind === 'switch') return a.rosterIndex === b.rosterIndex;
  return true;
}

/** Throws unless the command is one legal action for slot 0 and no Call. */
export function validateCommand(
  state: BattleState,
  side: SideId,
  cmd: TurnCommand,
  data: BattleData,
): BattleAction {
  if (cmd.call !== undefined)
    throw new IllegalCommandError(`side ${side}: Calls are not supported by the core yet`);
  if (cmd.actions.length !== 1)
    throw new IllegalCommandError(`side ${side}: expected 1 action, got ${cmd.actions.length}`);
  const action = cmd.actions[0] as BattleAction;
  if (!(CORE_ACTION_KINDS as readonly string[]).includes(action.kind))
    throw new IllegalCommandError(`side ${side}: action "${action.kind}" is not supported by the core yet`);
  if ('slot' in action && action.slot !== 0)
    throw new IllegalCommandError(`side ${side}: singles has only slot 0`);
  if (!legalActions(state, side, data).some((l) => sameAction(l, action)))
    throw new IllegalCommandError(
      `side ${side}: illegal action ${JSON.stringify(action)} on turn ${state.turn}`,
    );
  return action;
}
