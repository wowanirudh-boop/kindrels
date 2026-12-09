/**
 * Lee Scrub: the island in the shelf's rain shadow, scrub and dunes. The gondola from Orchard Rise lands on
 * the west platform; a sand-walker hands over the Dune Treads (deep sand slows without them, nothing is closed
 * by them). Scrub and dune patches hold the arid habitats.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'lee-scrub',
  regionId: 'sky-shelf',
  kind: 'route',
  name: 'Lee Scrub',
  climate: 'arid',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^aa^a^^a^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^aa^aaasaaaaaaaaaaaaaa^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^aaaaaaaaaaaaaaa#aaa#aaaassa^^^^^^^^^^^^^^',
    '^^^^^^^^^^aaaaaaaaaaaassaaaaaassssssssssssssa^^^^^^^^^^^',
    '^^^^^^^^^^aaaaaaaaaaaaaaaaaasassssssssssssssaaaaa^^^^^^^',
    '^^^^^^^^aaaaaaaaaaaaaaaaaaaa#assssssssssssssaa##a^^^^^^^',
    '^^^^^^aaaaaaaaaaaaaaaaaaaaaaa#ssssssssssssssaaaaaaa^^^^^',
    '^^^^aaasaaaaaaaaaaaaaaaaaaaaaassssssssssssssaaaaaaaaa^^^',
    '^^^^aas#aaaaaaaaaaaaaaasaaaaaassssssssssssssaaaaaaaaa^^^',
    '^^^^aaaaaaaaaaaaaaaaaaaaasaaaassssssssssssssaa#aaaaaaa^^',
    '^GGGGGGaaaaaaaaaaaaaaaaaaaaaaassssssssssssssaaaaaaaaaa^^',
    '^GGGGGGaaaaaaaaaaaaaaaaaaa#aaaaaaa#aaaaaa#aaaaaaaaaaaa^^',
    '^GGGGG...............aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa^^',
    '^GGGGG...............aaaaaa#aaaaaasaaaaaaaaaaa#as#saaaa^',
    '^^aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaasaaaaasaaasaaaaaaaa^',
    '^^^^aa#aaaaaaaaaaaa#aaaaaa#a#aaaaaaaaaaaaaaaaaaaa#aaa^^^',
    '^^^#^aaaaaaaaaaaaaaaaaa#aaaaaaaaaaaaaaaaaaaaaaaasasaa^^^',
    '^^^^aaaaaaaaaaa#aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa^^^^',
    '^^^^^^^a#aaaaaaaasasaaaaaaaasaaaaaaaaaaaaaaaaaaaaa^s^^^^',
    '^^^^^^^a#aa#aaaaaaaaa#aaaaaaaaaaasaaaaaaaaaaaaaaaa^^^^^^',
    '^^^^^^^^^aaaaaa#aaaasasa#asaasaaaaaaaaaaaaaaaaaa^^^^^^^^',
    '^^^^^^^^^^^aaaaaaa#aaaaaaassaaasa#aaaaaaaaaaa#^^^^^^^^^^',
    '^^^^^^^^^^^^^^aaaaaaassasaaaaaaaaaaaaaaaaaaa^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^aaaaa#aaaaaaaaaaaaa^aa^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^a#^^a^aa^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    {
      id: 'gondola-orchard',
      x: 3,
      y: 15,
      to: { areaId: 'orchard-rise', warpId: 'gondola-lee' },
      exit: 'right',
    },
  ],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    // Roadside healer (owner decision v0.73): heals, never a wake-up point.
    { kind: 'npc', id: 'gondola-nurse', x: 2, y: 13, facing: 'down' },
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'scrub-hermit', x: 47, y: 9, facing: 'left' },
    pickup(17, 4, 'deep-salve'),
    pickup(30, 3, 'keen-orb', { qty: 2, hidden: true }),
    { kind: 'npc', id: 'scrub-traveller', x: 10, y: 16, facing: 'up' },
    { kind: 'npc', id: 'sand-walker', x: 12, y: 18, facing: 'right' },
    { kind: 'item', id: 'treads-bundle', x: 14, y: 18, itemId: 'dune-treads', via: 'npc' },
    { kind: 'sign', id: 'route-sign', x: 8, y: 12, text: 'Lee Scrub.' },
  ],
  habitats: [
    { habitatId: 'lee-scrub', rect: [10, 6, 12, 7] },
    { habitatId: 'lee-scrub', rect: [34, 20, 10, 6] },
    { habitatId: 'lee-dunes', rect: [30, 6, 14, 8] },
  ],
  spawn: { x: 5, y: 15, facing: 'right' },
});
