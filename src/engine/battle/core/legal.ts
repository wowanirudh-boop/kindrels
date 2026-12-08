/**
 * Legal actions, from the engine's state (to validate commands) and from a side's view (for
 * agents). The universal actions: Rest is always legal; Strain only when no equipped move is
 * usable (§3.2). A charging Kindrel's command is replaced by its release, so its view lists
 * only that action. Provoked Kindrels cannot use status moves; bound ones cannot switch. In
 * Voluntary switches obey the settle lock and the cap (`switching.ts`, v0.64). In
 * doubles a command names a target slot for `foe`, `anyOther` and `selfOrAlly` moves (and
 * may for Strain); left out, the engine picks the first able foe or the user.
 */
import type {
  BattleAction,
  BattleData,
  OwnKindrelView,
  SideId,
  SideView,
  SlotIndex,
  SlotRef,
  TurnCommand,
} from '../../../contracts/battle';
import type { MoveId } from '../../../contracts/ids';
import type { Target } from '../../../contracts/move';
import { legalTargets } from '../doubles/targeting';
import { DEFAULT_EFFECTS } from '../effects/kinds';
import type { EffectRegistry } from '../effects/registry';
import { staminaCostOf } from '../effects/talents';
import { activeAt, type BattleState, isAble, type KindrelState, ownsForSlot, type SideState } from './state';
import { switchBlock, switchBlockFromView } from './switching';

/** Action kinds the core resolves itself; Calls, combos, items, capture and run are T13's features. */
export const CORE_ACTION_KINDS = ['move', 'switch', 'rest', 'strain'] as const;

export class IllegalCommandError extends Error {
  override name = 'IllegalCommandError';
}

function switchTargets(side: SideState, slot: number): number[] {
  return side.roster
    .filter(
      (ks) => isAble(ks) && !side.active.includes(ks.rosterIndex) && ownsForSlot(side, slot, ks.rosterIndex),
    )
    .map((ks) => ks.rosterIndex);
}

/** Moves the Kindrel can use now: affordable, and not status moves while provoked. */
function usableMoves(ks: KindrelState, data: BattleData, registry: EffectRegistry): MoveId[] {
  const out: MoveId[] = [];
  for (const em of ks.k.moves) {
    const def = data.moves.get(em.moveId);
    if (!def || staminaCostOf(registry, ks, def, em) > ks.k.stamina) continue;
    if (ks.volatiles.provoked && def.category === 'status') continue;
    out.push(em.moveId);
  }
  return out;
}

/** Every legal action for one slot of a side, from the engine's state (targets left out). */
export function legalActions(
  state: BattleState,
  side: SideId,
  data: BattleData,
  slot: SlotIndex = 0,
  registry: EffectRegistry = DEFAULT_EFFECTS,
): BattleAction[] {
  const ks = activeAt(state, side, slot);
  if (!ks || !isAble(ks)) return [];
  return legalActionsOf(state, ks, data, slot, registry);
}

/** The same list for a given Kindrel in a slot (Withdraw asks for the incoming one). */
export function legalActionsOf(
  state: BattleState,
  ks: KindrelState,
  data: BattleData,
  slot: SlotIndex,
  registry: EffectRegistry = DEFAULT_EFFECTS,
): BattleAction[] {
  const out: BattleAction[] = usableMoves(ks, data, registry).map((moveId) => ({
    kind: 'move',
    slot,
    moveId,
  }));
  if (out.length === 0) out.push({ kind: 'strain', slot });
  out.push({ kind: 'rest', slot });
  if (!ks.volatiles.bound && !switchBlock(state, ks))
    for (const rosterIndex of switchTargets(state.sides[ks.side], slot))
      out.push({ kind: 'switch', slot, rosterIndex });
  return out;
}

export interface ViewLegalOptions {
  slot?: SlotIndex;
  /** The catalog: needed to drop status moves while provoked and to list doubles targets. */
  data?: BattleData;
}

function viewTargets(view: SideView, me: OwnKindrelView, target: Target): SlotRef[] {
  const foe: SideId = view.side === 0 ? 1 : 0;
  const ours: SlotRef[] = [];
  const theirs: SlotRef[] = [];
  view.own.active.forEach((k, slot) => {
    if (k && k.kindrel.hp > 0) ours.push({ side: view.side, slot: slot as SlotIndex });
  });
  view.foe.active.forEach((k, slot) => {
    if (k && k.hpPct > 0) theirs.push({ side: foe, slot: slot as SlotIndex });
  });
  if (target === 'foe') return theirs;
  if (target === 'selfOrAlly') return ours;
  if (target === 'anyOther')
    return [...ours.filter((r) => view.own.active[r.slot]?.uid !== me.uid), ...theirs];
  return [];
}

