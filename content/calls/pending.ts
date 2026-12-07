/**
 * Effects a Call or class needs but the effect registry (src/engine/battle/effects) does not
 * list yet. Data uses only registered kinds; each proposal here waits for combat (track T13)
 * to register its kind, then moves into the entry's `effects` or `callMods`. Numbers are the
 * trainers-competition draft's (§3.3, §3.4).
 */
import type { EffectSpec } from '../../src/contracts/move';

export interface PendingEffects {
  /** Proposed Call effects (for a Call), or the proposed passive (for a class). */
  readonly effects?: readonly EffectSpec[];
  /** Proposed per-Call changes (for a class). */
  readonly callMods?: Readonly<Record<string, readonly EffectSpec[]>>;
}
