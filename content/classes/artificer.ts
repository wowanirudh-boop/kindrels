/**
 * Artificer (trainers-competition draft §3.3). Passive: one more item use in item-limited battles.
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import type { PendingEffects } from '../calls/pending';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'artificer',
    name: 'Artificer',
    passive: [{ kind: 'effect', effects: [] }],
    enhancedCalls: ['recover', 'disrupt'],
    callMods: {},
    fieldPerk: 'crafts catalysts and capture orbs',
  },
]);

/** Effects waiting for registered kinds (see `content/calls/pending.ts`). */
export const PENDING_EFFECTS: PendingEffects = {
  effects: [{ kind: 'itemUsesAdd', uses: 1 }],
  callMods: { recover: [{ kind: 'cureVolatiles' }], disrupt: [{ kind: 'cpCostSet', cp: 1 }] },
};
