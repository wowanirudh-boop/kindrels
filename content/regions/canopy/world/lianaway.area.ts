/**
 * Lianaway (track R5): a trail through the vine-hung ruins, with the step-pyramid at its centre. The
 * pyramid hall (ruin dragon) opens in its south face. Two ruin-floor thickets north, two groves south.
 * Levels [110, 190]. The trail leaves east into Highbough's ground level.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'lianaway',
  regionId: 'canopy',
  kind: 'route',
  name: 'Lianaway',
  climate: 'forest',
  legend: CANOPY_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T.T...................T..T..................T..........T',
    'T..T...........T........T...................T..........T',
    'T.....................UUUUUUUUUUUUU....,,,,,,,,,,,,.T..T',
    'T...,,,,,,,,,,,,,....TUUuuuuuuuuuUU....,,,,,,,,,,,,....T',
    'T...,,,,,,,,,,,,,.....UUUUUUUUUUUUU.T..,,,,,,,,,,,,T...T',
    'T...,,,,,,,,,,,,,....TUUUUuuuuuUUUU....,,,,,,,,,,,,T..TT',
    'T..T,,,,,,,,,,,,,.....UUUUUUUUUUUUU....,,,,,,,,,,,,....T',
    'T...,,,,,,,,,,,,,.T...UUUUUUUUUUUUU....,,,,,,,,,,,,....T',
    'T...,,,,,,,,,,,,,T....UUUUUUUUUUUUU...T,,,,,,,,,,,,.T..T',
    'T...,,,,,,,,,,,,,.....UUUUUUUUUUUUU....,,,,,,,,,,,,....T',
    'T...,,,,,,,,,,___.....UUUUUUDUUUUUU......T..__.T.......T',
    'T...TT....T...___...uuuuuuu___uuuuuuu.......__.T.......T',
    'T..T..........___...uuuuuuu___uuuuuuu....T..__..T......T',
    '________________________________________________________',
    '________________________________________________________',
    '________________________________________________________',
    '________________________________________________________',
    'T...T....T....T.......T...___.T.............__.........T',
    'T.......T..........T..T...___..T............__....T....T',
    'T.......UUU...............___.T...T.....,,,,,,,,,,,,...T',
    'T...,,,,,,,,,,,,,,........___...........,,,,,,,,,,,,...T',
    'T...,,,,,,,,,,,,,,T.............T...T...,,,,,,,,,,,,T..T',
    'T...,,,,,,,,,,,,,,..............T.....T.,,,,,,,,,,,,...T',
    'T...,,,,,,,,,,,,,,..............T.T.....,,,,,,,,,,,,...T',
    'T...,,,,,,,,,,,,,,......T..T............,,,,,,,,,,,,...T',
    'T...,,,,,,,,,,,,,,T............T...T....,,,,,,,,,,,,T..T',
    'T...,,,,,,,,,,,,,,.........T............,,,,,,,,,,,,.T.T',
    'T...............T.......T...........T.....T....TT...T..T',
    'T............T......T...........................T......T',
    'T.........................T..T...TT...T................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { id: 'pyramid-door', x: 28, y: 11, to: { areaId: 'pyramid-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'broadgrass-savanna', offset: -2, range: [14, 18] },
    { edge: 'right', areaId: 'highbough', offset: 6, range: [14, 18] },
  ],
  objects: [
    // TOWNLIFE-canopy: the carver's son, copying the pyramid's carvings.
    { kind: 'npc', id: 'lianaway-sketcher', x: 35, y: 12, facing: 'up' },
    {
      kind: 'sign',
      id: 'carving-sign',
      x: 31,
      y: 12,
      text: 'A carving on the bottom step: a great frame strung with threads, and figures kneeling.',
    },
    // NPC-REGION: living NPCs, pickups.
    pickup(54, 29, 'field-orb', { qty: 3 }),
    pickup(1, 30, 'focus-prism', { hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 3, y: 13, text: 'Lianaway. The builders left their steps.' },
    { kind: 'sign', id: 'hall-sign', x: 26, y: 12, text: 'Pyramid Hall: ruin dragons.' },
    // A traveller with tips (track ENTRY-canopy).
    { kind: 'npc', id: 'lianaway-hiker', x: 19, y: 13, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'lianaway-ruins', rect: [4, 4, 13, 8] },
    { habitatId: 'lianaway-ruins', rect: [40, 20, 12, 8] },
    { habitatId: 'lianaway-grove', rect: [4, 21, 14, 7] },
    { habitatId: 'lianaway-grove', rect: [39, 3, 12, 8] },
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});
