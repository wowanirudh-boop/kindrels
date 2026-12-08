/** The AI tiers (trainers-competition draft §3.2, track TC3; track T15). */
export * from './agent';
export * from './beliefs';
export * from './memory';
export * from './plan';
export * from './profiles';
export {
  biasedMaximin,
  PAYOFF,
  PREDICTED_SWITCH_MASS,
  PREDICTION_TEMPERATURE,
  regretMatching,
} from './search';
export * from './tendencies';
export { BASIC_RALLY_BELOW } from './tiers/basic';
export { BEAM_PER_SLOT, CALL_VARIANT_ROWS, EXPERT_PREDICTION_BIAS, FOE_BEAM_PER_SLOT } from './tiers/expert';
export {
  LOOKAHEAD_DISCOUNT,
  MASTER_TOP_COLS,
  MASTER_TOP_ROWS,
  MAX_ACTION_SHARE,
  type MasterStrategy,
  MIX_EPSILON,
  REGRET_ITERATIONS,
} from './tiers/master';
export { SMART_FOCUS_AT_OR_BELOW, SMART_ITEM_BELOW_PCT, SMART_RALLY_BELOW } from './tiers/smart';
