/**
 * What each kit tier unlocks (trainers-competition draft §3.1, cumulative). Team building
 * reads these thresholds; combos and team-synergy templates are listed for the AI and battle
 * tracks but not built here.
 */
import type { Difficulty, KitTier } from '../../contracts/trainer';
import { DIFFICULTY_KIT, type NpcKitTier } from './tables';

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
  /**
   * Trained-ahead moves (owner decision v0.76, track DIFFICULTY): from this tier a member also
   * knows the next `trainedAheadMoves(difficulty)` attacks of its own learnset above its level,
   * each replacing a weaker attack. The count is the kit's difficulty part, so Casual and Normal
   * train none ahead and only Hard (1) and Master (2) are changed.
   */
  trainedAhead: 1,
} as const);

/**
 * How many learnset entries above its level a member trains ahead (`KIT_UNLOCK.trainedAhead`):
 * the kit tier's difficulty part, `DIFFICULTY_KIT` (Hard 1, Master 2), never below 0.
 *
 * Why: the kit tier already rises with difficulty, but measured on integ-w38 it changed no move
 * visibly. No form has `npcExtras` (the kit-3 extra move adds nothing), tiers above 4 add Calls,
 * combos and items, and Normal reaches kit 9 late in the game, so a higher tier cannot unlock
 * anything Normal does not also get. Hard changed the moves of 11 of 708 region trainers and
 * Master 55 (Master's plan key moves), and the members' best attack was 1.0006× and 1.0009×
 * Normal's. Learnsets run to level 460 with a new, usually stronger move every few levels, so
 * the next one or two entries are the natural "more powerful moves": existing moves of the
 * form's own learnset, no new moves, no learnset change.
 */
export function trainedAheadMoves(difficulty: Difficulty): number {
  return Math.max(0, DIFFICULTY_KIT[difficulty]);
}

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
  trainedAhead: boolean;
}

export function kitUnlocks(kit: NpcKitTier): KitUnlocks {
  const out = {} as KitUnlocks;
  for (const [k, v] of Object.entries(KIT_UNLOCK)) out[k as keyof KitUnlocks] = kit >= v;
  return out;
}

/**
 * The kit tier passed to `LevelMoveset`. The contract's `KitTier` now covers 0–9, so this is
 * the identity; kept for existing callers.
 */
export function movesetKitTier(kit: NpcKitTier): KitTier {
  return kit;
}
