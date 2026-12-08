/**
 * Artificer (trainers-competition draft §3.3). Passive: one more item use in item-limited battles.
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'artificer',
    name: 'Artificer',
    passive: [{ kind: 'effect', effects: [{ kind: 'itemUsesAdd', uses: 1 }] }],
    enhancedCalls: ['recover', 'disrupt'],
    callMods: { recover: [{ kind: 'cureVolatiles' }], disrupt: [{ kind: 'cpCostSet', cp: 1 }] },
    // Owner decision v0.68: existing systems, not crafting.
    fieldPerk: 'stores sell orbs 15% cheaper, and dig spots turn up catalysts more often',
  },
]);
