/**
 * Warden (trainers-competition draft §3.3). Passive: defensive moves cost 5 less stamina.
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'warden',
    name: 'Warden',
    passive: [{ kind: 'effect', effects: [{ kind: 'staminaCostAdd', staminaTier: 'defensive', add: -5 }] }],
    enhancedCalls: ['brace', 'rally'],
    callMods: { brace: [{ kind: 'damageTakenMul', mul: 0.6, bothActives: true }] },
    fieldPerk: 'in battle, the team takes no damage from entry hazards or sandstorm',
    fieldPerkEffects: [{ kind: 'hazardGuard' }],
  },
]);
