/**
 * What each kit tier unlocks (trainers-competition draft §3.1, cumulative). Team building
 * reads these thresholds; combos and team-synergy templates are listed for the AI and battle
 * tracks but not built here.
 */
import type { KitTier } from '../../contracts/trainer';
import type { NpcKitTier } from './tables';

/** The lowest kit tier at which each feature appears. */
export const KIT_UNLOCK = Object.freeze({
  /** One authored active talent and one heal item. */
  authoredTalent: 1,
  healItem: 1,
  /** Authored movesets, the basic Calls (Rally, Recover) and the NPC's class. */
  authoredMoves: 2,
  basicCalls: 2,
  classPerks: 2,
  /** Held items; authored talents up to the creature's cap. */
  heldItems: 3,
  talentsToCap: 3,
  /** Every Call; tier-1 predefined combos. */
  allCalls: 4,
  predefinedCombos: 4,
  /** Team-synergy templates (weather or terrain cores, doubles pairs). */
  synergyTemplates: 5,
  customCombos: 6,
  /** Conditional and signature combos; fully optimised builds. */
  signatureCombos: 7,
} as const);

/** Below `authoredMoves`, an NPC fields only this many level-up moves ("the last 4 learned"). */
export const KIT0_MOVE_COUNT = 4;
/** Heal items an NPC carries from `KIT_UNLOCK.healItem`. */
export const NPC_HEAL_ITEMS = 1;

/** The kit tiers a feature list reads as booleans. */
export interface KitUnlocks {
  authoredTalent: boolean;
  healItem: boolean;
  authoredMoves: boolean;
  basicCalls: boolean;
  classPerks: boolean;
  heldItems: boolean;
  talentsToCap: boolean;
  allCalls: boolean;
  predefinedCombos: boolean;
  synergyTemplates: boolean;
  customCombos: boolean;
  signatureCombos: boolean;
}

export function kitUnlocks(kit: NpcKitTier): KitUnlocks {
  const out = {} as KitUnlocks;
  for (const [k, v] of Object.entries(KIT_UNLOCK)) out[k as keyof KitUnlocks] = kit >= v;
  return out;
}

/**
 * The contract's `KitTier` (0–4) for `LevelMoveset`: the draft's tiers above 4 add combos and
 * synergy, not moves, so they read as 4. Remove once the contract covers 0–9.
 */
export function movesetKitTier(kit: NpcKitTier): KitTier {
  return Math.min(kit, 4) as KitTier;
}
