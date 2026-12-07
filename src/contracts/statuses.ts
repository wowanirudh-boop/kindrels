/**
 * Battle statuses (combat draft §3.6; REVIEW.md C22). Combat owns the rules; this file
 * owns the names. Art shows major statuses through `StatusLook` (src/contracts/art.ts).
 */
import type { StatusLook } from './art';

/** Major statuses: one at a time, kept after battle and saved with the Kindrel. */
export const MAJOR_STATUS_IDS = ['burn', 'frostbite', 'poison', 'venom', 'paralysis', 'sleep'] as const;
export type MajorStatusId = (typeof MAJOR_STATUS_IDS)[number];

/** The status a Kindrel carries; `StatusId` is combat's name for the major statuses. */
export type StatusId = MajorStatusId;

/** Volatile statuses: cleared on switching out, never saved. */
export const VOLATILE_STATUS_IDS = [
  'confused',
  'flinch',
  'bound',
  'provoked',
  'guarding',
  'windup',
  'drawFire',
  'focused',
  /** Will take the next single-target hit aimed at its ally this turn. */
  'guardingAlly',
] as const;
export type VolatileStatusId = (typeof VOLATILE_STATUS_IDS)[number];

/** How each major status, and confusion, looks on a creature. */
export const STATUS_LOOKS: Readonly<Record<MajorStatusId | 'confused', StatusLook>> = Object.freeze({
  burn: 'burned',
  frostbite: 'frostbitten',
  poison: 'poisoned',
  venom: 'poisoned',
  paralysis: 'paralyzed',
  sleep: 'asleep',
  confused: 'confused',
});

export function isMajorStatusId(s: string): s is MajorStatusId {
  return (MAJOR_STATUS_IDS as readonly string[]).includes(s);
}
