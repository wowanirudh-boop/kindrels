/**
 * Mossgate (track ENTRY-canopy): the small gate village where the hub's south arch opens, west of
 * Rootfall. A friendly first stop with no hall and no wild grass: the gate ranger, the mending
 * house (red roof, the healer inside) a few steps from the arch, the store (blue roof) and village
 * folk who point the way. The trail runs east into Rootfall's main street.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'mossgate',
  regionId: 'canopy',
  kind: 'town',
  name: 'Mossgate',
  climate: 'forest',
  legend: CANOPY_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T....T...........T...............T',
    'T..........T...........T...~~~~..T',
    'T..........................~~~~..T',
    'T.T......T.........T.......~~~~..T',
    'T................................T',
    'T...HHHHH...T........HHHHHH......T',
    'T...HHHHH............HHHHHH....T.T',
    'T...HHHHH............HHHHHH......T',
    'T....................kk.kkk......T',
    'T......................_.........T',
    'T_________________________________',
    'g_________________________________',
    'T_________________________________',
    'T..................._............T',
    'T.........T........._..........T.T',
    'T..HHHHH....HHHHH.......HHHHH....T',
    'T..HHHHH....HHHHH.......HHHHH....T',
    'T..HHHHH....HHHHH.......HHHHH....T',
    'T.................T...........T..T',
    'T.T......T.......................T',
    'T.............T......T...........T',
    'T................................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '    rrrrr            rrrrr        ',
    '    rrrrr            rrrrr        ',
    '    rrrrr            rrrrr        ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '   rrrrr    rrrrr       rrrrr     ',
    '   rrrrr    rrrrr       rrrrr     ',
    '   rrrrr    rrrrr       rrrrr     ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
    '                                  ',
  ],
  warps: [{ id: 'hub-gate', x: 0, y: 12, to: { areaId: 'campus', warpId: 'canopy-arch' }, exit: 'right' }],
  seams: [{ edge: 'right', areaId: 'rootfall', offset: 3, range: [11, 14] }],
  gates: [{ id: 'to-hub', x: 0, y: 12, to: { areaId: 'campus', warpId: 'canopy-arch' }, leadsTo: 'hub' }],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    { kind: 'npc', id: 'mossgate-herbalist', x: 6, y: 20, facing: 'up' },
    { kind: 'npc', id: 'mossgate-orbmaker', x: 27, y: 19, facing: 'up' },
    { kind: 'npc', id: 'mossgate-tinker', x: 16, y: 10, facing: 'down' },
    { kind: 'npc', id: 'mossgate-coach', x: 22, y: 14, facing: 'down' },
    pickup(32, 1, 'clearwater-drops', { hidden: true }),
    // The gate ranger: meets the player on the first visit (the region intro), then keeps watch.
    { kind: 'npc', id: 'ranger-fenn', x: 3, y: 10, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 14, text: 'Mossgate: the gate of the Canopy Ruins.' },
    // Services: the mending house (red roof, right by the arch) and the store (blue roof) are
    // stamped on below.
    {
      kind: 'sign',
      id: 'east-sign',
      x: 31,
      y: 10,
      text: 'East: Rootfall. Its hall uses Bug and Grass types.',
    },
    { kind: 'sign', id: 'pond-sign', x: 29, y: 5, text: 'Moss pond. The frogs sing at dusk.' },
    // Village folk.
    { kind: 'npc', id: 'mossgate-courier', x: 12, y: 10, facing: 'down' },
    { kind: 'npc', id: 'mossgate-kid', x: 14, y: 5, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'mossgate-fisher', x: 26, y: 3, facing: 'right' },
    { kind: 'npc', id: 'mossgate-weaver', x: 8, y: 14, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'mossgate-elder', x: 17, y: 15, facing: 'up' },
    { kind: 'npc', id: 'mossgate-hiker', x: 29, y: 14, facing: 'left' },
    { kind: 'npc', id: 'mossgate-gardener', x: 21, y: 19, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 1, y: 12, facing: 'right' },
});

/**
 * The mending house and the store (track WD-CANOPY, `content/_lib/services.ts`). The mending
 * house is the first building past the arch: six steps from the gate, its sign by the trail.
 */
export const AREA = withServices(TOWN, {
  care: { x: 4, y: 6, sign: { x: 8, y: 10 } },
  store: { x: 21, y: 6 },
});
