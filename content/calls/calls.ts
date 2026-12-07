/**
 * The eight Calls (trainers-competition draft §3.4; REVIEW.md C14). Calls complement Kindrels
 * and never replace them: no Call deals damage or heals HP. Resolution is combat's; every
 * effect kind is registered in the battle effect registry (track T13).
 */
import type { CallDef } from '../../src/contracts/battle';
import { defineContent, type Raw } from '../_lib';
import type { PendingEffects } from './pending';

const PROVENANCE = {
  method: 'hand-written',
  author: 'assistant',
  brief: 'planning/trainers-competition.md §3.4; REVIEW.md C14',
  briefVersion: 1,
  reviewedBatch: 'unreviewed',
  date: '2026-12-07',
} as const;

const BOTH = ['singles', 'doubles'] as const;

const call = (
  id: string,
  name: string,
  cpCost: number,
  target: Raw<CallDef>['target'],
  formats: Raw<CallDef>['formats'],
  effects: Raw<CallDef>['effects'] = [],
): Raw<CallDef> => ({ id, name, cpCost, timing: 'command', target, formats, effects });

export const CALLS = defineContent('call', PROVENANCE, [
  // Reveal one foe's equipped moves and active talents for the rest of the battle.
  call('analyse', 'Analyse', 1, 'foe', BOTH, [{ kind: 'reveal', moves: true, talents: true }]),
  // An ally's move this turn skips its accuracy check.
  call('focus', 'Focus', 2, 'selfOrAlly', BOTH, [{ kind: 'skipAccuracy' }]),
  // An active ally regains 30 stamina.
  call('rally', 'Rally', 2, 'selfOrAlly', BOTH, [{ kind: 'restoreStamina', amount: 30 }]),
  // Switch, with the tactical switching cost waived (the switch rides on the Call command).
  call('withdraw', 'Withdraw', 1, 'self', BOTH, [{ kind: 'waiveSwitchCost' }]),
  // Doubles or co-op only: the allies' moves form a known cooperative combo, else the second
  // hit on the same target gets +15%.
  call('coordinate', 'Coordinate', 3, 'ownSide', ['doubles'], [{ kind: 'coordinate', fallbackMul: 1.15 }]),
  // An ally takes −30% damage this turn.
  call('brace', 'Brace', 2, 'selfOrAlly', BOTH, [{ kind: 'damageTakenMul', mul: 0.7 }]),
  // A foe's move this turn costs +20 stamina; a charging move loses its charge.
  call('disrupt', 'Disrupt', 2, 'foe', BOTH, [{ kind: 'staminaCostAdd', add: 20 }, { kind: 'dropCharge' }]),
  // Cure an ally's non-volatile status.
  call('recover', 'Recover', 2, 'selfOrAlly', BOTH, [{ kind: 'cure' }]),
]);

/** Every Call's effects are registered now; nothing waits (kept for the trainers tests). */
export const PENDING_EFFECTS: Readonly<Record<string, PendingEffects>> = {};
