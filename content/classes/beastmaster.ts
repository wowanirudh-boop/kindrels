/**
 * Beastmaster (trainers-competition draft §3.3). Passive: +1 tier-4 talent allowance on one designated Kindrel (REVIEW.md C25).
 * Each class is its own file, so the roster (gate M5a) changes by adding or removing files.
 */

import { defineContent } from '../_lib';
import type { PendingEffects } from '../calls/pending';
import { CLASS_PROVENANCE } from './_shared';

export const CLASS = defineContent('class', CLASS_PROVENANCE, [
  {
    id: 'beastmaster',
    name: 'Beastmaster',
    passive: [{ kind: 'extraTier4', count: 1 }],
    enhancedCalls: ['rally', 'recover'],
    callMods: {},
    fieldPerk: 'training facilities give extra mastery progress',
  },
]);

/** Effects waiting for registered kinds (see `content/calls/pending.ts`). */
export const PENDING_EFFECTS: PendingEffects = {
  callMods: { rally: [{ kind: 'restoreStamina', amount: 15 }] },
};
