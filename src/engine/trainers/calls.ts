/**
 * The Call catalog's rules: the CP economy and Call legality (trainers-competition draft §3.4;
 * REVIEW.md C14). Calls are data (`content/calls`); resolving them in battle is combat's.
 */
import type { BattleFormat, CallDef, CpRules } from '../../contracts/battle';
import { type CallId, callId } from '../../contracts/ids';
import { KIT_UNLOCK, type NpcKitTier } from '../scaling';

/**
 * Start with 2 CP, at most 5; +1 at the end of every second turn; +1 when one of the side's
 * Kindrels is knocked out; one Call per trainer per turn. The AI uses the same rules.
 */
export const CP_RULES: Readonly<CpRules> = Object.freeze({
  start: 2,
  max: 5,
  regenEveryTurns: 2,
  onFaint: 1,
  maxCallsPerTurn: 1,
});

/** The Calls NPCs use from `KIT_UNLOCK.basicCalls` (draft §3.1: Rally and Recover). */
export const BASIC_NPC_CALLS: readonly CallId[] = Object.freeze([callId('rally'), callId('recover')]);

export function isCallLegalIn(call: Pick<CallDef, 'formats'>, format: BattleFormat): boolean {
  return call.formats.includes(format);
}

/** The Calls an NPC of this kit tier may use in `format`, in catalog id order. */
export function npcCallIds(
  kit: NpcKitTier,
  format: BattleFormat,
  calls: ReadonlyMap<CallId, CallDef>,
): CallId[] {
  if (kit < KIT_UNLOCK.basicCalls) return [];
  const pool = kit >= KIT_UNLOCK.allCalls ? [...calls.keys()] : BASIC_NPC_CALLS;
  return pool
    .filter((id) => {
      const def = calls.get(id);
      return def !== undefined && isCallLegalIn(def, format);
    })
    .sort();
}
