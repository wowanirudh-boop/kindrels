/**
 * Glowroot Caverns (underground, forest): the lower caverns, with glowing roots, a pool, and
 * the stair up to Heartwood.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'cavern-glowroot',
  regionId: 'first-wilds',
  kind: 'underground',
  name: 'Glowroot Caverns',
  climate: 'forest',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxmmmmmmmmmxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxmmmmmmmmmxxxxxxxxxxdddddddWddddddxxxxxxxx',
    'xxummmmmmmmmdddddddddddddddWWWWWWWddxxxxxxxx',
    'xxxmmmmmmmmmddddddddddddddWWWWWWWWWdxxxxxxxx',
    'xxxmmmmmmmmmdddddddddddddddWWWWWWWWdxxxxxxxx',
    'xxxmmmmmmmmmxxxxxxxxxxdddddddWWdddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxddddddddddddddxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxdddxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::ddd:::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxx::::::::::::::::::xxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxuxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
    'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx',
  ],
  warps: [
    { id: 'magma-stair', x: 2, y: 4, to: { areaId: 'cavern-magma', warpId: 'root-stair' }, exit: 'right' },
    {
      id: 'heartwood-stair',
      x: 27,
      y: 21,
      to: { areaId: 'heartwood', warpId: 'glowroot-mouth' },
      exit: 'up',
    },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'glow-sign',
      x: 7,
      y: 6,
      text: 'Glowroot Caverns. The light here is the roots’ own.',
    },
    // NPC-REGION: new people and pickups.
    pickup(30, 3, 'rekindle-spark', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'glowroot-hollow', rect: [18, 10, 18, 11] },
    { habitatId: 'glowroot-pools', rect: [26, 3, 9, 5] },
  ],
  spawn: { x: 3, y: 4, facing: 'right' },
});
