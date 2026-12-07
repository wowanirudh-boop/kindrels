/**
 * Effect kinds for Calls and talents (combat draft §3.9; REVIEW.md C14, P5). They register in
 * the one effect registry (`../effects`), next to the move kinds.
 *
 * Calls (source `call`; the Call catalog is trainers-competition's data, `content/calls`):
 *   reveal          { moves?, talents? }   Analyse: the target's moves and talents are shown for the battle
 *   skipAccuracy    {}                     Focus: the target's moves skip accuracy and it takes no crits (this turn)
 *   damageTakenMul  { mul, bothActives? }  Brace: the target (or both actives) take damage ×mul this turn
 *   staminaCostAdd  { add, staminaTier? }  Disrupt: the target's move or combo this turn costs +add; with
 *                                          a stamina tier, a class passive (talent hook) on that tier's moves
 *   dropCharge      {}                     Disrupt: cancels the target's combo windup (half the cost is paid)
 *   waiveSwitchCost {}                     Withdraw: the command's `withdraw` switch runs in the switch
 *                                          bracket, and the incoming Kindrel keeps its regeneration and
 *                                          uses the slot's action
 *   coordinate      { fallbackMul }        Coordinate (doubles): the side's second hit on one target ×fallbackMul
 *   Recover and Rally use the shared `cure` and `restoreStamina` kinds.
 *
 * Talents (source `talent`; `filter` narrows a kind to moves by id, type, tag or category):
 *   staminaCost   { mul?, add?, filter? }   modifyStaminaCost: cost × mul + add
 *   staminaRegen  { add }                   modifyStaminaRegen: end-of-turn regeneration + add
 *   staminaPool   { by }                    the pool changes by `by` (all talents together ±20)
 *   accuracyBoost { mul, filter? }          modifyAccuracy
 *   critBoost     { by, filter? }           modifyCritStage
 *   priorityBoost { by, filter? }           modifyPriority
 *   statBoost     { stat, mul }             modifyAttackStat (atk, spa) or modifyDefenceStat (def, spd)
 *   speedBoost    { mul }                   modifySpeed: the holder's Speed ×mul (track T13b)
 *   damageCut     { mul, category? }        modifyDamageTaken: damage the holder takes ×mul
 *   endTurnHeal   { num, den }              the holder regains num/den of max HP at the end of each turn
 *   contactDamage { num, den }              a foe whose contact move hits the holder loses num/den of
 *                                           its own max HP
 *   fieldBoost    { weather? | terrain?, on, mul }  while that weather or terrain is up, the holder's
 *                                           damage (on 'damage') or Speed (on 'speed') ×mul
 *   comboReactive {}                        unlocks tier-3 combos (read by progression)
 *   comboSignature {}                       unlocks signature combos (read by progression)
 */
import { TYPE_IDS } from '../../../contracts/ids';
import {
  type EffectSpec,
  MOVE_CATEGORIES,
  MOVE_TAGS,
  type MoveDef,
  STAMINA_TIERS,
} from '../../../contracts/move';
import { COMBO_REACTIVE_TALENT_KIND, COMBO_SIGNATURE_TALENT_KIND } from '../../progression/combos/rules';
import { type Check, checks, fraction, intIn, known } from '../effects/checks';
import type { EffectKindDef } from '../effects/registry';
import { isTerrainId } from '../field/terrain';
import { isBattleWeather } from '../field/weather';
import { CLASS_EFFECT_KINDS } from './classKinds';

/** A talent's move filter; every given field must match. */
export interface MoveFilter {
  moveId?: string;
  type?: string;
  tag?: string;
  category?: string;
}

const FILTER_KEYS = ['moveId', 'type', 'tag', 'category'] as const;

