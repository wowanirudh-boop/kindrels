/**
 * Effect kinds for trainer-class passives and class changes to Calls (trainers-competition
 * draft §3.3; registered by track T14, applied in battle by track T13b). A side's setup
 * carries its class (`SideSetup.trainerClass`, `secondaryClass`); the passive is read like a
 * talent on every Kindrel of the side, the Call changes when the side makes that Call.
 *
 * Class passives are checked as `class` effects in a battle setup and as `talent` effects by
 * the class catalog (`CLASS_PASSIVE_SOURCE`); Call changes as `call` effects.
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

import type { VolatileStatusId } from '../../../contracts/statuses';
import { type Check, checks, intIn, known } from '../effects/checks';
import type { EffectKindDef } from '../effects/registry';
import { HAZARD_GUARD_KIND } from '../effects/runtime';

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

/** The volatiles the Artificer's Recover also clears. */
export const CURED_VOLATILES: readonly VolatileStatusId[] = Object.freeze(['confused', 'bound', 'provoked']);

/** The class passive kinds read per side rather than per Kindrel. */
export const WITHDRAW_FOLLOW_UP_KIND = 'withdrawFollowUp';
export const FIELD_TURNS_ADD_KIND = 'fieldTurnsAdd';
export const ITEM_USES_ADD_KIND = 'itemUsesAdd';
export const CP_COST_SET_KIND = 'cpCostSet';
/** The Warden's field perk: no damage from battle hazards (entry hazards, sandstorm chip). */
export { HAZARD_GUARD_KIND } from '../effects/runtime';

export const CLASS_EFFECT_KINDS: readonly EffectKindDef[] = [
  {
    kind: 'withdrawFollowUp',
    sources: ['talent', 'class'],
    order: 80,
    validate: checks(known('maxStamina'), intIn('maxStamina', 1, 40)),
  },
  {
    kind: 'comboStaminaMul',
    sources: ['talent', 'class'],
    order: 81,
    validate: checks(known('mul'), mulIn(0.5, 1)),
    hooks: { modifyComboCost: (spec, cost) => cost * (spec.mul as number) },
  },
  {
    kind: 'fieldTurnsAdd',
    sources: ['talent', 'class'],
    order: 82,
    validate: checks(known('turns'), intIn('turns', 1, 3)),
  },
  {
    kind: 'itemUsesAdd',
    sources: ['talent', 'class'],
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
    apply(ctx, spec) {
      if (ctx.target) ctx.host.features.powerBoost?.(ctx.target, spec.mul as number);
    },
  },
  {
    // Owner decision v0.68: the Warden's field perk. The side's Kindrels take no damage from
    // entry hazards (shards, caltrops) or sandstorm chip; read by the effect runtime.
    kind: HAZARD_GUARD_KIND,
    sources: ['talent', 'class'],
    order: 87,
    validate: checks(known()),
  },
  {
    kind: 'cureVolatiles',
    sources: ['call'],
    order: 86,
    validate: checks(known()),
    apply(ctx) {
      if (ctx.target) ctx.host.clearVolatiles(ctx.target, CURED_VOLATILES);
    },
  },
];
