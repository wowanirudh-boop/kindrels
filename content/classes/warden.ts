/**
 * Warden (trainers-competition draft §3.3). Passive: defensive moves cost 5 less stamina.
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import type { PendingEffects } from '../calls/pending';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'warden',
    name: 'Warden',
    passive: [{ kind: 'effect', effects: [] }],
    enhancedCalls: ['brace', 'rally'],
    callMods: {},
    fieldPerk: 'the party takes no field-hazard damage',
  },
]);

/** Effects waiting for registered kinds (see `content/calls/pending.ts`). */
export const PENDING_EFFECTS: PendingEffects = {
  effects: [{ kind: 'staminaCostAdd', staminaTier: 'defensive', add: -5 }],
  callMods: { brace: [{ kind: 'damageTakenMul', mul: 0.6, bothActives: true }] },
};
