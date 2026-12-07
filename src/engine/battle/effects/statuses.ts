/**
 * Major and volatile status rules (combat draft §3.6; REVIEW C22). The numbers live here;
 * the effect runtime applies them.
 */
import type { TypeId } from '../../../contracts/ids';
import type { MajorStatusId, VolatileStatusId } from '../../../contracts/statuses';

/** Types that cannot get each major status. */
export const STATUS_IMMUNE_TYPES: Readonly<Record<MajorStatusId, readonly TypeId[]>> = Object.freeze({
  burn: ['fire'],
  frostbite: ['ice'],
  poison: ['poison', 'metal'],
  venom: ['poison', 'metal'],
  paralysis: ['electric'],
  sleep: [],
});

export function statusImmuneByType(status: MajorStatusId, types: readonly TypeId[]): boolean {
  return STATUS_IMMUNE_TYPES[status].some((t) => types.includes(t));
}

/** End-of-turn damage as a fraction of max HP: burn and frostbite 1/16, poison 1/8. */
export const STATUS_DAMAGE_DIVISOR: Readonly<Partial<Record<MajorStatusId, number>>> = Object.freeze({
  burn: 16,
  frostbite: 16,
  poison: 8,
});
/** Venom: max HP × n / 16 on its n-th end of turn on the field. */
export const VENOM_DIVISOR = 16;
/** Paralysis: 1 in 4 to lose the action. */
export const PARALYSIS_STOP: readonly [number, number] = [1, 4];
/** Sleep lasts 1–3 turns, rolled when applied. */
export const SLEEP_TURNS: readonly [number, number] = [1, 3];

/** Confusion: 2–4 turns; 1 in 3 to hit itself with a 40-power typeless physical blow. */
export const CONFUSION_TURNS: readonly [number, number] = [2, 4];
export const CONFUSION_HIT: readonly [number, number] = [1, 3];
export const CONFUSION_POWER = 40;
/** Bound: 4–5 turns, 1/8 of max HP at end of turn, no switching. */
export const BOUND_TURNS: readonly [number, number] = [4, 5];
export const BOUND_DIVISOR = 8;
/** Provoked: 3 turns without status moves. */
export const PROVOKED_TURNS = 3;

/** Turns for a new volatile: [min, max], or null for "until the end of this turn". */
export function volatileTurns(status: VolatileStatusId): readonly [number, number] | null {
  switch (status) {
    case 'confused':
      return CONFUSION_TURNS;
    case 'bound':
      return BOUND_TURNS;
    case 'provoked':
      return [PROVOKED_TURNS, PROVOKED_TURNS];
    default:
      return null;
  }
}

/** A fraction of max HP, at least 1. */
export function fractionOf(maxHp: number, num: number, den: number): number {
  return Math.max(1, Math.floor((maxHp * num) / den));
}
