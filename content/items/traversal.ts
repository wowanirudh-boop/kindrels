/**
 * Traversal items, one per capability (world-regions draft §3.5; no riding, design document
 * §26), and the Hush Charm. All are kept for good. The ids are the world track's working ids
 * (`DEFAULT_TRAVEL_ITEMS`, track T16).
 */
import { defineContent } from '../_lib';
import { ITEM_PROVENANCE, item } from './_item';

/** The Hush Charm's id: while it is active, no wild encounters start (world-regions §3.4). */
export const HUSH_CHARM_ID = 'hush-charm';

export const TRAVERSAL = defineContent('item', ITEM_PROVENANCE, [
  item('traversal', 'reed-skiff', 'Reed Skiff', 'A light paddleboard: crosses open water.', [], {
    capability: 'water',
  }),
  item(
    'traversal',
    'grapple-line',
    'Grapple Line',
    'A hooked line: climbs walls and crosses rope bridges.',
    [],
    {
      capability: 'climb',
    },
  ),
  item('traversal', 'glow-lantern', 'Glow Lantern', 'Lights dark underground passages.', [], {
    capability: 'light',
  }),
  item('traversal', 'dune-treads', 'Dune Treads', 'Wide soles: walks deep sand without slowing.', [], {
    capability: 'sand',
  }),
  item('traversal', 'tide-lung', 'Tide Lung', 'A breathing bladder: dives where the water is deep.', [], {
    capability: 'dive',
  }),
  item(
    'traversal',
    'survey-pick',
    'Survey Pick',
    'Digs at dig spots for minerals, catalysts and fossils.',
    [],
    {
      capability: 'dig',
    },
  ),
  item('traversal', 'trail-skates', 'Trail Skates', 'Moves faster over open ground.', [], {
    capability: 'skate',
  }),
  item('key', HUSH_CHARM_ID, 'Hush Charm', 'While it is switched on, wild creatures leave you alone.', [
    { kind: 'encounterRateMul', mul: 0 },
  ]),
]);
