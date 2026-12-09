/**
 * Harvest Lane (track R7): the farm road between the Old Quarter and Grainhold. Meadow patches hold the walking habitat. A branch road leads south to the forest cliff.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'harvest-lane',
  regionId: 'iron-capital',
  kind: 'route',
  name: 'Harvest Lane',
  climate: 'plains',
  legend: IRON_CAPITAL_LEGEND,
  ground: [
    '########################################################',
    '#......................................................#',
    '#...................####...............................#',
    '#...................####...............................#',
    '#...gggggggggggggg....................gggggggggggggg...#',
    '#...gggggggggggggg....................gggggggggggggg...#',
    '#...gggggggggggggg............wwww....gggggggggggggg...#',
    '#...gggggggggggggg............wwww....gggggggggggggg...#',
    '#...gggggggggggggg............wwww....gggggggggggggg...#',
    '#...gggggggggggggg............wwww....gggggggggggggg...#',
    '#......................................................#',
    '#......................................................#',
    '#...........................................##.........#',
    '________________________________________________________',
    '________________________________________________________',
    '________________________________________________________',
    '________________________________________________________',
    '________________________________________________________',
    '#....................._______..........................#',
    '#....................._______..........................#',
    '#.jjjjjjjjjjjj........_______....gggggggggggggggg......#',
    '#.jjjjjjjjjjjj........_______....gggggggggggggggg......#',
    '#.jjjjjjjjjjjj........_______....gggggggggggggggg......#',
    '#.jjjjjjjjjjjj........_______....gggggggggggggggg......#',
    '#.jjjjjjjjjjjj..###..._______....gggggggggggggggg......#',
    '#.jjjjjjjjjjjj..###..._______....gggggggggggggggg......#',
    '#.jjjjjjjjjjjj..###..._______..........................#',
    '#.jjjjjjjjjjjj........_______..........................#',
    '#....................._______..........................#',
    '######################_______###########################',
  ],
  seams: [
    { edge: 'left', areaId: 'old-quarter', offset: 0, range: [13, 18] },
    { edge: 'right', areaId: 'grainhold', offset: 0, range: [13, 18] },
    { edge: 'down', areaId: 'sawmill-trail', offset: 0, range: [22, 29] },
  ],
  objects: [
    // TOWNLIFE: Farmhand Vit, out after Grainhold's runaway Fieldbore.
    { kind: 'npc', id: 'harvest-farmhand', x: 14, y: 22, facing: 'left' },
    // NPC-REGION: living NPCs and pickups.
    pickup(54, 1, 'meadow-orb', { qty: 2 }),
    pickup(54, 28, 'remedy-tonic', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 3, y: 12, text: 'Harvest Lane.' },
    { kind: 'item', id: 'orb-pickup', x: 41, y: 11, itemId: 'field-orb' },
    { kind: 'npc', id: 'harvest-traveller', x: 6, y: 12, facing: 'right' },
  ],
  habitats: [
    { habitatId: 'harvest-meadow', rect: [4, 4, 14, 6] },
    { habitatId: 'harvest-meadow', rect: [38, 4, 14, 6] },
    { habitatId: 'harvest-meadow', rect: [33, 20, 16, 6] },
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});
