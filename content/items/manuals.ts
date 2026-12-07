/**
 * Move manuals (creatures-progression draft §3.7): reusable key items, so one manual teaches
 * its move to every compatible Kindrel. A Kindrel can learn it when its form accepts one of
 * the move's tags (`FormDef.teachable`), has the anatomy the move requires and has reached the
 * move's learn tier (`teachFromManual` in src/engine/progression/items, through the library).
 * Manuals hold support and field moves that level learnsets rarely carry.
 */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

const manual = (move: string, name: string) =>
  item(
    'manual',
    `manual-${move}`,
    `Manual: ${name}`,
    `Teaches ${name} to any Kindrel that can learn it. Never used up.`,
    [{ kind: 'teachMove', moveId: move }],
  );

export const MANUALS = defineContent('item', ITEM_PROVENANCE, [
  manual('hold-fast', 'Hold Fast'),
  manual('steady-breath', 'Steady Breath'),
  manual('whistling-wind', 'Whistling Wind'),
  manual('echo-burst', 'Echo Burst'),
  manual('drowsy-pollen', 'Drowsy Pollen'),
  manual('rain-chant', 'Rain Chant'),
  manual('sun-call', 'Sun Call'),
  manual('snow-song', 'Snow Song'),
  manual('sand-call', 'Sand Call'),
  manual('storm-call', 'Storm Call'),
  manual('shard-scatter', 'Shard Scatter'),
  manual('thread-trap', 'Thread Trap'),
  manual('charged-field', 'Charged Field'),
  manual('wildwood-rite', 'Wildwood Rite'),
  manual('radiant-mend', 'Radiant Mend'),
  manual('canopy-beam', 'Canopy Beam'),
]);
