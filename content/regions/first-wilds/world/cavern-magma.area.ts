/**
 * Magma Gallery (underground, hot): the middle caverns, warm and lit by lava seams.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'cavern-magma',
  regionId: 'first-wilds',
  kind: 'underground',
  name: 'Magma Gallery',
  climate: 'hot',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxx::::::::::::::xxxxxxx',
    'xxxccccccccxxxxxxxxxxxx::::::::::MM::xxxxxxx',
    'xxxccccccccxxxxxxxxxxxx::::::::::MMM:xxxxxxx',
    'xxxccccccccdddddddddddd:::::::M:::MM:xxxxxxx',
    'xxuccccccccdddddddddddd:::::MMMMM::::xxxxxxx',
    'xxxccccccccdddddddddddd::::MMMMMM::::xxxxxxx',
    'xxxccccccccxxxxxxxxxxxx:::::MMMMM::::xxxxxxx',
    'xxxccccccccxxxxxxxxxxxx::::::::::::::xxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxx::MMM:::::::::xxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxx:MMMMM::::::::xxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxx::MMM:::::::::xxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxx::::::::::::::xxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddd%ddddddd%ddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxdddddddddddddddduxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddd%dddddd%dxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxddddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'upper-stair', x: 2, y: 7, to: { areaId: 'cavern-hollows', warpId: 'deep-stair' }, exit: 'right' },
    {
      id: 'root-stair',
      x: 36,
      y: 24,
      to: { areaId: 'cavern-glowroot', warpId: 'magma-stair' },
      exit: 'left',
    },
  ],
  objects: [
    { kind: 'sign', id: 'magma-sign', x: 6, y: 9, text: 'Magma Gallery. The rock is warm, and it hums.' },
    { kind: 'dig', id: 'dig-1', x: 23, y: 23 },
    { kind: 'dig', id: 'dig-2', x: 31, y: 23 },
    { kind: 'dig', id: 'dig-3', x: 27, y: 25 },
    { kind: 'dig', id: 'dig-4', x: 34, y: 25 },
    // NPC-REGION: new people and pickups.
    pickup(35, 21, 'clearwater-drops', { qty: 2 }),
  ],
  habitats: [
    { habitatId: 'magma-gallery', rect: [23, 3, 14, 12] },
    { habitatId: 'magma-dig', rect: [20, 21, 16, 6] },
  ],
  spawn: { x: 3, y: 7, facing: 'right' },
});
