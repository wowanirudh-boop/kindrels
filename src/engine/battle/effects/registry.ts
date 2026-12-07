/**
 * The effect registry (combat draft §3.9). One registry serves every source: moves, talents,
 * Calls, combos, items and the battle environment. Each `EffectSpec` names a registered
 * `kind`; data validation rejects unknown kinds and bad parameters before a battle starts.
 *
 * A kind may resolve when used (`apply`, for moves and Calls) and may subscribe to passive
 * hooks (for talents). Handlers run in a fixed order: the kind's `order`, then the source's
 * effective Speed (high first), then side, then slot, then the position of the spec in its
 * list, so the same battle always applies them in the same sequence.
 */
import type { BattleData, BattleSetup, SideId, TerrainId } from '../../../contracts/battle';
import type { TypeId } from '../../../contracts/ids';
import type { EffectSpec, MoveCategory, MoveDef } from '../../../contracts/move';
import type { MajorStatusId } from '../../../contracts/statuses';
import type { KindrelState } from '../core/state';
import type { BattleWeather } from '../field/weather';
import type { EffectHost } from './host';

/** Where an effect spec may appear. */
export const EFFECT_SOURCES = ['move', 'talent', 'call', 'combo', 'item', 'environment', 'class'] as const;
export type EffectSource = (typeof EFFECT_SOURCES)[number];

/** What a kind's `apply` sees when a move or Call resolves it. */
export interface EffectContext {
  host: EffectHost;
  user: KindrelState;
  /** The Kindrel this application is for; null for once-per-use effects. */
  target: KindrelState | null;
  /** The side a side-targeting move aimed at. */
  targetSide: SideId | null;
  move: MoveDef | null;
  /** Damage dealt to `target` (per-target effects) or in total (once-per-use effects). */
  damage: number;
}

/** What a `modifyDamage` hook sees. */
export interface DamageHookContext {
  user: KindrelState;
  target: KindrelState;
  moveType: TypeId | null;
  /** The hit's category (absent for callers that predate it). */
  category?: Exclude<MoveCategory, 'status'>;
  /** The weather and terrain now (absent for callers that predate them). */
  weather?: BattleWeather;
  terrain?: TerrainId | null;
}

/** The field a Speed hook sees. */
export interface FieldEnv {
  weather: BattleWeather;
  terrain: TerrainId | null;
}

/** What a move-level talent hook sees: the holder and the move it uses (null for Strain). */
export interface MoveHookContext {
  holder: Pick<KindrelState, 'k' | 'side'>;
  move: MoveDef | null;
}

/** Passive hooks a talent's effects can subscribe to. Each takes its own spec first. */
export interface PassiveHooks {
  /** True makes the holder airborne (not grounded). */
  airborne?(spec: EffectSpec): boolean;
  /** True blocks the status on the holder. */
  blockStatus?(spec: EffectSpec, status: MajorStatusId): boolean;
  /** Multiplier on the holder's outgoing damage. */
  modifyDamage?(spec: EffectSpec, ctx: DamageHookContext): number;
  /** Multiplier on the holder's Speed. */
  modifySpeed?(spec: EffectSpec, holder: KindrelState, env?: FieldEnv): number;
  /** Multiplier on damage the holder takes (`ctx.user` is the attacker; track T13b). */
  modifyDamageTaken?(spec: EffectSpec, ctx: DamageHookContext): number;
  /** The holder's combo stamina cost, transformed (track T13b). */
  modifyComboCost?(spec: EffectSpec, cost: number): number;
  /** Fraction of max HP the holder regains at the end of each turn, as [num, den]. */
  residualHeal?(spec: EffectSpec): readonly [number, number];
  /** Fraction of its max HP a foe loses when its contact move hits the holder, as [num, den]. */
  contactDamage?(spec: EffectSpec): readonly [number, number];
  /** The holder's stamina cost for a move, transformed (track T13). */
  modifyStaminaCost?(spec: EffectSpec, cost: number, ctx: MoveHookContext): number;
  /** The holder's end-of-turn stamina regeneration, transformed. */
  modifyStaminaRegen?(spec: EffectSpec, regen: number, holder: KindrelState): number;
  /** Multiplier on the hit chance of the holder's moves. */
  modifyAccuracy?(spec: EffectSpec, ctx: MoveHookContext): number;
  /** Crit stages added to the holder's moves. */
  modifyCritStage?(spec: EffectSpec, ctx: MoveHookContext): number;
  /** Priority added to the holder's moves. */
  modifyPriority?(spec: EffectSpec, ctx: MoveHookContext): number;
  /** Multiplier on the holder's attacking stat when it hits. */
  modifyAttackStat?(spec: EffectSpec, ctx: DamageHookContext): number;
  /** Multiplier on the holder's defending stat when it is hit (`ctx.user` is the attacker). */
  modifyDefenceStat?(spec: EffectSpec, ctx: DamageHookContext): number;
  /** Change to the holder's stamina pool at battle start (summed, clamped to ±20). */
  staminaPool?(spec: EffectSpec): number;
}

