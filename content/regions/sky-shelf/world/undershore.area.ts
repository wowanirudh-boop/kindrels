/**
 * Undershore: the harbour under the island's lip (redrawn by track TOWNLIFE-sky-shelf). A long
 * waterfront in three bands: the paved ledge where the path from the falls comes down (Twinstep
 * Hall west, the mending house, the Wardens' old engine house over the root door east, its two
 * smokestacks), a sea wall with three stairs, and the boardwalk with stilt houses on the shingle
 * and the store on stilts. Three piers run into the sea; the lighthouse stands at the end of the
 * west one. The wind lift to the Shattered Isle stands on an islet across the water. The net
 * loft (west) can be entered.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor } from './interiors';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'undershore',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Undershore',
  climate: 'coast',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^.....................^^^^^^^^^^^^^',
    '^^^^^^^^^^.....................^^^^^^^^^^^^^',
    '^^^^^^^^^^.....................^^^^^^^^^^^^^',
    '^^^^^^^^^........................X^^^X.^^^^^',
    '^^^^LLLLLLLLL...................NNNNNNN^^^^^',
    '^^^^LLLLLLLLL...................NNNNNNN^^^^^',
    '^^^.LLLLLLLLL...................NNNNNNN.^^^^',
    '^^^.LLLLDLLLL...................NNNNNNN.^^^^',
    '^^..............................NNNDNNN..^^^',
    '^^^......................................^^^',
    '^^^......................................^^^',
    '^^^......................................^^^',
    '^^^......................................^^^',
    '^^^CCCjjCCCCCCCCCCCCCjjCCCCCCCCCCCCCCjjCC^^^',
    '^^bZZZppbZZZZbbbbbbbbppbbZZZZbZZZZZbbppbbb^^',
    '^^bZZZppbZZZZbbbbbbbbppbbZZZZbZZZZZbbppbbb^^',
    '^^bZDZppbZDZZbbbbbbbbppbbZZDZbZZDZZbbppbbb^^',
    '^^pppppppppppppppppppppppppppppppppppppppp^^',
    '^^pppppppppppppppppppppppppppppppppppppppp^^',
    '~~~~bbbbbpbbbbbbbbbpbbbbbbbpbbbbbbbbbbbb~~~~',
    '~~~~bbbbbpbbbbbbbbbpbbbbbbbpbbbbbbbbbbbb~~~~',
    '~~~~bbbbbpbbbbbbbbbpbbbbbbbpbbbbbbbbbbbb~~~~',
    '~~~~bbbbbpbbbbbbbbbpbbbbbbbpbbbbbbbbbbbb~~~~',
    '~~~~bbbbbpbbbbbbbbbpbbbbbbbpbbbbbbbbbbbb~~~~',
    '~~~~bbbbbpbbbbbbbbbpbbbbbbbpbbbbbbbbbbbb~~~~',
    '~~~~~~~~~p~~~~~~~~~p~~~~~~~p~~~~~~~~~~~~~~~~',
    '~~~~~~~~~p~~~~~~~~~p~~~~~~~p~~~~~~YYYYY~~~~~',
    '~~~~~~~~~p~~~~~~~~~~~~~~~~~~~~~~~~YYYYY~~~~~',
    '~~~~~~~~~l~~~~~~~~~~~~~~~~~~~~~~~~YYYYY~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  warps: [
    { id: 'hall-door', x: 8, y: 7, to: { areaId: 'twinstep-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'underside-door',
      x: 35,
      y: 8,
      to: { areaId: 'hollow-core-root', warpId: 'underside' },
      exit: 'down',
    },
    {
      id: 'lift-shatter',
      x: 36,
      y: 27,
      to: { areaId: 'shattered-isle', warpId: 'lift-undershore' },
      exit: 'up',
    },
    homeDoor('undershore', 10, 16),
  ],
  seams: [{ edge: 'up', areaId: 'gravity-falls', offset: 0, range: [10, 31] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'net-seller', x: 28, y: 10, facing: 'down' },
    pickup(4, 12, 'keen-orb', { qty: 2, hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 12, y: 3, text: 'Undershore. Mind the steps.' },
    { kind: 'sign', id: 'hall-sign', x: 10, y: 8, text: 'Twinstep Hall: combo.' },
    {
      kind: 'sign',
      id: 'engine-sign',
      x: 33,
      y: 9,
      text: 'Lift engine house. Root door below. Ministry of Supply: keep out.',
    },
    { kind: 'npc', id: 'dockmaster', x: 24, y: 18, facing: 'down' },
    { kind: 'item', id: 'skiff-rack', x: 26, y: 18, itemId: 'reed-skiff', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 14, y: 2, facing: 'down' },
    { kind: 'npc', id: 'beachcomber', x: 12, y: 21, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'net-mender', x: 33, y: 18, facing: 'down' },
    // TOWNLIFE: the diver gives the town's quest from the end of the middle pier.
    { kind: 'npc', id: 'diver', x: 19, y: 26, facing: 'down' },
    { kind: 'npc', id: 'harbour-kid', x: 26, y: 11, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'engine-stoker', x: 39, y: 9, facing: 'left' },
    { kind: 'sign', id: 'lift-sign', x: 31, y: 17, text: 'Wind lift: across the water.' },
  ],
  habitats: [
    { habitatId: 'undershore-shingle', rect: [4, 19, 36, 6] },
    { habitatId: 'undershore-sea', rect: [0, 25, 44, 5] },
  ],
  spawn: { x: 20, y: 9, facing: 'down' },
});

/** The mending house on the ledge and the store on stilts (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 16, y: 4 }, store: { x: 14, y: 14 } });
