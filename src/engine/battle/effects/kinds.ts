/**
 * The built-in effect kinds. Parameters are JSON; each kind checks its own. Chances are
 * whole per cent (1–100, default 100); fractions are { num, den } of max HP or of damage.
 *
 *   inflict       { status, chance?, self? }        a major status
 *   volatile      { status, chance?, self? }        confused, flinch, bound, provoked, drawFire, guarding
 *   stages        { stat, by, chance?, self? }      stat stages, −6..+6
 *   heal          { num, den }                      the target regains num/den of max HP
 *   drain         { num, den }                      the user regains num/den of the damage dealt
 *   recoil        { num, den }                      the user loses num/den of the damage dealt
 *   cure          {}                                clears the target's major status
 *   weather       { weather }                       a battle weather for 5 turns
 *   terrain       { terrain }                       a terrain for 5 turns
 *   sideCondition { condition, side: 'own'|'foe' }  a screen, Following Wind or a hazard layer
 *   guardAlly     {}                                takes the next single-target hit on the ally at ×0.5
 *   airborne      {}                                talent: the holder is not grounded
 *   statusImmunity { status }                       talent: the holder cannot get this status
 *   typeBoost     { type, mul }                     talent: the holder's moves of this type ×mul
 *   multiHit      { min, max }                      the move strikes min..max times (2..5)
 *   critStage     { by }                            the move's crit stage +by (1..2)
 *   restoreStamina { amount, self? }                the target (or user) regains stamina (5..50)
 *   staminaDrain  { amount, chance? }               the target loses stamina (5..50)
 *   revive        { num, den }                      item: a fainted Kindrel returns with num/den HP
 *
 * Calls and talents add their kinds from `../features/kinds` (track T13), class passives from
 * `../features/classKinds` and items from `progression/items/effectKinds` (track T14); the
 * registry is one.
 */

import type { StageStat, TerrainId } from '../../../contracts/battle';
import { TYPE_IDS, type TypeId } from '../../../contracts/ids';
import type { EffectSpec } from '../../../contracts/move';
import { isMajorStatusId, type MajorStatusId, type VolatileStatusId } from '../../../contracts/statuses';
import { ITEM_EFFECT_KINDS } from '../../progression/items/effectKinds';
import { STAGE_STATS } from '../core/state';
import { FEATURE_EFFECT_KINDS } from '../features/kinds';
import type { SideConditionId } from '../field/sideConditions';
import { isSideConditionId } from '../field/sideConditions';
import { isTerrainId } from '../field/terrain';
import type { BattleWeather } from '../field/weather';
import { isBattleWeather } from '../field/weather';
import { chance, checks, fraction, intIn, known, self } from './checks';
import { type EffectContext, type EffectKindDef, EffectRegistry } from './registry';

/** Volatiles a move may set; windup (charging) and focused belong to charge moves and Calls. */
export const MOVE_VOLATILES = ['confused', 'flinch', 'bound', 'provoked', 'drawFire', 'guarding'] as const;

const isSelf = (s: EffectSpec) => s.self === true;
const pct = (s: EffectSpec) => (s.chance as number | undefined) ?? 100;

/** The Kindrel a targeted kind acts on: the user for `self`, else this application's target. */
function subject(ctx: EffectContext, spec: EffectSpec) {
  return isSelf(spec) ? ctx.user : ctx.target;
}

