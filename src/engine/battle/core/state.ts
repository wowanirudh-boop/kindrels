/**
 * The core's mutable battle state. Internal to the engine: agents see a `SideView`, the UI
 * plays events, and the result is a `BattleResult`.
 */
import type {
  BattleKindrel,
  DamagePair,
  EndReason,
  MoveUse,
  SideId,
  SlotIndex,
  StageStat,
} from '../../../contracts/battle';
import type { KindrelUid, MoveId } from '../../../contracts/ids';
import type { EffectSpec } from '../../../contracts/move';
import type { VolatileStatusId } from '../../../contracts/statuses';
import type { FieldState } from '../field/state';
import type { StaminaCounters } from './stamina';

export const STAGE_STATS: readonly StageStat[] = ['atk', 'def', 'spa', 'spd', 'spe', 'accuracy', 'evasion'];

/** A volatile status on a Kindrel; cleared when it leaves the field. */
export interface VolatileState {
  /** Turns left, ticked at end of turn; null lasts until the end of this turn. */
  turnsLeft: number | null;
  /** The turn it was applied (it does not tick on that turn). */
  since: number;
  /** The Kindrel that applied it (bound ends when that Kindrel leaves the field). */
  by: KindrelUid | null;
}

export interface KindrelState extends StaminaCounters {
  side: SideId;
  rosterIndex: number;
  /** The battle copy; `hp`, `stamina` and `status` change in place. */
  k: BattleKindrel;
  stages: Record<StageStat, number>;
  exhausted: boolean;
  abilityEntry?: number;
  lastHitTurn?: number;
  shootTurn?: number;
  /** Moves seen by the other side, in first-use order. */
  revealedMoves: MoveId[];
  /** Has been on the field (revealed to the other side). */
  revealed: boolean;
  /**
   * The turn it last came onto the field, for the settle lock (v0.64); left out when it came
   * in from the switch offer, which starts no lock.
   */
  enteredTurn?: number;
  /** The turn it last switched in, for "no regeneration on the turn it came in". */
  switchedInTurn: number;
  /** The turn it last rested. */
  restedTurn: number;
  /** The turn it last counted as active / as acting (report counters). */
  activeTurn: number;
  actedTurn: number;
  actedTurns: number;
  turnsActive: number;
  kos: number;
  /** The foes it knocked out, in order (track T13b). */
  koUids: KindrelUid[];
  moveUses: MoveUse[];
  /** Per foe uid; `faced` is the turn last counted in `turnsFaced`. */
  pairs: Map<KindrelUid, DamagePair & { faced: number }>;
  /** Volatile statuses (track T7). */
  volatiles: Partial<Record<VolatileStatusId, VolatileState>>;
  /** Sleep turns left while asleep (hidden from views). */
  sleepTurns: number;
  /** Put to sleep by the other side in this battle (the one-sleep limit, D5). */
  sleepByFoe: boolean;
  /** The turn the current major status was applied (sleep does not tick on it). */
  statusTurn: number;
  /** End-of-turn count for venom; resets when it leaves the field. */
  venomTurns: number;
  /** Will take the next single-target hit on its ally this turn. */
  guardingAlly: boolean;
  /** Its side's class passive (primary and secondary), read like talents (track T13b). */
  classFx?: readonly EffectSpec[];
}

export interface SideState {
  side: SideId;
  roster: KindrelState[];
  /** Roster index per active slot; null while a slot is empty. */
  active: (number | null)[];
  /** Voluntary switches made (plain or Withdraw); the cap counts these (v0.64). */
  switches: number;
  cp: number;
  /** A cooperative side: the owning controller per roster index (`SideSetup.owners`). */
  owners?: number[];
}

/** The controller index that commands a slot (a cooperative side: one trainer per slot). */
export function slotOwner(side: SideState, slot: number): number | null {
  return side.owners ? slot : null;
}

/** True when the slot's trainer may send in this roster member (always, off a cooperative side). */
export function ownsForSlot(side: SideState, slot: number, rosterIndex: number): boolean {
  const o = slotOwner(side, slot);
  return o === null || side.owners?.[rosterIndex] === o;
}

export interface BattleState {
  turn: number;
  sides: [SideState, SideState];
  field: FieldState;
  end: { winner: SideId | 'draw'; reason: EndReason } | null;
  /** The voluntary switch limits apply (v0.64; `BattleRules.switchLimits`). */
  switchLimits?: boolean;
}

export function zeroStages(): Record<StageStat, number> {
  return { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, accuracy: 0, evasion: 0 };
}

export function maxHp(ks: KindrelState): number {
  return ks.k.stats.hp;
}

export function isAble(ks: KindrelState): boolean {
  return ks.k.hp > 0;
}

export function activeAt(state: BattleState, side: SideId, slot: SlotIndex): KindrelState | null {
  const s = state.sides[side];
  const idx = s.active[slot];
  return idx === null || idx === undefined ? null : (s.roster[idx] ?? null);
}

export function isActive(state: BattleState, ks: KindrelState): boolean {
  return state.sides[ks.side].active.includes(ks.rosterIndex);
}

export function foeOf(side: SideId): SideId {
  return side === 0 ? 1 : 0;
}

/** The slot a Kindrel is in; 0 when it is not on the field. */
export function slotOf(state: BattleState, ks: KindrelState): SlotIndex {
  const i = state.sides[ks.side].active.indexOf(ks.rosterIndex);
  return Math.max(i, 0) as SlotIndex;
}

/** Able Kindrels on the field, side 0 first, then by slot. */
export function activeKindrels(state: BattleState): KindrelState[] {
  const out: KindrelState[] = [];
  for (const side of [0, 1] as const)
    state.sides[side].active.forEach((_, slot) => {
      const ks = activeAt(state, side, slot as SlotIndex);
      if (ks && isAble(ks)) out.push(ks);
    });
  return out;
}

/** The able Kindrel in the other slot of the same side, if any. */
export function allyOf(state: BattleState, ks: KindrelState): KindrelState | null {
  const side = state.sides[ks.side];
  for (let slot = 0; slot < side.active.length; slot++) {
    const other = activeAt(state, ks.side, slot as SlotIndex);
    if (other && other !== ks && isAble(other)) return other;
  }
  return null;
}
