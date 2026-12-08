/**
 * Barleygate (track ENTRY-terrace): the gate village where the arch from the university opens.
 * It holds no hall and no wild grass: the mending house (red roof, the healer inside) a few
 * steps from the gate, the store (blue roof), a few houses and the steam pool on the square. The
 * greeter meets first-time arrivals (the region intro, `../story/intro.ts`); the road runs east
 * into Stepvale, where the first hall stands.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'barleygate',
  regionId: 'terrace',
  kind: 'town',
  name: 'Barleygate',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T...........T................T.....T',
    'T..HHHHH.......HHHHH.....HHHHH.....T',
    'T..HHHHH.......HHHHH.....HHHHH..T..T',
    'T..HHHHH.......HHHHH.....HHHHH.....T',
    'T..HHHHH.......HHHHH.....HHHHH.....T',
    'T..................................T',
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
    '   rrrrr       rrrrr     rrrrr      ',
    '   rrrrr       rrrrr     rrrrr      ',
    '   rrrrr       rrrrr     rrrrr      ',
    '                         rrrrr      ',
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
    // Track NPC-REGION: gift givers, the status tutor and a hidden find in the corner.
    { kind: 'npc', id: 'seed-keeper', x: 8, y: 7, facing: 'down' },
    { kind: 'npc', id: 'salve-aunt', x: 22, y: 16, facing: 'up' },
    { kind: 'npc', id: 'runner', x: 34, y: 6, facing: 'left' },
    { kind: 'npc', id: 'herbalist', x: 8, y: 12, facing: 'up' },
    pickup(34, 1, 'mending-salve', { hidden: true }),
    // The services: the mending house (north-west, by the gate) and the store (north) are
    // stamped on below.
    // The greeter, a step from the gate.
    { kind: 'npc', id: 'gate-greeter', x: 4, y: 9, facing: 'left' },
    // Townsfolk.
    { kind: 'npc', id: 'barley-farmer', x: 12, y: 8, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'flag-weaver', x: 30, y: 8, facing: 'up' },
    { kind: 'npc', id: 'youngster', x: 20, y: 12, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'goat-herder', x: 10, y: 16, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'pilgrim', x: 24, y: 7, facing: 'down' },
    { kind: 'npc', id: 'old-climber', x: 31, y: 16, facing: 'left' },
    { kind: 'npc', id: 'baker', x: 17, y: 16, facing: 'up', wander: { radius: 1 } },
    // Signs.
    { kind: 'sign', id: 'town-sign', x: 2, y: 9, text: 'Barleygate. Gate to the Terrace Highlands.' },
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

/** The mending house and the store (track WD-terrace, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 3, y: 2 },
  store: { x: 15, y: 2 },
});