const filterCheck: Check = (s) => {
  const f = s.filter;
  if (f === undefined) return null;
  if (typeof f !== 'object' || f === null || Array.isArray(f)) return 'filter must be an object';
  const o = f as Record<string, unknown>;
  const extra = Object.keys(o).filter((k) => !(FILTER_KEYS as readonly string[]).includes(k));
  if (extra.length) return `filter has unknown key(s) ${extra.join(', ')}`;
  if (Object.keys(o).length === 0) return 'filter is empty';
  if (o.moveId !== undefined && typeof o.moveId !== 'string') return 'filter.moveId must be a string';
  if (o.type !== undefined && !(TYPE_IDS as readonly string[]).includes(o.type as string))
    return 'filter.type must be a type id';
  if (o.tag !== undefined && !(MOVE_TAGS as readonly string[]).includes(o.tag as string))
    return 'filter.tag must be a move tag';
  if (o.category !== undefined && !(MOVE_CATEGORIES as readonly string[]).includes(o.category as string))
    return 'filter.category must be a move category';
  return null;
};

/** True when the spec has no filter or the move matches it (Strain matches no filter). */
export function matchesFilter(spec: EffectSpec, move: MoveDef | null): boolean {
  const f = spec.filter as MoveFilter | undefined;
  if (f === undefined) return true;
  if (move === null) return false;
  if (f.moveId !== undefined && f.moveId !== move.id) return false;
  if (f.type !== undefined && f.type !== move.type) return false;
  if (f.tag !== undefined && !(move.tags as readonly string[]).includes(f.tag)) return false;
  if (f.category !== undefined && f.category !== move.category) return false;
  return true;
}

const numIn =
  (key: string, lo: number, hi: number, optional = false): Check =>
  (s) => {
    const v = s[key];
    if (v === undefined && optional) return null;
    return typeof v === 'number' && Number.isFinite(v) && v > lo && v <= hi
      ? null
      : `${key} must be a number in (${lo}, ${hi}]`;
  };

const nonZero =
  (key: string): Check =>
  (s) =>
    s[key] === 0 ? `${key} must not be 0` : null;

const bool =
  (key: string): Check =>
  (s) =>
    s[key] === undefined || typeof s[key] === 'boolean' ? null : `${key} must be a boolean`;

/** Call kinds (names from the Call catalog, track T10). Each applies to the Call's resolved target. */
export const CALL_EFFECT_KINDS: readonly EffectKindDef[] = [
  {
    kind: 'reveal',
    sources: ['call'],
    order: 60,
    validate: checks(known('moves', 'talents'), bool('moves'), bool('talents')),
    apply(ctx, spec) {
      if (ctx.target) ctx.host.features.reveal(ctx.target, spec.moves !== false, spec.talents !== false);
    },
  },
  {
    kind: 'skipAccuracy',
    sources: ['call'],
    order: 61,
    validate: checks(known()),
    apply(ctx) {
      if (ctx.target) ctx.host.addVolatile(ctx.target, 'focused', ctx.user);
    },
  },
  {
    kind: 'damageTakenMul',
    sources: ['call'],
    order: 62,
    validate: checks(known('mul', 'bothActives'), bool('bothActives'), (s) =>
      typeof s.mul === 'number' && s.mul > 0 && s.mul < 1 ? null : 'mul must be a number in (0, 1)',
    ),
    apply(ctx, spec) {
      const target = ctx.target;
      if (!target) return;
      ctx.host.features.brace(target, spec.mul as number);
      if (spec.bothActives !== true) return;
      const side = ctx.host.state.sides[target.side];
      for (const i of side.active) {
        const ks = i === null ? undefined : side.roster[i];
        if (ks && ks !== target && ks.k.hp > 0) ctx.host.features.brace(ks, spec.mul as number);
      }
    },
  },
  {
    // Disrupt's surcharge (a Call, `{ add }`), or, with a stamina tier, a class passive that
    // changes the holder's cost for moves of that tier (Warden, track T14).
    kind: 'staminaCostAdd',
    sources: ['call', 'talent', 'class'],
    order: 63,
    validate: checks(known('add', 'staminaTier'), (s) => {
      if (s.staminaTier === undefined) return intIn('add', 1, 40)(s);
      if (!(STAMINA_TIERS as readonly string[]).includes(s.staminaTier as string))
        return 'staminaTier must be a stamina tier';
      return intIn('add', -20, 20)(s) ?? nonZero('add')(s);
    }),
    apply(ctx, spec) {
      if (ctx.target && spec.staminaTier === undefined)
        ctx.host.features.surcharge(ctx.target, spec.add as number);
    },
    hooks: {
      modifyStaminaCost: (spec, cost, ctx) =>
        spec.staminaTier !== undefined && ctx.move?.staminaTier === spec.staminaTier
          ? cost + (spec.add as number)
          : cost,
    },
  },
  {
    kind: 'dropCharge',
    sources: ['call'],
    order: 64,
    validate: checks(known()),
    apply(ctx) {
      if (ctx.target) ctx.host.features.disrupt(ctx.target);
    },
  },
  {
    kind: 'waiveSwitchCost',
    sources: ['call'],
    order: 65,
    validate: checks(known()),
  },
  {
    kind: 'coordinate',
    sources: ['call'],
    order: 66,
    once: true,
    validate: checks(known('fallbackMul'), numIn('fallbackMul', 1, 1.5)),
    apply(ctx, spec) {
      ctx.host.features.coordinate(ctx.user.side, (spec.fallbackMul as number) - 1);
    },
  },
];

