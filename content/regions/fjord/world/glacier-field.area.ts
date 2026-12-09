/**
 * Glacier Field (track R4): the ice field above Pinecrest. A cliff wall at the south end
 * needs the Grapple Line. Snow patches hold the walking habitat; the meltwater lake holds the
 * water habitat. The way east runs down to the vent fields.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'glacier-field',
  regionId: 'fjord',
  kind: 'route',
  name: 'Glacier Field',
  climate: 'cold',
  legend: FJORD_LEGEND,
  ground: [
    'JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ',
    'JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ',
    'JJiiJiiiJiiiiiiiiiiiiJiiiiiiiiJiiiiiiiiiiiJJiiJiiiiiJiJJ',
    'JJiiiiiiiiiiiiiiiiiJiiiiiiiiiJJiiiiiiiiiiiiiiiiiiiiiiiJJ',
    'JJiiiiiiiJiJiiiiJiiJiiiiiiiiiiiiiiiiJIIIIIIIIiiiiiJiJiJJ',
    'JJiiJiiiiIIIIIIIiiiiiiiiiiiiiiJiJiiIIIIIIIIIIIIiiiiiJiJJ',
    'JJiiiiiIIIIIIIIIIIiiiiiiiJiJiJiiiiIIIIIIIIIIIIIIiiiiiiJJ',
    'JJiiJiIIIIIIIIIIIIIIiiiiiiiiJiiiiiIIIIIIIIIIIIIIiiiiiiJJ',
    'JJiiiiIIIIIIIIIIIIIIiiiiiiiiiiiiiiiIIIIIIIIIIIIIiJiiJiJJ',
    'JJiiiiIIIIIIIIIIIIIIJJiiJiiiiiiJiiiIIIIIIIIIIIIiiiiiiiJJ',
    'JJiiiiIIIIIIIIIIIIIiiiJiiJJiiiiiiiiJJiIIIIIIIiiiJiiiiiJJ',
    'JJiiiiJIIIIIIIIIIIIiiiiiiiiJiiiJJiiiiiiiiJiiiiiiJiJiiiJJ',
    'JJiiiiiiiIIIIIIIIiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii',
    'JJiiiJiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii',
    'JJiiiiiiiJiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii',
    'JJiiiiiiiJiiJiJiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiii',
    'JJJiiiiJiiiiiJiiiiiiiiiiiiiiiiiiJiiiiiiiiiJiJiiiiiiiiiJJ',
    'JJiJiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiJiiiiiiiJJ',
    'JJJiiiijjjjjjjiiiJiiiiiiiiiiiiiiiiiIIIIIIIIiiiiJiiiiiiJJ',
    'JJiiiijjjjjjjjjjjiiiiiiiiiiiJiJIIIIIIIIIIIIIiiJiiiiiiiJJ',
    'JJiijjjjjjjjjjjjjiiiiiiJiJiiiiIIIIIIIIIIIIIIIIiiiiiiiiJJ',
    'JJiijjjjjjjjjjjjjjiiiiiiiiiiiiIIIIIIIIIIIIIIIIiiiiiiiiJJ',
    'JJiJjjjjjjjjjjjjjjiiiiiiiiiiiiIIIIIIIIIIIIIIIIiiJiJiiiJJ',
    'JJiijjjjjjjjjjjjjjiiiiiiiiiiiiiIIIIIIIIIIIIIIiiiiiiJiiJJ',
    'JJiiijjjjjjjjjjjjiiiiiiJJiJiJiiIIIIIIIIIIIIIiiiiiiiiiiJJ',
    'JJiiiiijjjjjjjiiiiiiiiiJiiiiiiiiiiIIIIIIIIIiiiiiiiiiiiJJ',
    'JJiiiiiiiiiiiiiiiiiiiiiiJiJiiiiJiiJiiiiiiiiiiiiiiiiiJJJJ',
    'JJiiiiiiiiiiiiiiiJ^^^^^JJiiiJiiiiiiiiJJiiiiiiiiiJiiiJiJJ',
    'JJJJJJJJJJJJJJJJJJ^^^^^JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ',
    'JJJJJJJJJJJJJJJJJJ^^^^^JJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJ',
  ],
  seams: [
    { edge: 'down', areaId: 'pinecrest', offset: 0, range: [18, 23] },
    { edge: 'right', areaId: 'vent-fields', offset: 0, range: [12, 16] },
  ],
  objects: [
    { kind: 'sign', id: 'route-sign', x: 24, y: 24, text: 'Glacier Field. Ice does not forgive.' },
    // NPC-REGION: living NPCs and pickups.
    // TOWNLIFE: a Ministry of Supply surveyor measuring the ice for a copper road.
    { kind: 'npc', id: 'surveyor-klara', x: 28, y: 11, facing: 'down' },
    pickup(53, 2, 'deep-salve'),
    pickup(13, 15, 'stamina-draught', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'glacier-snow', rect: [6, 5, 14, 8] },
    { habitatId: 'glacier-snow', rect: [30, 18, 16, 8] },
    { habitatId: 'glacier-snow', rect: [34, 4, 14, 7] },
    { habitatId: 'glacier-melt', rect: [4, 18, 14, 8] },
  ],
  spawn: { x: 20, y: 21, facing: 'up' },
});
