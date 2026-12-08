/**
 * Dawnstep Plain, the second route (plains, ancient grassland): open ground with tall grass
 * and flower meadows, a pond in the north-east.
 */

import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'dawnstep-plain',
  regionId: 'first-wilds',
  kind: 'route',
  name: 'Dawnstep Plain',
  climate: 'plains',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '############################################################',
    '#,###,##,###,,,,###,,#,,#,#,##,###,####,,#,,##,,,,,,##,##,##',
    '#,,,,,,,,#,,,#,,,,,,,,,,,,#,,,,,,,,,,,,,,,,#,,,,,#,,##,,,,##',
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,##',
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '##,,,,T,,,,TTT,,,,,,,,,,,,,,fff,,,,,,,,,,,,,~~,,,,,,,,,,,,,#',
    '##,,,TTT,,,,TG,,,,,,,,,,,fffffffff,,,,,,,,~~~~~~~~~,,,,,,,,#',
    '###,,,T,,GGGGGGGGG,,,,,,fffffffff,,,,,,,,~~~~~~~~~~~,,,,,,,#',
    '#,,,,,,GGGGGGGGGGGG,,,,,,ffffffffff,,,,,,~~~~~~~~~~~,,,,,,##',
    '#,,,,,,,GGGGGGGGGGGG,,,,,,fffffff,,,,,,,,~~~~~~~~~~~,,,,,,##',
    '#,,,,,,GGGGGGGGGGGG,,,,,,,fffffff,,,,,,,,,~~~~~~~~,,,,,,,,##',
    '##,,,,,,,GGGGGGGGG,,,,,,,,,,,f,,,,,,,,,,,,,,,,,~~,,,,,,,,,##',
    '##,,,,,,,,,,GG,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,##',
    '____________________________________________________________',
    '____________________________________________________________',
    '____________________________________________________________',
    '##,,,,,,,,,,,___,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '###,,,,,G,,G,___,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '##,,,,GGGGGG,___,,,,,,,,,,,,,ff,,,,,,,,,,GGGGGGGG,,,,,,,,,,#',
    '##,,GGGGGGGGG___,,,,,,,,,,fffffff,f,,,,,GGGGGGGGGG,,,,,,,#,#',
    '##,GGGGGGGGGG___,,,,,,##,,fffffffff,,,,,GGGGGGGGGGGG,,,,,,##',
    '##,,GGGGGGGGG___,,,,,,,,,,fffffffff,,,,GGGGGGGGGGTTT,,,,,,##',
    '#,,GGGGGGGGGG___,,,,,,,,,,ffffffffff,,,,GGGGGGGGGGGG,,,,,,##',
    '#,,,,GGGGGGGG___,,,,,,,,,,fffTfff,,,,,,,,GGGGGGGGGG,,,,,,,##',
    '##,,,,GGGGGG,___,,,,,,,,,,,,,f,f,,,,,,,,,,GGGGGGG,,,,,,,,,##',
    '##,,,,,,,GG,,___,,,,,,,,,,,,,,,,,,,,,,,,,,,,,GGG,,##,,,,,,,#',
    '#,#,,,,,,,,,,___,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,###,,,,,##',
    '##,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,TTT,,,,##,,,,###',
    '##,,,,,,TTT,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,TTT,,,,,,,,,,,##',
    '##,,,,,,TTT,,,,,,,,,,,,,,,,,,,,,,#,,,,,,,,,,TTT,,,,,,,,,,,##',
    '#,,,,,,,TTT,,,,,,,,,,,,,,,,,,,,,###,,,,,,,,,,,,,,,,,,,,,,,##',
    '##,,,,,,,,#,,,,,,,,,,,,,,,,##,,,##,,,#,,,,,,#,,,,,,,,,,,#,,#',
    '#,,,,,,,##,,##,#,##,#,,,#,,#,###,####,,,#,,#,,##,,##,##,#,##',
    '############################################################',
  ],
  seams: [
    { edge: 'left', areaId: 'cinderfall-road', offset: 0, range: [15, 18] },
    { edge: 'right', areaId: 'stonecircle', offset: 0, range: [15, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'dawnstep-traveller', x: 20, y: 14, facing: 'down' },
    {
      kind: 'sign',
      id: 'steppe-sign',
      x: 5,
      y: 14,
      text: 'Dawnstep Plain. Stonecircle lies east, past the standing stones.',
    },
    // NPC-REGION: new people and pickups.
    pickup(43, 5, 'meadow-orb', { qty: 2 }),
    pickup(58, 21, 'whole-tonic', { hidden: true }),
    // Track TOWNLIFE-first-wilds: the route event.
    { kind: 'npc', id: 'dawnstep-runaway', x: 38, y: 12, facing: 'left' },
  ],
  habitats: [
    { habitatId: 'dawnstep-longgrass', rect: [3, 19, 10, 9] },
    { habitatId: 'dawnstep-meadow', rect: [26, 20, 10, 7] },
    { habitatId: 'dawnstep-longgrass', rect: [39, 20, 13, 8] },
    { habitatId: 'dawnstep-longgrass', rect: [7, 6, 13, 7] },
    { habitatId: 'dawnstep-meadow', rect: [24, 5, 11, 7] },
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});
