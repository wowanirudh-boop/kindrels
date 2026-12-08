/**
 * Echo Hollows (underground, arid): the upper primordial caverns. The Survey Pick lies in the
 * lit antechamber; the galleries beyond are dark.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'cavern-hollows',
  regionId: 'first-wilds',
  kind: 'underground',
  name: 'Echo Hollows',
  climate: 'arid',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxuxxxxxxxxxxxxxxxxxx::::::::::::xxxxxxxxx',
    'xxxccccccccccxxxxxxxxxx::::::::::X:xxxxxxxxx',
    'xxxccccccccccxxxxxxxxxx:::X::::::::xxxxxxxxx',
    'xxxccccccccccdddddddddd::::::::::::xxxxxxxxx',
    'xxxccccccccccdddddddddd:::::::X::::xxxxxxxxx',
    'xxxccccccccccdddddddddd::::::::::::xxxxxxxxx',
    'xxxccccccccccxxxxxxxxxx::::::::::::xxxxxxxxx',
    'xxxccccccccccxxxxxxxxxx::::X:::::::xxxxxxxxx',
    'xxxccccccccccxxxxxxxxxx:::::::::X::xxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxx::::::::::::xxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddddddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxdddddddddd%dddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddd%ddddddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxdddddddddddddduxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddd%ddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddd%dddddd%dxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxddddddddddddddxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'fossil-stair', x: 4, y: 2, to: { areaId: 'fossil-cliffs', warpId: 'hollow-mouth' }, exit: 'down' },
    { id: 'deep-stair', x: 38, y: 23, to: { areaId: 'cavern-magma', warpId: 'upper-stair' }, exit: 'left' },
  ],
  objects: [
    { kind: 'item', id: 'pick', x: 10, y: 8, itemId: 'survey-pick' },
    {
      kind: 'sign',
      id: 'hollow-sign',
      x: 7,
      y: 9,
      text: 'Echo Hollows. Past this chamber the galleries are dark.',
    },
    { kind: 'dig', id: 'dig-1', x: 34, y: 21 },
    { kind: 'dig', id: 'dig-2', x: 27, y: 22 },
    { kind: 'dig', id: 'dig-3', x: 31, y: 24 },
    { kind: 'dig', id: 'dig-4', x: 29, y: 25 },
    { kind: 'dig', id: 'dig-5', x: 36, y: 25 },
    // NPC-REGION: new people and pickups.
    pickup(37, 26, 'deep-salve'),
  ],
  habitats: [
    { habitatId: 'hollow-echoes', rect: [23, 2, 12, 10] },
    { habitatId: 'hollow-dig', rect: [24, 20, 14, 7] },
  ],
  spawn: { x: 4, y: 3, facing: 'down' },
});
