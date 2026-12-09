/**
 * Observatory Range (track R3): the snow-capped range under the observatory, the region's cold
 * climate. It climbs from the slot canyon in the south to Starwell in the north; a door in the
 * ice leads down into the starfall vault.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'observatory-range',
  regionId: 'starwell',
  kind: 'route',
  name: 'Observatory Range',
  climate: 'cold',
  // The summit under the observatory sees starfall some days (track EVO: the starfall
  // evolutions of the families that live in the Starwell Desert need a place to happen).
  climateZones: [
    {
      rect: [1, 1, 46, 12],
      climate: 'cold',
      weather: [
        { weather: 'clear', weight: 45 },
        { weather: 'snow', weight: 25 },
        { weather: 'starfall', weight: 20 },
        { weather: 'fog', weight: 10 },
      ],
    },
  ],
  legend: STARWELL_LEGEND,
  ground: [
    'IIIIIIIIIIIIIIIIIIIInnnnnnnnIIIIIIIIIIIIIIIIIIII',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnIIIIInnnnnnnnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnIIIIInnnnnnnnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnIIIIInnnIIInnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnIIDIInnnIIInnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnNNNNNNNNNNNNNNNNnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnIIIInnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnIIIInnnnnnnnnnnnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnIIIInnnnnnnnnnnnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnIIIInnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnIIIInnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnIIIInnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnIIIInnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InIIIInnNNNNNNNNNNNNNNnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InIIIInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InIIIInnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'IIIIIIIIIIIIIIIIIIIIIIIIIIIIIInnnnnnnnIIIIIIIIII',
  ],
  overhead: [
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
  ],
  warps: [
    { id: 'vault-door', x: 8, y: 11, to: { areaId: 'starfall-vault', warpId: 'vault-door' }, exit: 'down' },
  ],
  seams: [
    { edge: 'down', areaId: 'slot-canyon', offset: 0, range: [30, 38] },
    { edge: 'up', areaId: 'starwell', offset: 0, range: [20, 28] },
  ],
  objects: [
    { kind: 'sign', id: 'range-sign', x: 31, y: 31, text: 'Observatory Range. Starwell lies to the north.' },
    {
      kind: 'sign',
      id: 'vault-sign',
      x: 9,
      y: 12,
      text: 'A sealed vault under the snow: the old star charts.',
    },
    // Travellers with tips (track ENTRY-starwell).
    { kind: 'npc', id: 'range-hiker', x: 31, y: 29, facing: 'down' },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    pickup(46, 32, 'deep-salve'),
    pickup(1, 1, 'wool-scarf', { hidden: true }),
    // TOWNLIFE-starwell: the Director's surveyor on the no-digging line (`./events.ts`).
    { kind: 'npc', id: 'line-surveyor', x: 35, y: 29, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'observatory-range-drifts', rect: [8, 20, 14, 9] },
    { habitatId: 'observatory-range-ridge', rect: [26, 6, 16, 9] },
  ],
  spawn: { x: 33, y: 31, facing: 'up' },
});
