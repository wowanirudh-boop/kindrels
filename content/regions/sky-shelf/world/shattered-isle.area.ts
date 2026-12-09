/**
 * Shattered Isle: the shattered island, broken into fragments joined by narrow ice roads. The wind lift from
 * Undershore arrives on the south-west pad. Wyrmrest Hall (dragon) stands on the northern fragment; the lift
 * to Halo Spire stands on the north-east fragment. Two shard fields hold the habitat.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'shattered-isle',
  regionId: 'sky-shelf',
  kind: 'route',
  name: 'Shattered Isle',
  climate: 'cold',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^n^^^^^^^^^^^^^^YYYYY^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^nnnnnnn#nnn^^^^^^^^^nYYYYYn#^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^nnLLLLLLLLLL#nn^^^^^n#nYYYYYnnn^^^',
    '^^^^^^^^^^^^^^^^^^^^^n#nLLLLLLLLLLnnn^^^^^#nnYYYYYnnnn^^',
    '^^^^^^^^^^^^^^^^^^^^^nnnLLLLLLLLLLnnnn^^^nnnnnnn#n#nnn^^',
    '^^^^^^^^^^^^^^^^^^^^nnnnLLLLLDLLLLiiiiiiiiiiiin#nnnnnn^^',
    '^^^^^^^^^^^^^^^^^^^^^n#nnnnnniiiiiiiiiiiiiiiii#nn#nnnnn^',
    '^^^^^^^^^^^^^^^^^^^^^#nnnnnnnnnnnnnn#n^^^nn#nnnnnnnnnnn^',
    '^^^^^^^^^^^^^^^^^^^^^^nnnnniinnnnnnnn^^^^nnnnnnnn#nnn#^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^nnniinnnnnn^^^^^^^nnnn#nnnnn#n^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^ii^^^^^^^^^^^^^nnnnnnn#n#n^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^ii^^^^^^^^^^^^^^^nn#nnnn#^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^nnn#niinnn^^^^^^^^^^^^^^^n^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^nnnnnnnnnnnn#^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^nnnnnnnnnnnnnnn#^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^nnnnnnnnnnnnnnnnn^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^#nnnnnnnnnnnnnnnnn#^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^n#nnnnnnnnnnnnnnnnn#^^^^^^^n^^^^^^^^^^^',
    '^^^^^^^^n^^^^^^^nnnnnnnnnnnnnnnnn#nnn^^^^nn#nnnnnn^^^^^^',
    '^^^^nnnnnnn^^^^^nn#nnnnnnnnnnnnniiiiiiiinnnnnnnnnnnn^^^^',
    '^^^nnnnnnnnn^^^^^nnnnnnnnnnnnnnniiiiiiiinnnnnnnnnnnnn^^^',
    '^^#nnnnnnnnnn^^^^nnnnniin#nnnnn#nnnn^^nnnnnnnnnnnnnnnn^^',
    '^^nYYYYnn#nnn^^^^^nnn#iinnnnnnnnnnn^^^nnnnnnnnnnnnnnn^^^',
    '^^nYYYYniiiiiiiiiiiiiiiinn#nnnnnnn^^^^n#nnnnnnnnnnnnn^^^',
    '^^nYYYYniiiiiiiiiiiiiiinnnnnnnnn^^^^^^#nnnnnnnnnnnnnn^^^',
    '^^nnn#nnnnn#n^^^^^^^^^^^^^nn^^^^^^^^^^^nnnnnnnnnnnnn^^^^',
    '^^^nnnnnnnnn^^^^^^^^^^^^^^^^^^^^^^^^^^^^^nnn#nnnnn^^^^^^',
    '^^^^nnnn#nn^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^n^^^^^^^^^^^',
    '^^^^^^nn^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    {
      id: 'lift-undershore',
      x: 4,
      y: 26,
      to: { areaId: 'undershore', warpId: 'lift-shatter' },
      exit: 'right',
    },
    { id: 'wyrm-door', x: 29, y: 8, to: { areaId: 'wyrmrest-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'lift-halo', x: 47, y: 4, to: { areaId: 'halo-spire', warpId: 'lift-shatter' }, exit: 'down' },
  ],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'shard-keeper', x: 24, y: 18, facing: 'up' },
    pickup(20, 16, 'deep-salve'),
    pickup(6, 31, 'bright-rekindle', { hidden: true }),
    { kind: 'npc', id: 'isle-traveller', x: 40, y: 8, facing: 'down' },
    { kind: 'sign', id: 'route-sign', x: 9, y: 24, text: 'Shattered Isle.' },
    { kind: 'sign', id: 'hall-sign', x: 27, y: 9, text: 'Wyrmrest Hall: dragon.' },
    { kind: 'sign', id: 'lift-sign', x: 44, y: 7, text: 'Wind lift: Halo Spire.' },
  ],
  habitats: [
    { habitatId: 'shard-fields', rect: [20, 16, 12, 8] },
    { habitatId: 'shard-fields', rect: [40, 22, 12, 7] },
  ],
  spawn: { x: 5, y: 26, facing: 'right' },
});
