/**
 * The eight Calls (trainers-competition draft §3.4; REVIEW.md C14). Calls complement Kindrels
 * and never replace them: no Call deals damage or heals HP. Resolution is combat's; effects
 * here use only kinds the effect registry lists, and the rest wait in `PENDING_EFFECTS`.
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
  call('analyse', 'Analyse', 1, 'foe', BOTH),
  // An ally's move this turn skips its accuracy check.
  call('focus', 'Focus', 2, 'selfOrAlly', BOTH),
  // An active ally regains 30 stamina.
  call('rally', 'Rally', 2, 'selfOrAlly', BOTH),
  // Switch, with the tactical switching cost waived (the switch rides on the Call command).
  call('withdraw', 'Withdraw', 1, 'self', BOTH),
  // Doubles or co-op only: the allies' moves form a known cooperative combo, else the second
  // hit on the same target gets +15%.
  call('coordinate', 'Coordinate', 3, 'ownSide', ['doubles']),
  // An ally takes −30% damage this turn.
  call('brace', 'Brace', 2, 'selfOrAlly', BOTH),
  // A foe's move this turn costs +20 stamina; a charging move loses its charge.
  call('disrupt', 'Disrupt', 2, 'foe', BOTH),
  // Cure an ally's non-volatile status.
  call('recover', 'Recover', 2, 'selfOrAlly', BOTH, [{ kind: 'cure' }]),
]);

/** Proposed effect kinds per Call id (see `pending.ts`). */
export const PENDING_EFFECTS: Readonly<Record<string, PendingEffects>> = {
  analyse: { effects: [{ kind: 'reveal', moves: true, talents: true }] },
  focus: { effects: [{ kind: 'skipAccuracy' }] },
  rally: { effects: [{ kind: 'restoreStamina', amount: 30 }] },
  withdraw: { effects: [{ kind: 'waiveSwitchCost' }] },
  coordinate: { effects: [{ kind: 'coordinate', fallbackMul: 1.15 }] },
  brace: { effects: [{ kind: 'damageTakenMul', mul: 0.7 }] },
  disrupt: { effects: [{ kind: 'staminaCostAdd', add: 20 }, { kind: 'dropCharge' }] },
};
