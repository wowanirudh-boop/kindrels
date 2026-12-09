/**
 * Frostline Pass (track R7): the northern mountains, reached by the cliff above Depot Row. Snow drifts hold the walking habitat, the frozen tarn the cold water habitat; a bunker hatch at the north-east corner drops underground.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'frostline-pass',
  regionId: 'iron-capital',
  kind: 'route',
  name: 'Frostline Pass',
  climate: 'cold',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    '############################################',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn########nn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn########nn#',
    '#nnnnnnnnnnnnnnnnnnn######nnnnnnn########nn#',
    '#nnnnnnnnnnnnnnnnnnn######nnnnnnn########nn#',
    '#nnssssssssssssssnnn######nnnnnnn###u####nn#',
    '#nnssssssssssssssnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssn####nnnnnnnnnnnnnnnnnnnnn#',
    '#nnssssssssssssssn####nnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnn####nnssssssssssssssnnnnn#',
    '#nnnnnnnnnnnnnnnnn####nnssssssssssssssnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnssssssssssssssnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnssssssssssssssnnnnn#',
    '#nnnnnnnnn###nnnnnnnnnnnssssssssssssssnnnnn#',
    '#nnnnnnnnn###nnnnnnnnnnnssssssssssssssnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnssssssssssss###nnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnssssssssssss###nnnn#',
    '#nnnssssssssssssssssnnnnnnnnnnnnnnnn###nnnn#',
    '#nnnssssssssssssssssnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnwwwwwwwwwwnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnwwwwwwwwwwnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnwwwwwwwwwwnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnwwwwwwwwwwnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnwwwwwwwwwwnnnnnnn#',
    '#nnnssssssssssssssssnnnnnnwwwwwwwwwwnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnn####nnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnn####nnnnnnnnnnnnnnnnnnnnnnnnn#',
    '#nnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnn#',
    '####################nnnnn###################',
  ],
  warps: [
    {
      id: 'bunker-hatch',
      x: 36,
      y: 6,
      exit: 'down',
      to: { areaId: 'bunker-complex', warpId: 'hatch-stair' },
    },
  ],
  seams: [{ edge: 'down', areaId: 'depot-row', offset: 0, range: [20, 25] }],
  objects: [
    // TOWNLIFE: a conscript who walked away from the depots, behind the rocks.
    { kind: 'npc', id: 'frost-deserter', x: 39, y: 23, facing: 'left' },
    // NPC-REGION: living NPCs and pickups.
    pickup(1, 38, 'deep-salve'),
    pickup(42, 1, 'whole-tonic', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 21, y: 38, text: 'Frostline Pass.' },
    { kind: 'item', id: 'spark-pickup', x: 38, y: 11, itemId: 'rekindle-spark' },
    { kind: 'npc', id: 'frost-hiker', x: 24, y: 36, facing: 'up' },
  ],
  habitats: [
    { habitatId: 'frostline-drift', rect: [3, 6, 14, 10] },
    { habitatId: 'frostline-drift', rect: [24, 16, 14, 8] },
    { habitatId: 'frostline-drift', rect: [4, 24, 16, 10] },
    { habitatId: 'frostline-tarn', rect: [26, 28, 10, 6] },
  ],
  spawn: { x: 22, y: 37, facing: 'up' },
});
