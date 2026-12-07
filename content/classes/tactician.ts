/**
 * Tactician (trainers-competition draft §3.3). Passive: the Kindrel brought in by Withdraw may also use a move costing at most 10 stamina that turn.
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import type { PendingEffects } from '../calls/pending';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'tactician',
    name: 'Tactician',
    passive: [{ kind: 'effect', effects: [] }],
    enhancedCalls: ['withdraw', 'analyse'],
    callMods: {},
    fieldPerk: "scouting shows bracket opponents' last-used leads",
  },
]);

/** Effects waiting for registered kinds (see `content/calls/pending.ts`). */
export const PENDING_EFFECTS: PendingEffects = {
  effects: [{ kind: 'withdrawFollowUp', maxStamina: 10 }],
  callMods: { analyse: [{ kind: 'cpCostSet', cp: 0, usesPerBattle: 1 }] },
};
