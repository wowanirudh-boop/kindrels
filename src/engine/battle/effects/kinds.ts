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
 */

import type { StageStat, TerrainId } from '../../../contracts/battle';
import { TYPE_IDS, type TypeId } from '../../../contracts/ids';
import type { EffectSpec } from '../../../contracts/move';
import { isMajorStatusId, type MajorStatusId, type VolatileStatusId } from '../../../contracts/statuses';
import { STAGE_STATS } from '../core/state';
import type { SideConditionId } from '../field/sideConditions';
import { isSideConditionId } from '../field/sideConditions';
import { isTerrainId } from '../field/terrain';
import type { BattleWeather } from '../field/weather';
import { isBattleWeather } from '../field/weather';
import { type EffectContext, type EffectKindDef, EffectRegistry } from './registry';

/** Volatiles a move may set; windup and focused belong to combos and Calls. */
export const MOVE_VOLATILES = ['confused', 'flinch', 'bound', 'provoked', 'drawFire', 'guarding'] as const;

type Check = (spec: EffectSpec) => string | null;

function checks(...fns: Check[]): (spec: EffectSpec) => string[] {
  return (spec) => fns.map((f) => f(spec)).filter((m): m is string => m !== null);
}

const known =
  (...keys: string[]): Check =>
  (spec) => {
    const extra = Object.keys(spec).filter((k) => k !== 'kind' && !keys.includes(k));
    return extra.length ? `unknown parameter(s) ${extra.join(', ')}` : null;
  };
const chance: Check = (s) =>
  s.chance === undefined ||
  (Number.isInteger(s.chance) && (s.chance as number) >= 1 && (s.chance as number) <= 100)
    ? null
    : 'chance must be an integer per cent in 1..100';
const self: Check = (s) =>
  s.self === undefined || typeof s.self === 'boolean' ? null : 'self must be a boolean';
const fraction: Check = (s) =>
  Number.isInteger(s.num) &&
  Number.isInteger(s.den) &&
  (s.num as number) > 0 &&
  (s.den as number) >= (s.num as number)
    ? null
    : 'num and den must be integers with 0 < num <= den';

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
      ctx.host.setWeather(spec.weather as BattleWeather);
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
      ctx.host.setTerrain(spec.terrain as TerrainId);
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

/** A fresh registry with the built-in kinds; add more with `register`. */
export function createEffectRegistry(): EffectRegistry {
  const r = new EffectRegistry();
  for (const def of BUILTIN_EFFECT_KINDS) r.register(def);
  return r;
}

/** The registry battles use unless the caller passes its own. */
export const DEFAULT_EFFECTS: EffectRegistry = createEffectRegistry().freeze();
