/**
 * Gullwick (track ENTRY-fjord): the small gate village where the hub's north-west arch comes
 * out, so that the Fjord Isles open on a friendly place with no hall. Harrowhaven, with the
 * first hall, is one short walk east, through the seam at the end of the street.
 *
 * What is here: the gate greeter who runs the region intro, a mender (the healer), a small
 * shop at a counter, villagers with tips, and the pier. No wild grass: the first wild
 * Kindrels are on Harrow Strand, east of Harrowhaven.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'gullwick',
  regionId: 'fjord',
  kind: 'town',
  name: 'Gullwick',
  climate: 'coast',
  legend: FJORD_LEGEND,
  ground: [
    '################################',
    '#..............................#',
    '#...........HHHHHH....HHHHH....#',
    '#...........HHHHHH....HHHHH....#',
    '#..HHHHH....HHHHHH....HHHHH....#',
    '#..HHHHH....HHHHHH....HHHHH....#',
    '#..............................#',
    '#..............................#',
    '#..............................#',
    '#..............................#',
    'g_______________________________',
    '#_______________________________',
    '#..............................#',
    '#..HHHHH.........HHHHH.........#',
    '#..HHHHH.........HHHHH.........#',
    '#..HHHHH.........HHHHH.........#',
    '#.......===..............===...#',
    '#~~~~~~~===~~~~~~~~~~~~~~===~~~#',
    '#~~~~~~~===~~~~~~~~~~~~~~===~~~#',
    '################################',
  ],
  overhead: [
    '                                ',
    '                                ',
    '            rrrrrr    rrrrr     ',
    '            rrrrrr    rrrrr     ',
    '            rrrrrr    rrrrr     ',
    '            rrrrrr              ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
    '   rrrrr         rrrrr          ',
    '   rrrrr         rrrrr          ',
    '   rrrrr         rrrrr          ',
    '                                ',
    '                                ',
    '                                ',
    '                                ',
  ],
  warps: [{ id: 'hub-gate', x: 0, y: 10, to: { areaId: 'campus', warpId: 'fjord-arch' }, exit: 'right' }],
  seams: [{ edge: 'right', areaId: 'harrowhaven', offset: 4, range: [10, 12] }],
  gates: [{ id: 'to-hub', x: 0, y: 10, to: { areaId: 'campus', warpId: 'fjord-arch' }, leadsTo: 'hub' }],
  objects: [
    // The greeter waits by the gate and runs the region intro.
    { kind: 'npc', id: 'gate-greeter', x: 3, y: 9, facing: 'left' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 12, text: 'Gullwick. Gate village of the Fjord Isles.' },
    {
      kind: 'sign',
      id: 'road-sign',
      x: 29,
      y: 9,
      text: 'East: Harrowhaven, the harbour town. The first hall is there.',
    },
    // Services: the mending house (red roof) and the store (blue roof) are stamped on below.
    // Villagers.
    { kind: 'npc', id: 'net-mender', x: 9, y: 16, facing: 'up' },
    { kind: 'npc', id: 'ferry-runner', x: 20, y: 8, facing: 'down' },
    { kind: 'npc', id: 'old-skipper', x: 25, y: 12, facing: 'left' },
    { kind: 'npc', id: 'gull-watcher', x: 28, y: 6, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'trail-warden', x: 30, y: 12, facing: 'up' },
    { kind: 'npc', id: 'baker', x: 19, y: 12, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'pier-child', x: 26, y: 16, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'gran-hilde', x: 14, y: 8, facing: 'down' },
    { kind: 'npc', id: 'nurse-dagny', x: 5, y: 16, facing: 'up' },
    { kind: 'npc', id: 'coach-ingrid', x: 16, y: 6, facing: 'down' },
    pickup(9, 18, 'mending-salve', { hidden: true }),
  ],
  spawn: { x: 1, y: 10, facing: 'right' },
});

/** The mending house and the store (track WD-fjord, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 4 }, store: { x: 22, y: 2 } });
