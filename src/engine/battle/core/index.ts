/** The singles battle core (track T3). Other areas import from here. */
export {
  BattleSetupError,
  makeRunBattle,
  type SimulateOptions,
  type Simulation,
  simulateBattle,
} from './battle';
export * from './constants';
export {
  computeDamage,
  type DamageInput,
  damageBase,
  damageRange,
  EXPERTISE_CAP,
  expertiseAgainst,
  levelFactor,
  stageMul,
} from './damage';
export { type CoreEvent, hashEvents, type SwitchReason, type Who } from './events';
export {
  CORE_ACTION_KINDS,
  IllegalCommandError,
  legalActions,
  legalActionsFromView,
  replacementOptions,
} from './legal';
export { BRACKET, effectiveSpeed } from './order';
export {
  comboStaminaCost,
  moveStaminaCost,
  type RegenCase,
  regenAmount,
  type StaminaCounters,
  tierCost,
} from './stamina';
export { effectiveLevel, hpAt, statAt, statsAt } from './stats';
export type { CoreOwnKindrelView } from './view';
