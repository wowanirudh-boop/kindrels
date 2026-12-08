/** The battle core (tracks T3, T7): singles and doubles. Other areas import from here. */

/** The stat curve is progression's (track T4); re-exported for battle callers and tests. */
export { effectiveLevel, hpAt, statAt, statsAt } from '../../progression/stats';
export {
  ACTIVE_PER_SIDE,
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
  type ViewLegalOptions,
} from './legal';
export { BRACKET, effectiveSpeed, type SpeedInput } from './order';
export {
  comboStaminaCost,
  moveStaminaCost,
  type RegenCase,
  regenAmount,
  type StaminaCounters,
  tierCost,
} from './stamina';
export {
  SWITCH_RULES,
  type SwitchBlock,
  settleLeft,
  switchBlock,
  switchBlockFromView,
  switchesLeft,
} from './switching';