export const BUILTIN_EFFECT_KINDS: readonly EffectKindDef[] = [
  {
    kind: 'inflict',
    sources: ['move', 'call', 'combo', 'item'],
    order: 30,
    validate: checks(known('status', 'chance', 'self'), chance, self, (s) =>
      isMajorStatusId(s.status as string) ? null : 'status must be a major status',
    ),
    apply(ctx, spec) {
      const who = subject(ctx, spec);
      if (!who || !ctx.host.roll(pct(spec))) return;
      ctx.host.inflictStatus(who, spec.status as MajorStatusId, isSelf(spec) ? null : ctx.user);
    },
  },
  {
    kind: 'volatile',
    sources: ['move', 'call', 'combo', 'item'],
    order: 31,
    validate: checks(known('status', 'chance', 'self'), chance, self, (s) =>
      (MOVE_VOLATILES as readonly string[]).includes(s.status as string)
        ? null
        : `status must be one of ${MOVE_VOLATILES.join(', ')}`,
    ),
    apply(ctx, spec) {
      const who = subject(ctx, spec);
      if (!who || !ctx.host.roll(pct(spec))) return;
      ctx.host.addVolatile(who, spec.status as VolatileStatusId, ctx.user);
    },
  },
  {
    kind: 'stages',
    sources: ['move', 'call', 'combo', 'item'],
    order: 32,
    validate: checks(
      known('stat', 'by', 'chance', 'self'),
      chance,
      self,
      (s) =>
        (STAGE_STATS as readonly string[]).includes(s.stat as string) ? null : 'stat must be a stage stat',
      (s) =>
        Number.isInteger(s.by) && s.by !== 0 && Math.abs(s.by as number) <= 6
          ? null
          : 'by must be a non-zero integer in −6..6',
    ),
    apply(ctx, spec) {
      const who = subject(ctx, spec);
      if (!who || !ctx.host.roll(pct(spec))) return;
      ctx.host.changeStage(who, spec.stat as StageStat, spec.by as number);
    },
  },
  {
    kind: 'heal',
    sources: ['move', 'call', 'combo', 'item'],
    order: 20,
    validate: checks(known('num', 'den'), fraction),
    apply(ctx, spec) {
      const who = ctx.target ?? ctx.user;
      ctx.host.heal(
        who,
        Math.max(1, Math.floor((who.k.stats.hp * (spec.num as number)) / (spec.den as number))),
      );
    },
  },
  {
    kind: 'drain',
    sources: ['move', 'combo'],
    order: 21,
    once: true,
    validate: checks(known('num', 'den'), fraction),
    apply(ctx, spec) {
      if (ctx.damage <= 0) return;
      ctx.host.heal(
        ctx.user,
        Math.max(1, Math.floor((ctx.damage * (spec.num as number)) / (spec.den as number))),
      );
    },
  },
  {
    kind: 'recoil',
    sources: ['move', 'combo'],
    order: 22,
    once: true,
    validate: checks(known('num', 'den'), fraction),
    apply(ctx, spec) {
      if (ctx.damage <= 0) return;
      ctx.host.recoil(
        ctx.user,
        Math.max(1, Math.floor((ctx.damage * (spec.num as number)) / (spec.den as number))),
      );
    },
  },
  {
    kind: 'cure',
    sources: ['move', 'call', 'combo', 'item'],
    order: 23,
    validate: checks(known('self'), self),
    apply(ctx, spec) {
      const who = subject(ctx, spec) ?? ctx.user;
      ctx.host.cure(who);
    },
  },
  {
    kind: 'weather',
    sources: ['move', 'call', 'combo'],
    order: 40,
    once: true,
    validate: checks(known('weather'), (s) =>
      isBattleWeather(s.weather) && s.weather !== 'none'
        ? null
        : 'weather must be a battle weather other than none',
    ),
    apply(ctx, spec) {
      ctx.host.setWeather(spec.weather as BattleWeather, ctx.user);
    },
  },
  {
    kind: 'terrain',
    sources: ['move', 'call', 'combo'],
    order: 41,
    once: true,
    validate: checks(known('terrain'), (s) =>
      isTerrainId(s.terrain) ? null : 'terrain must be a terrain id',
    ),
    apply(ctx, spec) {
      ctx.host.setTerrain(spec.terrain as TerrainId, ctx.user);
    },
  },
  {
    kind: 'sideCondition',
    sources: ['move', 'call', 'combo', 'environment'],
    order: 42,
    once: true,
    validate: checks(
      known('condition', 'side'),
      (s) => (isSideConditionId(s.condition) ? null : 'condition must be a side condition id'),
      (s) => (s.side === 'own' || s.side === 'foe' ? null : "side must be 'own' or 'foe'"),
    ),
    apply(ctx, spec) {
      const own = ctx.user.side;
      ctx.host.addSideCondition(
        spec.side === 'own' ? own : own === 0 ? 1 : 0,
        spec.condition as SideConditionId,
      );
    },
  },
  {
    kind: 'guardAlly',
    sources: ['move', 'call'],
    order: 10,
    once: true,
    validate: checks(known()),
    apply(ctx) {
      ctx.host.guardAlly(ctx.user);
    },
  },
  {
    kind: 'airborne',
    sources: ['talent', 'item'],
    order: 0,
    validate: checks(known()),
    hooks: { airborne: () => true },
  },
  {
    kind: 'statusImmunity',
    sources: ['talent', 'item'],
    order: 0,
    validate: checks(known('status'), (s) =>
      isMajorStatusId(s.status as string) ? null : 'status must be a major status',
    ),
    hooks: { blockStatus: (spec, status) => spec.status === status },
  },
  {
    kind: 'typeBoost',
    sources: ['talent', 'item'],
    order: 50,
    validate: checks(
      known('type', 'mul'),
      (s) => ((TYPE_IDS as readonly string[]).includes(s.type as string) ? null : 'type must be a type id'),
      (s) => (typeof s.mul === 'number' && s.mul > 0 && s.mul <= 2 ? null : 'mul must be a number in (0, 2]'),
    ),
    hooks: {
      modifyDamage: (spec, ctx) => (ctx.moveType === (spec.type as TypeId) ? (spec.mul as number) : 1),
    },
  },
];