/** Hooks a kind has on the move whose effect list holds it (read when the move strikes). */
export interface MoveHooks {
  /** Crit stages the move adds. */
  critStage?(spec: EffectSpec): number;
  /** The move strikes a number of times in [min, max] (rolled once per target). */
  hits?(spec: EffectSpec): readonly [number, number];
}
export type HookName = keyof PassiveHooks;

export interface EffectKindDef {
  readonly kind: string;
  readonly sources: readonly EffectSource[];
  /** Handler order: lower runs first. */
  readonly order: number;
  /** Problems with a spec's parameters; empty when valid. */
  validate(spec: EffectSpec): string[];
  /** Resolves the effect when a move or Call uses it. */
  apply?(ctx: EffectContext, spec: EffectSpec): void;
  /** Applies once per use (after all targets) rather than once per target hit. */
  readonly once?: boolean;
  readonly hooks?: PassiveHooks;
  readonly moveHooks?: MoveHooks;
}

/** One subscribed handler, with the keys that order it. */
export interface Handler<T = unknown> {
  order: number;
  /** The source's effective Speed; field handlers use 0. */
  speed: number;
  /** null for the field itself, which runs before both sides at equal order and Speed. */
  side: SideId | null;
  slot: number;
  /** Position of the spec within its source's list. */
  seq: number;
  value: T;
}

export function compareHandlers(a: Handler, b: Handler): number {
  return (
    a.order - b.order ||
    b.speed - a.speed ||
    (a.side ?? -1) - (b.side ?? -1) ||
    a.slot - b.slot ||
    a.seq - b.seq
  );
}

/** A sorted copy; the sort is total, so the result never depends on input order. */
export function orderHandlers<T>(handlers: readonly Handler<T>[]): Handler<T>[] {
  return [...handlers].sort(compareHandlers);
}

export class UnknownEffectKindError extends Error {
  override name = 'UnknownEffectKindError';
}

export class EffectRegistry {
  private readonly defs = new Map<string, EffectKindDef>();
  private frozen = false;

  register(def: EffectKindDef): this {
    if (this.frozen) throw new Error('this effect registry is frozen; build one with createEffectRegistry()');
    if (this.defs.has(def.kind)) throw new Error(`effect kind "${def.kind}" is already registered`);
    this.defs.set(def.kind, def);
    return this;
  }

  /** No more kinds after this (the shared default registry is frozen). */
  freeze(): this {
    this.frozen = true;
    return this;
  }

  has(kind: string): boolean {
    return this.defs.has(kind);
  }

  get(kind: string): EffectKindDef {
    const def = this.defs.get(kind);
    if (!def) throw new UnknownEffectKindError(`unknown effect kind "${kind}"`);
    return def;
  }

  /** Registered kinds, sorted. */
  kinds(): string[] {
    return [...this.defs.keys()].sort();
  }

  /** Problems with one spec used from `source`, without a location prefix. */
  problems(spec: EffectSpec, source: EffectSource): string[] {
    const def = this.defs.get(spec.kind);
    if (!def) return [`unknown effect kind "${spec.kind}"`];
    if (!def.sources.includes(source)) return [`effect kind "${spec.kind}" is not allowed on a ${source}`];
    return def.validate(spec).map((m) => `${spec.kind}: ${m}`);
  }

  /** Problems with one spec used from `source`; `where` prefixes each message. */
  validate(spec: EffectSpec, source: EffectSource, where: string): string[] {
    return this.problems(spec, source).map((m) => `${where}: ${m}`);
  }

  validateAll(specs: readonly EffectSpec[] | undefined, source: EffectSource, where: string): string[] {
    return (specs ?? []).flatMap((s, i) => this.validate(s, source, `${where}[${i}]`));
  }
}

/** Every effect in the battle catalog: moves (and their variants), combos and Calls. */
export function validateBattleData(data: BattleData, registry: EffectRegistry): string[] {
  const out: string[] = [];
  for (const m of data.moves.values()) {
    out.push(...registry.validateAll(m.effects, 'move', `move ${m.id}`));
    for (const v of m.variants) out.push(...registry.validateAll(v.effects, 'move', `move ${m.id}/${v.id}`));
  }
  for (const c of data.combos.values())
    out.push(...registry.validateAll(c.effects, 'combo', `combo ${c.id}`));
  for (const c of data.calls.values()) out.push(...registry.validateAll(c.effects, 'call', `call ${c.id}`));
  return out;
}

/** Talents on every roster, each side's class, and the environment's hazards. */
export function validateSetupEffects(setup: BattleSetup, registry: EffectRegistry): string[] {
  const out: string[] = [];
  for (const side of setup.sides) {
    for (const k of side.roster)
      for (const t of k.talents)
        out.push(...registry.validateAll(t.effects, 'talent', `talent ${t.id} on ${k.uid}`));
    for (const c of [side.trainerClass, side.secondaryClass]) {
      if (!c) continue;
      out.push(...registry.validateAll(c.passive, 'class', `class ${c.classId} passive`));
      for (const [callId, mods] of Object.entries(c.callMods))
        out.push(...registry.validateAll(mods, 'call', `class ${c.classId} change to ${callId}`));
    }
  }
  out.push(...registry.validateAll(setup.environment.hazards, 'environment', 'environment hazards'));
  return out;
}