/** The effect kind that makes a Call a Withdraw (its command carries the switch). */
export const WITHDRAW_KIND = 'waiveSwitchCost';

/** True when a `fieldBoost` spec's weather or terrain is up. */
function fieldMatches(spec: EffectSpec, weather: unknown, terrain: unknown): boolean {
  return spec.weather !== undefined ? spec.weather === weather : spec.terrain === terrain;
}

/** Talent kinds (P5). Their hooks are read by the core, the effect runtime and the views. */
export const TALENT_EFFECT_KINDS: readonly EffectKindDef[] = [
  {
    kind: 'staminaCost',
    sources: ['talent', 'item'],
    order: 70,
    validate: checks(
      known('mul', 'add', 'filter'),
      numIn('mul', 0.4, 1.5, true),
      (s) => (s.add === undefined ? null : intIn('add', -20, 20)(s)),
      (s) => (s.mul === undefined && s.add === undefined ? 'needs mul or add' : null),
      filterCheck,
    ),
    hooks: {
      modifyStaminaCost: (spec, cost, ctx) =>
        matchesFilter(spec, ctx.move)
          ? cost * ((spec.mul as number | undefined) ?? 1) + ((spec.add as number | undefined) ?? 0)
          : cost,
    },
  },
  {
    kind: 'staminaRegen',
    sources: ['talent', 'item'],
    order: 71,
    validate: checks(known('add'), intIn('add', -10, 20), nonZero('add')),
    hooks: { modifyStaminaRegen: (spec, regen) => regen + (spec.add as number) },
  },
  {
    kind: 'staminaPool',
    sources: ['talent'],
    order: 72,
    validate: checks(known('by'), intIn('by', -20, 20), nonZero('by')),
    hooks: { staminaPool: (spec) => spec.by as number },
  },
  {
    kind: 'accuracyBoost',
    sources: ['talent', 'item'],
    order: 73,
    validate: checks(known('mul', 'filter'), numIn('mul', 0.5, 1.5), filterCheck),
    hooks: { modifyAccuracy: (spec, ctx) => (matchesFilter(spec, ctx.move) ? (spec.mul as number) : 1) },
  },
  {
    kind: 'critBoost',
    sources: ['talent', 'item'],
    order: 74,
    validate: checks(known('by', 'filter'), intIn('by', 1, 2), filterCheck),
    hooks: { modifyCritStage: (spec, ctx) => (matchesFilter(spec, ctx.move) ? (spec.by as number) : 0) },
  },
  {
    kind: 'priorityBoost',
    sources: ['talent'],
    order: 75,
    validate: checks(known('by', 'filter'), intIn('by', -1, 1), nonZero('by'), filterCheck),
    hooks: { modifyPriority: (spec, ctx) => (matchesFilter(spec, ctx.move) ? (spec.by as number) : 0) },
  },
  {
    kind: 'statBoost',
    sources: ['talent', 'item'],
    order: 76,
    validate: checks(
      known('stat', 'mul'),
      (s) =>
        ['atk', 'def', 'spa', 'spd'].includes(s.stat as string) ? null : 'stat must be atk, def, spa or spd',
      numIn('mul', 0, 2),
    ),
    hooks: {
      modifyAttackStat: (spec, ctx) =>
        (spec.stat === 'atk' && ctx.category === 'physical') ||
        (spec.stat === 'spa' && ctx.category === 'special')
          ? (spec.mul as number)
          : 1,
      modifyDefenceStat: (spec, ctx) =>
        (spec.stat === 'def' && ctx.category === 'physical') ||
        (spec.stat === 'spd' && ctx.category === 'special')
          ? (spec.mul as number)
          : 1,
    },
  },
  {
    kind: 'speedBoost',
    sources: ['talent', 'item'],
    order: 77,
    validate: checks(known('mul'), numIn('mul', 0.5, 2)),
    hooks: { modifySpeed: (spec) => spec.mul as number },
  },
  {
    kind: 'damageCut',
    sources: ['talent', 'item'],
    order: 78,
    validate: checks(
      known('mul', 'category'),
      (s) =>
        typeof s.mul === 'number' && s.mul >= 0.5 && s.mul < 1 ? null : 'mul must be a number in [0.5, 1)',
      (s) =>
        s.category === undefined || s.category === 'physical' || s.category === 'special'
          ? null
          : "category must be 'physical' or 'special'",
    ),
    hooks: {
      modifyDamageTaken: (spec, ctx) =>
        spec.category === undefined || spec.category === ctx.category ? (spec.mul as number) : 1,
    },
  },
  {
    kind: 'endTurnHeal',
    sources: ['talent', 'item'],
    order: 79,
    validate: checks(known('num', 'den'), fraction, (s) =>
      (s.num as number) * 4 <= (s.den as number) ? null : 'at most a quarter of max HP a turn',
    ),
    hooks: { residualHeal: (spec) => [spec.num as number, spec.den as number] },
  },
  {
    kind: 'contactDamage',
    sources: ['talent', 'item'],
    order: 87,
    validate: checks(known('num', 'den'), fraction, (s) =>
      (s.num as number) * 4 <= (s.den as number) ? null : 'at most a quarter of max HP a hit',
    ),
    hooks: { contactDamage: (spec) => [spec.num as number, spec.den as number] },
  },
  {
    kind: 'fieldBoost',
    sources: ['talent', 'item'],
    order: 88,
    validate: checks(
      known('weather', 'terrain', 'on', 'mul'),
      (s) =>
        (s.weather === undefined) !== (s.terrain === undefined)
          ? null
          : 'give exactly one of weather or terrain',
      (s) =>
        s.weather === undefined || (isBattleWeather(s.weather) && s.weather !== 'none')
          ? null
          : 'weather must be a battle weather other than none',
      (s) => (s.terrain === undefined || isTerrainId(s.terrain) ? null : 'terrain must be a terrain id'),
      (s) => (s.on === 'damage' || s.on === 'speed' ? null : "on must be 'damage' or 'speed'"),
      numIn('mul', 0, 2),
    ),
    hooks: {
      modifyDamage: (spec, ctx) =>
        spec.on === 'damage' && fieldMatches(spec, ctx.weather, ctx.terrain) ? (spec.mul as number) : 1,
      modifySpeed: (spec, _holder, env) =>
        spec.on === 'speed' && env && fieldMatches(spec, env.weather, env.terrain) ? (spec.mul as number) : 1,
    },
  },
  { kind: COMBO_REACTIVE_TALENT_KIND, sources: ['talent'], order: 90, validate: checks(known()) },
  { kind: COMBO_SIGNATURE_TALENT_KIND, sources: ['talent'], order: 91, validate: checks(known()) },
];

export const FEATURE_EFFECT_KINDS: readonly EffectKindDef[] = [
  ...CALL_EFFECT_KINDS,
  ...TALENT_EFFECT_KINDS,
  ...CLASS_EFFECT_KINDS,
];
