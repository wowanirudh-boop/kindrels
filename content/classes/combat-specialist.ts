/**
 * Combat Specialist (trainers-competition draft §3.3). Passive: combo stamina cost −20%.
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'combat-specialist',
    name: 'Combat Specialist',
    passive: [{ kind: 'effect', effects: [{ kind: 'comboStaminaMul', mul: 0.8 }] }],
    enhancedCalls: ['focus', 'coordinate'],
    callMods: { focus: [{ kind: 'powerMul', mul: 1.1 }] },
    fieldPerk: 'the combo facility unlocks one tier earlier',
  },
]);
