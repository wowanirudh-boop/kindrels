/**
 * Move mastery points and ranks. The rules live in the move library
 * (`src/engine/progression/library/mastery.ts`, track T9); this file re-exports them so
 * existing callers keep working.
 */
export {
  COMBO_MASTERY_PER_USE,
  comboMasteryCostMul,
  comboMasteryPoints,
  MASTERY_FULL_RATIO,
  MASTERY_MAX_PER_USE,
  MASTERY_RANK_POINTS,
  MASTERY_STEPS_PER_POINT,
  type MasteryRank,
  masteryPerUse,
  masteryRank,
  roundMastery,
} from '../library/mastery';
