/**
 * Effect kinds for trainer-class passives and class changes to Calls (trainers-competition
 * draft §3.3; deferred by track T13, registered by track T14). They register in the one effect
 * registry so class data validates; the battle applies them once a side's setup carries its
 * class (contract proposal in T14's report: `SideSetup` gains the class passive and Call
 * changes). Until then they resolve to nothing.
 *
 * Class passives are checked as `talent` effects (`CLASS_PASSIVE_SOURCE`); Call changes as
 * `call` effects.
 *
 *   withdrawFollowUp { maxStamina }        Tactician: the Kindrel Withdraw brings in may also use a
 *                                          move costing at most maxStamina that turn
 *   comboStaminaMul  { mul }               Combat Specialist: combos cost ×mul
 *   fieldTurnsAdd    { turns }             Naturalist: weather and terrain the side sets last +turns
 *   itemUsesAdd      { uses }              Artificer: the per-battle item cap is raised by uses
 *   cpCostSet        { cp, usesPerBattle? } a Call costs cp (for the first usesPerBattle uses)
 *   powerMul         { mul }               Focus (Combat Specialist): the target's move this turn ×mul
 *   cureVolatiles    {}                    Recover (Artificer): also clears confusion, binding and provoking
 *
 * Warden's passive uses `staminaCostAdd { staminaTier, add }` and Brace's change uses
 * `damageTakenMul { mul, bothActives }`; Rally's +15 stamina uses `restoreStamina`.
 */
import { type Check, checks, intIn, known } from '../effects/checks';
import type { EffectKindDef } from '../effects/registry';

const mulIn =
  (lo: number, hi: number): Check =>
  (s) =>
    typeof s.mul === 'number' && Number.isFinite(s.mul) && s.mul > lo && s.mul <= hi
      ? null
      : `mul must be a number in (${lo}, ${hi}]`;

const optionalIntIn =
  (key: string, lo: number, hi: number): Check =>
  (s) =>
    s[key] === undefined ? null : intIn(key, lo, hi)(s);

export const CLASS_EFFECT_KINDS: readonly EffectKindDef[] = [
  {
    kind: 'withdrawFollowUp',
    sources: ['talent'],
    order: 80,
    validate: checks(known('maxStamina'), intIn('maxStamina', 1, 40)),
  },
  {
    kind: 'comboStaminaMul',
    sources: ['talent'],
    order: 81,
    validate: checks(known('mul'), mulIn(0.5, 1)),
  },
  {
    kind: 'fieldTurnsAdd',
    sources: ['talent'],
    order: 82,
    validate: checks(known('turns'), intIn('turns', 1, 3)),
  },
  {
    kind: 'itemUsesAdd',
    sources: ['talent'],
    order: 83,
    validate: checks(known('uses'), intIn('uses', 1, 3)),
  },
  {
    kind: 'cpCostSet',
    sources: ['call'],
    order: 84,
    validate: checks(known('cp', 'usesPerBattle'), intIn('cp', 0, 10), optionalIntIn('usesPerBattle', 1, 10)),
  },
  {
    kind: 'powerMul',
    sources: ['call'],
    order: 85,
    validate: checks(known('mul'), mulIn(1, 1.5)),
  },
  {
    kind: 'cureVolatiles',
    sources: ['call'],
    order: 86,
    validate: checks(known()),
  },
];
