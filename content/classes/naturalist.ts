/**
 * Naturalist (trainers-competition draft §3.3). Passive: weather or terrain the side sets lasts one more turn.
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'naturalist',
    name: 'Naturalist',
    passive: [{ kind: 'effect', effects: [{ kind: 'fieldTurnsAdd', turns: 1 }] }],
    enhancedCalls: ['analyse', 'disrupt'],
    callMods: {},
    fieldPerk: 'hidden habitat hints; capture success bonus',
  },
]);
