/**
 * Harrowhaven (track R4; world-regions draft §9): the harbour town at the mouth of the fjord.
 * The west end of the main street runs on into Gullwick, the gate village where the hub's arch
 * comes out (track ENTRY-fjord); the boatwright's rack, where the Reed Skiff is handed over, stands just north of it.
 * The water and ice weather hall faces the plaza. The street runs east onto Harrow Strand.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'harrowhaven',
  regionId: 'fjord',
  kind: 'town',
  name: 'Harrowhaven',
  climate: 'coast',
  legend: FJORD_LEGEND,
  ground: [
    '############################################',
    '#..........................................#',
    '##...#.......##...###......#.##.#.#....#.#.#',
    '###.#.........#.#LLLLLLLLLL..#.......#..####',
    '#..HHHHH..HHHHH..LLLLLLLLLL...HHHHH..HHHHH.#',
    '#..HHHHH..HHHHH..LLLLLLLLLL...HHHHH..HHHHH.#',
    '#..HHHHH..HHHHH..LLLLLLLLLL...HHHHH..HHHHH.#',
    '#..HHHHH..HHHHH..LLLLLLLLLL...HHHHH..HHHHH.#',
    '#................LLLLLDLLLL................#',
    '#..HHHHH.............._.......HHHHH..HHHHH.#',
    '#..HHHHH.............._.......HHHHH..HHHHH.#',
    '#..HHHHH.........__________...HHHHH..HHHHH.#',
    '#................__________..............___',
    '#................__________..............___',
    '____________________________________________',
    '____________________________________________',
    '#................__________................#',
    '#.............HHHHH.............HHHHHHHHHH.#',
    '#.............HHHHH.............HHHHHHHHHH.#',
    '#.......===...HHHHH.......===...HHHHHHHHHH.#',
    '#~~~~~~~===~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~#',
    '#~~~~~~~===~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~#',
    '#~~~~~~~===~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~#',
    '#~~~~~~~===~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                                            ',
    '                 rrrrrrrrrr                 ',
    '   rrrrr  rrrrr  rrrrrrrrrr   rrrrr  rrrrr  ',
    '   rrrrr  rrrrr  rrrrrrrrrr   rrrrr  rrrrr  ',
    '   rrrrr  rrrrr  rrrrrrrrrr   rrrrr  rrrrr  ',
    '                 rrrrrrrrrr   rrrrr  rrrrr  ',
    '                                            ',
    '   rrrrr                      rrrrr  rrrrr  ',
    '   rrrrr                      rrrrr  rrrrr  ',
    '   rrrrr                      rrrrr  rrrrr  ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '              rrrrr             rrrrrrrrrr  ',
    '              rrrrr             rrrrrrrrrr  ',
    '              rrrrr             rrrrrrrrrr  ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [{ id: 'hall-door', x: 22, y: 8, to: { areaId: 'harrow-hall', warpId: 'entrance' }, exit: 'down' }],
  seams: [
    { edge: 'left', areaId: 'gullwick', offset: -4, range: [14, 16] },
    { edge: 'right', areaId: 'harrow-strand', offset: 2, range: [12, 16] },
  ],
  objects: [
    { kind: 'npc', id: 'boatwright', x: 5, y: 13, facing: 'right' },
    { kind: 'item', id: 'skiff-rack', x: 7, y: 13, itemId: 'reed-skiff', via: 'npc' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 2,
      y: 13,
      text: 'Harrowhaven. Harbour of the fjord. The hall is east along the quay.',
    },
    { kind: 'sign', id: 'workshop-sign', x: 9, y: 13, text: 'Boatwright: reed skiffs.' },
    { kind: 'sign', id: 'hall-sign', x: 20, y: 10, text: 'Harrowhaven Hall: water and ice weather.' },
    // Townsfolk (track ENTRY-fjord). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-fjord).
    {
      kind: 'sign',
      id: 'strand-sign',
      x: 41,
      y: 12,
      text: 'East: Harrow Strand. Wild Kindrels in the thrift.',
    },
    { kind: 'npc', id: 'fish-seller', x: 12, y: 13, facing: 'down' },
    { kind: 'npc', id: 'hall-fan', x: 27, y: 10, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'ferry-clerk', x: 27, y: 16, facing: 'left' },
    { kind: 'npc', id: 'rope-maker', x: 12, y: 16, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'pier-angler', x: 27, y: 21, facing: 'down' },
    { kind: 'npc', id: 'harbour-gossip', x: 8, y: 8, facing: 'down' },
    { kind: 'npc', id: 'weather-watcher', x: 40, y: 8, facing: 'up', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'dockhand-pell', x: 16, y: 10, facing: 'down' },
    { kind: 'npc', id: 'skipper-dorte', x: 36, y: 12, facing: 'down' },
    { kind: 'npc', id: 'old-maren', x: 10, y: 10, facing: 'down' },
    pickup(27, 25, 'field-orb', { qty: 2, hidden: true }),
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-fjord, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 10, y: 4 }, store: { x: 3, y: 4 } });
