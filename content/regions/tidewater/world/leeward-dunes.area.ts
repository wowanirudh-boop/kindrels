/**
 * Leeward Dunes (track R1): the arid route behind the coastal ridge. Deep sand (DEEP_SAND, slow without the
 * Dune Treads from Saltreach) holds the walking habitat; a packed-sand track runs from Saltreach east and
 * north to Delta Crown. Salt pans are open ground without encounters.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'leeward-dunes',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Leeward Dunes',
  climate: 'arid',
  legend: TIDEWATER_LEGEND,
  ground: [
    '########################################bbbbbb##############',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbaaaaa#aaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#a##aaaaabbbaaaa#aaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaa#aaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbba#aa#aaaaaaaaa#',
    '##aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbaaaaaaaaaaaaaa#',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaa#',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaa#',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaa#',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaa#',
    '#a#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaa#aaa#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#',
    '#aa#aaa##aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#a#',
    '#aaa#aaaaazzzzzzzzzzzzzzzzaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#',
    '#aaaaaaaaazzzzzzzzzzzzzzzzaaaaaaaaaaaaaaaaaaaaaaaaaaaa#aaaa#',
    '#aaaaaaaaazzzzzzzzzzzzzzzzaaaaaaaaaaaaaaaaaazzzzzzzzzzaaaaa#',
    '#aaaaaaaaazzzzzzzzzzzzzzzzaaaaaaaaaaaaaaaaaazzzzzzzzzzaaaaa#',
    '#aaaaaaaaazzzzzzzzzzzzzzzzaaaaaaaaaaaaaaaaaazzzzzzzzzzaaaaa#',
    '#aaaaaaaaazzzzzzzzzzzzzzzzaaaaaaaaaaaaaaaaaazzzzzzzzzzaaaaa#',
    '#aaaaaaaaazzzzzzzzzzzzzzzzaaaa#aaaaaaaaaaaaazzzzzzzzzzaaaaa#',
    '#aaaaaaaaazzzzzzzzzzzzzzzzaaaaaaaaaaaaaaaaaazzzzzzzzzzaaaaa#',
    '#aa#aaaaaaaaaaaaaa#aaaa#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#',
    '#aaaaaaaaa#aaaaaaaaaaaaaa#aaaaaaaaaaaaaaaaaaaa#aaaaaaaaaaaa#',
    '#aaaaaaaaaaaaaaaaaa#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa#',
    '############################################################',
  ],
  seams: [
    { edge: 'left', areaId: 'saltreach', offset: 4, range: [10, 14] },
    { edge: 'up', areaId: 'delta-crown', offset: -10, range: [40, 46] },
  ],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 3, y: 9, text: 'Leeward Dunes. Soft sand slows the unshod.' },
    // Track ENTRY-tidewater: a traveller with tips.
    { kind: 'npc', id: 'dune-traveller', x: 6, y: 12, facing: 'down' },
    // TOWNLIFE-tidewater: the sea reached this far once; the silt built the land since.
    {
      kind: 'sign',
      id: 'old-marker',
      x: 45,
      y: 10,
      text: 'An old channel marker, half buried. The delta mouth was here once, before the silt built the land.',
    },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    pickup(20, 20, 'mending-salve', { qty: 2 }),
    pickup(58, 1, 'summit-orb', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'leeward-dunes', rect: [3, 2, 36, 7] },
    { habitatId: 'leeward-dunes', rect: [3, 14, 40, 14] },
    { habitatId: 'leeward-dunes', rect: [46, 14, 12, 6] },
  ],
  spawn: { x: 2, y: 11, facing: 'right' },
});