/** The same list, from what the side can see. In doubles, with `data`, one entry per target. */
export function legalActionsFromView(view: SideView, opts: ViewLegalOptions = {}): BattleAction[] {
  const slot = opts.slot ?? 0;
  const me = view.own.active[slot];
  if (!me || me.kindrel.hp <= 0) return [];
  // A charging Kindrel releases its charge: that is its only action (track T13c).
  if (me.charging) return [{ ...me.charging, slot } as BattleAction];
  const doubles = view.format === 'doubles';
  const out: BattleAction[] = [];
  for (const { moveId, cost } of me.moveCosts) {
    if (cost > me.kindrel.stamina) continue;
    const def = opts.data?.moves.get(moveId);
    if (def && me.volatiles.includes('provoked') && def.category === 'status') continue;
    const targets = doubles && def ? viewTargets(view, me, def.target) : [];
    if (targets.length > 0) for (const target of targets) out.push({ kind: 'move', slot, moveId, target });
    else out.push({ kind: 'move', slot, moveId });
  }
  if (out.length === 0) out.push({ kind: 'strain', slot });
  out.push({ kind: 'rest', slot });
  if (!me.volatiles.includes('bound') && !switchBlockFromView(view, slot))
    for (const b of view.own.bench)
      if (b.kindrel.hp > 0) out.push({ kind: 'switch', slot, rosterIndex: b.rosterIndex });
  return out;
}

/** Legal replacements for empty slots, from the view. */
export function replacementOptions(view: SideView): number[] {
  return view.own.bench.filter((b) => b.kindrel.hp > 0).map((b) => b.rosterIndex);
}

export function sameAction(a: BattleAction, b: BattleAction): boolean {
  if (a.kind !== b.kind) return false;
  if (a.kind === 'move' && b.kind === 'move') return a.moveId === b.moveId;
  if (a.kind === 'switch' && b.kind === 'switch') return a.rosterIndex === b.rosterIndex;
  return true;
}

export function checkTarget(
  state: BattleState,
  ks: KindrelState,
  action: BattleAction,
  data: BattleData,
): boolean {
  if (action.kind !== 'move' && action.kind !== 'strain') return true;
  const target = action.target;
  if (target === undefined) return true;
  const shape: Target = action.kind === 'strain' ? 'foe' : (data.moves.get(action.moveId)?.target ?? 'self');
  const legal = legalTargets(state, ks, shape);
  return legal?.some((r) => r.side === target.side && r.slot === target.slot) ?? false;
}

/**
 * Throws unless the command has exactly one legal action for each requested slot and no
 * Call, and no two slots switch to the same Kindrel. Returns the actions in slot order.
 */
export function validateCommand(
  state: BattleState,
  side: SideId,
  cmd: TurnCommand,
  data: BattleData,
  slots: readonly SlotIndex[] = [0],
): BattleAction[] {
  if (cmd.call !== undefined)
    throw new IllegalCommandError(`side ${side}: Calls are not supported by the core yet`);
  if (cmd.actions.length !== slots.length)
    throw new IllegalCommandError(
      `side ${side}: expected ${slots.length} action(s), got ${cmd.actions.length}`,
    );
  const bySlot = new Map<SlotIndex, BattleAction>();
  for (const action of cmd.actions) {
    if (!(CORE_ACTION_KINDS as readonly string[]).includes(action.kind))
      throw new IllegalCommandError(`side ${side}: action "${action.kind}" is not supported by the core yet`);
    const slot = 'slot' in action ? action.slot : -1;
    if (!slots.includes(slot as SlotIndex) || bySlot.has(slot as SlotIndex))
      throw new IllegalCommandError(
        slots.length === 1 && slot !== 0
          ? `side ${side}: singles has only slot 0`
          : `side ${side}: no action expected for slot ${slot}, or two for it`,
      );
    const ks = activeAt(state, side, slot as SlotIndex) as KindrelState;
    if (
      !legalActions(state, side, data, slot as SlotIndex).some((l) => sameAction(l, action)) ||
      !checkTarget(state, ks, action, data)
    )
      throw new IllegalCommandError(
        `side ${side}: illegal action ${JSON.stringify(action)} on turn ${state.turn}`,
      );
    bySlot.set(slot as SlotIndex, action);
  }
  const switches = cmd.actions
    .filter((a) => a.kind === 'switch')
    .map((a) => (a as { rosterIndex: number }).rosterIndex);
  if (new Set(switches).size !== switches.length)
    throw new IllegalCommandError(`side ${side}: two slots switch to the same Kindrel`);
  return slots.map((s) => bySlot.get(s) as BattleAction);
}
