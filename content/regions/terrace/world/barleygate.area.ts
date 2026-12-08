/**
 * Barleygate (track ENTRY-terrace): the gate village where the arch from the university opens.
 * It holds no hall and no wild grass: a rest house with the healer by the gate, a shop, a few
 * houses and the steam pool on the square. The greeter meets first-time arrivals (the region
 * intro, `../story/intro.ts`); the road runs east into Stepvale, where the first hall stands.
 */
import { defineArea } from '../../../_lib';
import { TERRACE_LEGEND } from './legend';
export const AREA = defineArea({
  id: 'barleygate',
  regionId: 'terrace',
  kind: 'town',
  name: 'Barleygate',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T...........T................T.....T',
    'T..HHHHHH.....HHHHHHH....HHHHH.....T',
    'T..HHHHHH.....HHHHHHH....HHHHH..T..T',
    'T..HHHHHH.....HHHHHHH....HHHHH.....T',
    'T..HHHHHH.....HHHHHHH....HHHHH.....T',
    'T.................kkk..............T',
    'T..........................Y..Y..Y.T',
    'T..............MM..................T',
    'T..............MM..................T',
    'g___________________________________',
    'T___________________________________',
    'T..................................T',
    'T...HHHHH.....HHHHHH.....HHHHHH....T',
    'T...HHHHH.....HHHHHH.....HHHHHH....T',
    'T...HHHHH.....HHHHHH.....HHHHHH....T',
    'T.........................T........T',
    'T....T.............................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                    ',
    '                                    ',
    '   rrrrrr     rrrrrrr    rrrrr      ',
    '   rrrrrr     rrrrrrr    rrrrr      ',
    '   rrrrrr     rrrrrrr    rrrrr      ',
    '   rrrrrr     rrrrrrr    rrrrr      ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '                                    ',
    '    rrrrr     rrrrrr     rrrrrr     ',
    '    rrrrr     rrrrrr     rrrrrr     ',
    '    rrrrr     rrrrrr     rrrrrr     ',
    '                                    ',
    '                                    ',
    '                                    ',
  ],
  warps: [{ id: 'hub-gate', x: 0, y: 10, to: { areaId: 'campus', warpId: 'terrace-arch' }, exit: 'right' }],
  gates: [{ id: 'to-hub', x: 0, y: 10, to: { areaId: 'campus', warpId: 'terrace-arch' }, leadsTo: 'hub' }],
  seams: [{ edge: 'right', areaId: 'stepvale', offset: 3, range: [10, 12] }],
  objects: [
    // The services: the rest house's healer (north-west) and the shop counter (north).
    { kind: 'npc', id: 'healer', x: 6, y: 6, facing: 'down' },
    { kind: 'npc', id: 'shop-clerk', x: 17, y: 6, facing: 'down' },
    // The greeter, a step from the gate.
    { kind: 'npc', id: 'gate-greeter', x: 4, y: 9, facing: 'left' },
    // Townsfolk.
    { kind: 'npc', id: 'barley-farmer', x: 12, y: 8, facing: 'down' },
    { kind: 'npc', id: 'flag-weaver', x: 30, y: 8, facing: 'up' },
    { kind: 'npc', id: 'youngster', x: 20, y: 12, facing: 'down' },
    { kind: 'npc', id: 'goat-herder', x: 10, y: 16, facing: 'right' },
    { kind: 'npc', id: 'pilgrim', x: 24, y: 7, facing: 'down' },
    { kind: 'npc', id: 'old-climber', x: 31, y: 16, facing: 'left' },
    { kind: 'npc', id: 'baker', x: 17, y: 16, facing: 'up' },
    // Signs.
    { kind: 'sign', id: 'town-sign', x: 2, y: 9, text: 'Barleygate. Gate to the Terrace Highlands.' },
    {
      kind: 'sign',
      id: 'rest-house-sign',
      x: 9,
      y: 6,
      text: 'Rest house. The healer looks after tired Kindrels, free.',
    },
    {
      kind: 'sign',
      id: 'shop-sign',
      x: 13,
      y: 6,
      text: 'Barleygate stores: Field Orbs, salves and supplies.',
    },
    {
      kind: 'sign',
      id: 'road-sign',
      x: 33,
      y: 9,
      text: 'East: Stepvale and its hall. Then the barley fields.',
    },
  ],
  spawn: { x: 1, y: 10, facing: 'right' },
});
