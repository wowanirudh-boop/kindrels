/**
 * Tideway Cut (track R7): the open water between the Canal Ward and the port. Everything here needs the Reed Skiff; the sandbars hold the walking habitat and the channel the water habitat. The east end runs into Portwatch.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'tideway-cut',
  regionId: 'iron-capital',
  kind: 'route',
  name: 'Tideway Cut',
  climate: 'coast',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    '##############wwwwwwwwwwwwwwwww#########################',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwwwwwwqqqwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwwwwwwqqqwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwzzzzzzzzzzwwwwwwwwwwww####wwwwwwwwzzzzzzzzzzwwwww#',
    '#wwwwwzzzzzzzzzzwwwwwwwwwwww####wwwwwwwwzzzzzzzzzzwwwww#',
    '#wwwwwzzzzzzzzzzwwwwwwwwwwww####wwwwwwwwzzzzzzzzzzwwwww#',
    '#wwwwwzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzwwwww#',
    '#wwwwwzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzwwwww#',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzwwwww#',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzwwwwww',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzwwwwww',
    '#wwqqqwwwwwwwwwwwwwwwwzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwww',
    '#wwqqqwwwwwwwwwwwwwwwwzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwww',
    '#wwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwww',
    '#wwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwww',
    '#wwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwww',
    '#wwwwwwwwwwwwwwwwwwwwwzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwwwwwzzzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwww######wwwww#',
    '#wwwwwwwwwzzzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwww######wwwww#',
    '#w#####wwwzzzzzzzzzzzzzzwwwwwwwwwwwwqqqqwwww######wwwww#',
    '#w#####wwwzzzzzzzzzzzzzzwwwwwwwwwwwwqqqqwwww######wwwww#',
    '#w#####wwwzzzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwww######wwwww#',
    '#w#####wwwzzzzzzzzzzzzzzwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '#wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww#',
    '########################################################',
  ],
  seams: [
    { edge: 'up', areaId: 'canal-ward', offset: 0, range: [14, 31] },
    { edge: 'right', areaId: 'portwatch', offset: 0, range: [12, 19] },
  ],
  objects: [
    // TOWNLIFE: Piet on the sandbar, watching the Iron Fleet load.
    { kind: 'npc', id: 'tideway-watcher', x: 36, y: 23, facing: 'right' },
    // NPC-REGION: living NPCs and pickups.
    pickup(19, 3, 'shore-orb', { qty: 2 }),
    pickup(38, 23, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 3, y: 13, text: 'Tideway Cut. Mind the barges.' },
  ],
  habitats: [
    { habitatId: 'tideway-flats', rect: [6, 5, 10, 6] },
    { habitatId: 'tideway-flats', rect: [22, 14, 12, 6] },
    { habitatId: 'tideway-flats', rect: [40, 6, 10, 8] },
    { habitatId: 'tideway-flats', rect: [10, 20, 14, 6] },
    { habitatId: 'tideway-channel', rect: [1, 1, 54, 28] },
  ],
  spawn: { x: 20, y: 2, facing: 'down' },
});
