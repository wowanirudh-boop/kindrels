/**
 * Frostcap Reach: the high, cold islands. The wind lift from Orchard Rise arrives on the south pad; the east
 * ice road runs into Lattice; a stair at the north rim leads down the Gravity Falls. A starfall zone in the
 * north-east overrides the cold weather table.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'frostcap-reach',
  regionId: 'sky-shelf',
  kind: 'route',
  name: 'Frostcap Reach',
  climate: 'cold',
  climateZones: [
    {
      rect: [34, 4, 14, 8],
      climate: 'cold',
      weather: [
        { weather: 'starfall', weight: 30 },
        { weather: 'clear', weight: 50 },
        { weather: 'snow', weight: 20 },
      ],
    },
  ],
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^nn^YYYYY^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^nnnnnn#nYYYYYnnnnnnn^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^n^nnnn#nnnn#YYiiYnnn#nnn##nn^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^nnnnnnn#nnnnnniinnnnnnnnnnnnnnnn^^^^^^^^^^',
    '^^^^^^^^^^^nnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnn^^^^^^^^^^',
    '^^^^^^^^^^nnnnnnnnn#nnnnnnnniinnnnnnnnnnnnnnnnnnn^^^^^^^',
    '^^^^^^^^nnnnnnnnnnnnnnnnn#nniinnnnnnnnnnnnnnnnnnnn^^^^^^',
    '^^^^^^nnnnnnnnnnnnnnnnn#nnnniinnnnnnnnnnnnnnnnnnnnn^^^^^',
    '^^^^n#nnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnn^^^',
    '^^^^nnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnnnnnn#nn^^^',
    '^^^^#nnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnniiiiiiiiiiiiiiii',
    '^^^nnnn#nnnnnnnnnnnn#nnnnnnniinnnnnnnnnniiiiiiiiiiiiiiii',
    '^^^n#nnnnnnnnnnnnnnnnnnnnnnniiiiiiiiiiiiiiiiiiiiiiiiiiii',
    '^^^nnnnnnnnnnnnnnnnnnnnnnnnniiiiiiiiiiiiiiiiiiiiiiiiiiii',
    '^^^nnnnnnnnnnnnnnnnnnnnnnnnniiiiiiiiiiiiiiiiiiiiiiiiiiii',
    '^^nnnnn#nnnnnnnnnnnnnnnnn#nniinnnnnnnnnniiiiiiiiiiiiiiii',
    '^^^nnnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnnnnnnnnnnn^',
    '^^^nnnn#nnnnnnnn#nnnnnnnn#nniinnnnnnnnnnnnnnnnnnnnnnn^^^',
    '^^^^nnnnnn#nnnn#nnn#nnnn#nnniinnnnnnnnnnnnnnnnnnnnnnn^^^',
    '^^^^nnnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnnnnn#nnn^^^',
    '^^^^^nnnnnnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnnnnnn#n^^^^',
    '^^^^^^nnnn#nnnnnnnn#nnnnnnnniinnnnnnnnnnnnnnnnnnnn^^^^^^',
    '^^^^^^^n#nnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnnnnnn^^^^^^',
    '^^^^^^^^^nnnnnnnnnnnnnnnnnnniinnnnnnnnnnnnnnnnnn^^^^^^^^',
    '^^^^^^^^^^nnnnnnnnnnnnnnnnYYiiYn#nnnnnn#nnnnnn^^^^^^^^^^',
    '^^^^^^^^^^^^nnnnnnnnnnnnnnYYYYYn#nnnnnnnn#n^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^n^nnnnn#nnnnYYYYYnnnnnnnnnn^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^nnnnnnnYYYYYnnn#nnnn^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^n^^YYYYY^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'lift-orchard', x: 28, y: 29, to: { areaId: 'orchard-rise', warpId: 'lift-frost' }, exit: 'up' },
    { id: 'falls-rim', x: 28, y: 3, to: { areaId: 'gravity-falls', warpId: 'falls-top' }, exit: 'down' },
  ],
  seams: [{ edge: 'right', areaId: 'lattice', offset: 0, range: [12, 18] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'stone-hauler', x: 46, y: 11, facing: 'down' },
    pickup(52, 11, 'deep-salve'),
    pickup(14, 4, 'rekindle-spark', { hidden: true }),
    { kind: 'npc', id: 'frost-hiker', x: 40, y: 16, facing: 'left' },
    { kind: 'sign', id: 'route-sign', x: 24, y: 24, text: 'Frostcap Reach.' },
    { kind: 'sign', id: 'rim-sign', x: 25, y: 6, text: 'The rim: gravity falls.' },
  ],
  habitats: [
    { habitatId: 'frost-snowfield', rect: [8, 8, 12, 8] },
    { habitatId: 'frost-snowfield', rect: [32, 18, 12, 7] },
    { habitatId: 'frost-icefield', rect: [34, 5, 12, 6] },
  ],
  spawn: { x: 28, y: 27, facing: 'up' },
});
