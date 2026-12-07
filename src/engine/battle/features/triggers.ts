/**
 * Triggers (combat draft §3.9; track T13b): what arms a reaction Call or a tier-3 combo.
 * Reaction Calls and reactive combos share the event triggers; conditional combos read a
 * state condition when they resolve.
 *
 * Event triggers (reactive):
 *   foeCharge    a foe begins charging a charge move or combo (target: that foe)
 *   hit          the holder is hit by a foe's attack and still stands (target: the attacker)
 *   allyHit      the holder's ally is hit by a foe's attack and still stands (target: the attacker)
 *   foeSwitchIn  a foe switches in by choice (target: the newcomer)
 *
 * State conditions (conditional), checked when the combo resolves:
 *   foeStatus    { status? }   the target has a major status (this one, if given)
 *   weather      { weather }   this battle weather is up
 *   terrain      { terrain }   this terrain is up
 *   userHpBelow  { pct }       the user's HP is below pct per cent (1..99)
 */
import type { TerrainId } from '../../../contracts/battle';
import type { PlayerCombo, TriggerSpec } from '../../../contracts/move';
import { isMajorStatusId } from '../../../contracts/statuses';
import { type BattleState, type KindrelState, maxHp } from '../core/state';
import { currentTerrain, currentWeather } from '../field/state';
import { isTerrainId } from '../field/terrain';
import { isBattleWeather } from '../field/weather';

export const REACTIVE_TRIGGERS = ['foeCharge', 'hit', 'allyHit', 'foeSwitchIn'] as const;
export type ReactiveTrigger = (typeof REACTIVE_TRIGGERS)[number];

export const CONDITIONAL_TRIGGERS = ['foeStatus', 'weather', 'terrain', 'userHpBelow'] as const;
export type ConditionalTrigger = (typeof CONDITIONAL_TRIGGERS)[number];

export function isReactiveTrigger(t: TriggerSpec | undefined): t is TriggerSpec & { on: ReactiveTrigger } {
  return t !== undefined && (REACTIVE_TRIGGERS as readonly string[]).includes(t.on);
}

/** A conditional trigger with valid parameters. */
export function isConditionalTrigger(t: TriggerSpec | undefined): boolean {
  if (t === undefined || !(CONDITIONAL_TRIGGERS as readonly string[]).includes(t.on)) return false;
  switch (t.on as ConditionalTrigger) {
    case 'foeStatus':
      return t.status === undefined || isMajorStatusId(t.status as string);
    case 'weather':
      return isBattleWeather(t.weather) && t.weather !== 'none';
    case 'terrain':
      return isTerrainId(t.terrain);
    case 'userHpBelow':
      return Number.isInteger(t.pct) && (t.pct as number) >= 1 && (t.pct as number) <= 99;
  }
}

/** How a combo resolves in battle: tier 3 by its trigger, everything else in sequence. */
export type ComboMode = 'sequential' | 'conditional' | 'reactive' | 'invalid';

export function comboModeOf(combo: PlayerCombo): ComboMode {
  if (combo.tier !== 3 || combo.trigger === undefined) return 'sequential';
  if (isReactiveTrigger(combo.trigger)) return 'reactive';
  return isConditionalTrigger(combo.trigger) ? 'conditional' : 'invalid';
}

/** Whether a conditional combo's condition holds now. */
export function conditionHolds(
  t: TriggerSpec,
  state: BattleState,
  user: KindrelState,
  target: KindrelState | null,
): boolean {
  switch (t.on as ConditionalTrigger) {
    case 'foeStatus':
      return (
        target !== null &&
        target.k.status !== null &&
        (t.status === undefined || t.status === target.k.status)
      );
    case 'weather':
      return currentWeather(state.field) === t.weather;
    case 'terrain':
      return currentTerrain(state.field) === (t.terrain as TerrainId);
    case 'userHpBelow':
      return user.k.hp * 100 < (t.pct as number) * maxHp(user);
    default:
      return false;
  }
}
