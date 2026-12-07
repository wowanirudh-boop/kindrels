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
import type { StaminaCounters } from './stamina';

export const STAGE_STATS: readonly StageStat[] = ['atk', 'def', 'spa', 'spd', 'spe', 'accuracy', 'evasion'];

export interface KindrelState extends StaminaCounters {
  side: SideId;
  rosterIndex: number;
  /** The battle copy; `hp`, `stamina` and `status` change in place. */
  k: BattleKindrel;
  stages: Record<StageStat, number>;
  exhausted: boolean;
  /** Moves seen by the other side, in first-use order. */
  revealedMoves: MoveId[];
  /** Has been on the field (revealed to the other side). */
  revealed: boolean;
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
  moveUses: MoveUse[];
  /** Per foe uid; `faced` is the turn last counted in `turnsFaced`. */
  pairs: Map<KindrelUid, DamagePair & { faced: number }>;
}

export interface SideState {
  side: SideId;
  roster: KindrelState[];
  /** Roster index per active slot; null while a slot is empty. */
  active: (number | null)[];
  switches: number;
  cp: number;
}

export interface BattleState {
  turn: number;
  sides: [SideState, SideState];
  end: { winner: SideId | 'draw'; reason: EndReason } | null;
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
