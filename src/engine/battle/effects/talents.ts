/**
 * Talent hooks outside the runtime (track T13, REVIEW.md P5). Legal actions, views and the
 * engine all price moves the same way, so the talent-aware stamina cost lives here as a pure
 * function of the registry and the Kindrel's state.
 */
import type { EffectSpec, EquippedMove, MoveDef } from '../../../contracts/move';
import { STAMINA_POOL_TALENT_RANGE } from '../core/constants';
import { moveStaminaCost } from '../core/stamina';
import type { KindrelState } from '../core/state';
import {
  type EffectRegistry,
  type Handler,
  type HookName,
  orderHandlers,
  type PassiveHooks,
} from './registry';

/** One Kindrel's talent handlers for a hook, in handler order (kind order, then list order). */
export function talentHandlers<K extends HookName>(
  registry: EffectRegistry,
  ks: Pick<KindrelState, 'k' | 'side'>,
  hook: K,
): { spec: EffectSpec; fn: NonNullable<PassiveHooks[K]> }[] {
  const hs: Handler<{ spec: EffectSpec; fn: NonNullable<PassiveHooks[K]> }>[] = [];
  let seq = 0;
  for (const t of ks.k.talents)
    for (const spec of t.effects) {
      const def = registry.has(spec.kind) ? registry.get(spec.kind) : undefined;
      const fn = def?.hooks?.[hook];
      if (def && fn)
        hs.push({
          order: def.order,
          speed: 0,
          side: ks.side,
          slot: 0,
          seq,
          value: { spec, fn: fn as NonNullable<PassiveHooks[K]> },
        });
      seq++;
    }
  return orderHandlers(hs).map((h) => h.value);
}

/** What a move costs this Kindrel now: tier, mastery, escalation, then talents (at least 0). */
export function staminaCostOf(
  registry: EffectRegistry,
  ks: Pick<KindrelState, 'k' | 'side' | 'guardChain' | 'healUses'>,
  move: MoveDef,
  equipped: EquippedMove,
): number {
  let cost = moveStaminaCost(move, equipped, ks);
  for (const { spec, fn } of talentHandlers(registry, ks, 'modifyStaminaCost'))
    cost = fn(spec, cost, { holder: ks, move });
  return Math.max(0, Math.round(cost));
}

/** End-of-turn regeneration after talents (at least 0). */
export function staminaRegenOf(registry: EffectRegistry, ks: KindrelState, base: number): number {
  let regen = base;
  for (const { spec, fn } of talentHandlers(registry, ks, 'modifyStaminaRegen')) regen = fn(spec, regen, ks);
  return Math.max(0, Math.round(regen));
}

/** The talent change to the stamina pool, clamped to ±20 (§3.2). */
export function staminaPoolDelta(registry: EffectRegistry, ks: Pick<KindrelState, 'k' | 'side'>): number {
  let sum = 0;
  for (const { spec, fn } of talentHandlers(registry, ks, 'staminaPool')) sum += fn(spec);
  return Math.max(-STAMINA_POOL_TALENT_RANGE, Math.min(STAMINA_POOL_TALENT_RANGE, sum));
}

/** A move-level sum or product over the holder's talents. */
export function talentMoveSum(
  registry: EffectRegistry,
  ks: Pick<KindrelState, 'k' | 'side'>,
  move: MoveDef | null,
  hook: 'modifyCritStage' | 'modifyPriority',
): number {
  let sum = 0;
  for (const { spec, fn } of talentHandlers(registry, ks, hook)) sum += fn(spec, { holder: ks, move });
  return sum;
}

export function talentAccuracyMul(
  registry: EffectRegistry,
  ks: Pick<KindrelState, 'k' | 'side'>,
  move: MoveDef | null,
): number {
  let mul = 1;
  for (const { spec, fn } of talentHandlers(registry, ks, 'modifyAccuracy'))
    mul *= fn(spec, { holder: ks, move });
  return mul;
}