/** Kinds the move catalog needs beyond the T7 set (track T13 unified the two lists). */
export const CATALOG_EFFECT_KINDS: readonly EffectKindDef[] = [
  {
    kind: 'multiHit',
    sources: ['move'],
    order: 0,
    validate: checks(known('min', 'max'), intIn('min', 2, 5), intIn('max', 2, 5), (s) =>
      (s.min as number) > (s.max as number) ? 'min must not exceed max' : null,
    ),
    moveHooks: { hits: (spec) => [spec.min as number, spec.max as number] },
  },
  {
    kind: 'critStage',
    sources: ['move'],
    order: 0,
    validate: checks(known('by'), intIn('by', 1, 2)),
    moveHooks: { critStage: (spec) => spec.by as number },
  },
  {
    kind: 'restoreStamina',
    sources: ['move', 'call', 'combo', 'item'],
    order: 24,
    validate: checks(known('amount', 'self'), intIn('amount', 5, 50), self),
    apply(ctx, spec) {
      const who = subject(ctx, spec) ?? ctx.user;
      ctx.host.changeStamina(who, spec.amount as number);
    },
  },
  {
    kind: 'staminaDrain',
    sources: ['move', 'combo'],
    order: 25,
    validate: checks(known('amount', 'chance'), intIn('amount', 5, 50), chance),
    apply(ctx, spec) {
      if (!ctx.target || ctx.target === ctx.user || !ctx.host.roll(pct(spec))) return;
      ctx.host.changeStamina(ctx.target, -(spec.amount as number));
    },
  },
  {
    kind: 'revive',
    sources: ['item'],
    order: 19,
    validate: checks(known('num', 'den'), fraction),
    apply(ctx, spec) {
      const who = ctx.target;
      if (!who) return;
      ctx.host.revive(
        who,
        Math.max(1, Math.floor((who.k.stats.hp * (spec.num as number)) / (spec.den as number))),
      );
    },
  },
];

/** A fresh registry with every kind (built-in, catalog, Calls, talents, classes, items); add more with `register`. */
export function createEffectRegistry(): EffectRegistry {
  const r = new EffectRegistry();
  for (const def of BUILTIN_EFFECT_KINDS) r.register(def);
  for (const def of CATALOG_EFFECT_KINDS) r.register(def);
  for (const def of FEATURE_EFFECT_KINDS) r.register(def);
  for (const def of ITEM_EFFECT_KINDS) r.register(def);
  return r;
}

/** The registry battles use unless the caller passes its own. */
export const DEFAULT_EFFECTS: EffectRegistry = createEffectRegistry().freeze();
