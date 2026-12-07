/**
 * Targeting (combat draft §3.7). With at most two slots per side every Kindrel is adjacent
 * to every other, so there is no adjacency logic. Singles is the same code with one slot.
 *
 * - Spread moves (allFoes, allOthers) take ×0.75 when they have more than one target at
 *   execution; allOthers also hits the ally (friendly fire).
 * - A single-target foe move whose target has fainted goes to the other able foe, else it
 *   fails. A switched slot is hit as it stands: the incoming Kindrel takes the move.
 * - Ally-targeted moves with no able ally fail.
 * - A foe holding drawFire redirects single-target foe moves to itself; spread moves are
 *   never redirected.
 */
import type { SideId, SlotIndex, SlotRef } from '../../../contracts/battle';
import type { Target } from '../../../contracts/move';
import type { Rng } from '../../../contracts/rng';
import { activeAt, allyOf, type BattleState, foeOf, isAble, type KindrelState, slotOf } from '../core/state';

/** Spread damage multiplier when a spread move has more than one target. */
export const SPREAD_MUL = 0.75;
/** Guard Ally: the guardian takes the redirected hit at ×0.5. */
export const GUARD_ALLY_MUL = 0.5;

export const SPREAD_TARGETS: readonly Target[] = ['allFoes', 'allOthers'];
/** Target shapes that hit no Kindrel (side conditions, the field). */
export const FIELD_TARGETS: readonly Target[] = ['ownSide', 'foeSide', 'field'];
/** Target shapes the command chooses a slot for. */
export const CHOSEN_TARGETS: readonly Target[] = ['foe', 'anyOther', 'selfOrAlly'];

export interface TargetPlan {
  targets: KindrelState[];
  /** The move is a spread move with more than one target: ×0.75 each. */
  spread: boolean;
  /** Set when drawFire moved a single-target foe move. */
  redirect: { from: KindrelState | null; to: KindrelState } | null;
  /** The side a side- or field-targeting move aims at. */
  side: SideId | null;
}

function ableAt(state: BattleState, ref: SlotRef): KindrelState | null {
  const ks = activeAt(state, ref.side, ref.slot);
  return ks && isAble(ks) ? ks : null;
}

function ableOn(state: BattleState, side: SideId): KindrelState[] {
  const out: KindrelState[] = [];
  for (let slot = 0; slot < state.sides[side].active.length; slot++) {
    const ks = ableAt(state, { side, slot: slot as SlotIndex });
    if (ks) out.push(ks);
  }
  return out;
}

/** The slots a command may name for this target shape (null: the shape takes no target). */
export function legalTargets(state: BattleState, user: KindrelState, target: Target): SlotRef[] | null {
  const foe = foeOf(user.side);
  const ref = (ks: KindrelState): SlotRef => ({ side: ks.side, slot: slotOf(state, ks) });
  switch (target) {
    case 'foe':
      return ableOn(state, foe).map(ref);
    case 'anyOther':
      return [...ableOn(state, user.side).filter((k) => k !== user), ...ableOn(state, foe)].map(ref);
    case 'selfOrAlly':
      return ableOn(state, user.side).map(ref);
    default:
      return null;
  }
}

/** The redirecting foe, if one of `side`'s able Kindrels holds drawFire. */
function drawFireHolder(state: BattleState, side: SideId): KindrelState | null {
  return ableOn(state, side).find((k) => k.volatiles.drawFire !== undefined) ?? null;
}

/** Resolves a move's targets at execution. */
export function resolveTargets(
  state: BattleState,
  user: KindrelState,
  target: Target,
  chosen: SlotRef | undefined,
  rng: Rng,
): TargetPlan {
  const foe = foeOf(user.side);
  const plan: TargetPlan = { targets: [], spread: false, redirect: null, side: null };
  switch (target) {
    case 'self':
      plan.targets = [user];
      return plan;
    case 'ally': {
      const ally = allyOf(state, user);
      plan.targets = ally ? [ally] : [];
      return plan;
    }
    case 'selfOrAlly': {
      const pick = chosen && chosen.side === user.side ? ableAt(state, chosen) : null;
      plan.targets = [pick ?? user];
      return plan;
    }
    case 'allFoes':
    case 'allOthers': {
      const others = target === 'allOthers' ? ableOn(state, user.side).filter((k) => k !== user) : [];
      plan.targets = [...others, ...ableOn(state, foe)].sort(
        (a, b) => a.side - b.side || slotOf(state, a) - slotOf(state, b),
      );
      plan.spread = plan.targets.length > 1;
      return plan;
    }
    case 'ownSide':
      plan.side = user.side;
      return plan;
    case 'foeSide':
      plan.side = foe;
      return plan;
    case 'field':
      return plan;
    default:
      break;
  }
  // Single target: foe, anyOther, randomFoe.
  const foes = ableOn(state, foe);
  let aim: KindrelState | null = null;
  let aimedAt: SlotRef | null = null;
  if (target === 'randomFoe') {
    aim = foes.length > 1 ? rng.pick(foes) : (foes[0] ?? null);
  } else {
    aimedAt = chosen && (target === 'anyOther' || chosen.side === foe) ? chosen : null;
    if (aimedAt && aimedAt.side === user.side && aimedAt.slot === slotOf(state, user)) aimedAt = null;
    if (aimedAt) aim = ableAt(state, aimedAt);
    // Retarget: a foe slot with no able Kindrel goes to the other able foe.
    if (!aim && (!aimedAt || aimedAt.side === foe)) aim = foes[0] ?? null;
  }
  if (!aim) return plan;
  if (aim.side === foe) {
    const holder = drawFireHolder(state, foe);
    if (holder && holder !== aim) {
      plan.redirect = { from: aim, to: holder };
      aim = holder;
    }
  }
  plan.targets = [aim];
  return plan;
}

/** Whether the shape is a spread shape. */
export function isSpreadTarget(target: Target): boolean {
  return SPREAD_TARGETS.includes(target);
}

/**
 * Guard Ally: the able ally of `target` that is guarding it takes a single-target hit from
 * anyone but itself. Returns that guardian, or null.
 */
export function guardianOf(
  state: BattleState,
  target: KindrelState,
  attacker: KindrelState,
): KindrelState | null {
  const ally = allyOf(state, target);
  if (!ally?.guardingAlly || ally === attacker) return null;
  return ally;
}
