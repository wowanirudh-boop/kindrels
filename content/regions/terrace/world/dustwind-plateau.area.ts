/**
 * Dustwind Plateau (track R2): the rain-shadow plateau (relLevel [400, 480]). Scrub beds, a
 * deep-sand field and mesas. The Dune Treads are on a trader's counter in the south-east.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'dustwind-plateau',
  regionId: 'terrace',
  kind: 'route',
  name: 'Dustwind Plateau',
  climate: 'arid',
  legend: TERRACE_LEGEND,
  ground: [
    '##########____##########################################',
    '#sssssssss____sssssssssssssssssssssssssssssssssssssssss#',
    '#ssssssssss__s#ssssssssssssssssssssssssssssssssssssssss#',
    '#ssssssssss__ssssssssssssssssssssssssssssssssssssssssss#',
    '#ssssssssss__sssssssssssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#ssssssssss__sssssssssssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#ssssssssss__sssssssssssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#ssssssssss__sssssssssssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#sssaaaaaaa__aaaaaaassssssssssSSSSSSSSSSSSSSSSSSSSSSsss#',
    '#ssssssssss__ssssssssssssssssss#sssssssssssssssssssssss#',
    '#ssssssssss__ssssssssssssssssssssssssssssssssssssssssss#',
    '#ssssssssss__sssssssssssssssssssssssssssssssssssssss#ss#',
    '#ssssssssss__sssssssssssss#ssssssssssss#sssssssssssssss#',
    '#ssssssssss____________________________________ssssssss#',
    '#ssssssssss____________________________________ssssssss#',
    '#ssssssssssssssssssssssssssssssssssssssssssss__ssssssss#',
    '#sssssssssssssssssssssssssssssssss##sssssssss__s#ssssss#',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaassssaaaaaaaaaasss__ssssssss#',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaassssaaaaaaaaaasss__sssss#ss#',
    '#ss#aaaaaaaaaaaaaaaaaaaaaaaassssaaaaaaaaaasss__ssssssss#',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaassssaaaaaaaaaassskkkkkssss##',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaa#sssaaaaaaaaaasssssssssssss#',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaassssaaaaaaaaaasssssssssssss#',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaassssaaaaaaaaaasssssssssssss#',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaassssaaaaaaaaaasssssssssssss#',
    '#sssaaaaaaaaaaaaaaaaaaaaaaaasssssssssssssssssssssssssss#',
    '#sssssssssssssssssssssssssssssssssss#ssssssssssssssssss#',
    '#s#ssssssssssssssssssssssssssssssssssssssssssssssssssss#',
    '########################################################',
  ],
  seams: [
    {
      edge: 'up',
      areaId: 'cinder-gorge',
      offset: 10,
      range: [10, 14],
    },
  ],
  objects: [
    // Track NPC-REGION: pickups.
    pickup(54, 1, 'mending-salve', { qty: 2 }),
    pickup(1, 33, 'dune-orb', { hidden: true }),
    // Services, townsfolk and travellers (track ENTRY-terrace).
    { kind: 'npc', id: 'caravan-scout', x: 20, y: 17, facing: 'down' },
    // Track TOWNLIFE-terrace: the Continuum's supply carter, hauling crates to the ice caves.
    { kind: 'npc', id: 'crate-carter', x: 44, y: 20, facing: 'down' },
    // Roadside healer (owner decision v0.73): the herders' camp at the plateau's middle.
    { kind: 'npc', id: 'camp-healer', x: 22, y: 18, facing: 'down' },
    {
      kind: 'npc',
      id: 'dune-trader',
      x: 44,
      y: 27,
      facing: 'up',
    },
    {
      kind: 'item',
      id: 'treads-bundle',
      x: 46,
      y: 27,
      itemId: 'dune-treads',
      via: 'npc',
    },
    {
      kind: 'sign',
      id: 'route-sign',
      x: 13,
      y: 3,
      text: 'Dustwind Plateau. Deep sand slows the walk.',
    },
  ],
  habitats: [
    {
      habitatId: 'dustwind-scrub',
      rect: [4, 8, 16, 8],
    },
    {
      habitatId: 'dustwind-scrub',
      rect: [4, 24, 24, 9],
    },
    {
      habitatId: 'dustwind-scrub',
      rect: [32, 24, 10, 8],
    },
    {
      habitatId: 'dustwind-dunes',
      rect: [30, 4, 22, 12],
    },
  ],
  spawn: {
    x: 11,
    y: 2,
    facing: 'down',
  },
});
