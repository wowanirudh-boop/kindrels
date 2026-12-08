/**
 * Beaconholm (track R4): the lighthouse town on the sea cliffs. The lighthouse stands at the
 * north-east corner; its keeper's spare Glow Lantern lies at its foot. The metal hall stands on
 * the plaza. A stair behind the boat sheds goes down to the sea caves, and the harbour to the
 * south opens onto Kelp Sound.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'beaconholm',
  regionId: 'fjord',
  kind: 'town',
  name: 'Beaconholm',
  climate: 'coast',
  legend: FJORD_LEGEND,
  ground: [
    '########################################',
    '#......................................#',
    '#......#......#.#..#.#...##.#.YYYYY...##',
    '#...##...#LLLLLLLLLL##..#.#.#.YYYYY...##',
    '#..HHHHH..LLLLLLLLLL..HHHHH...YYYYY....#',
    '#..HHHHH..LLLLLLLLLL..HHHHH...YYYYY....#',
    '#..HHHHH..LLLLLLLLLL..HHHHH...YYYYY....#',
    '#..HHHHH..LLLLLLLLLL..HHHHH...YYYYY....#',
    '#.........LLLLLDLLLL...................#',
    '#.............._.......................#',
    '^^^............_.......................#',
    '^^^____________________________________#',
    '^^^____________________________________#',
    '^^^..................._................#',
    '#...########.........._...HHHHH..HHHHH.#',
    '#...########.........._...HHHHH..HHHHH.#',
    '#...########.........._...HHHHH..HHHHH.#',
    '#...###u####.........._................#',
    '#......._______________................#',
    '#~~~~~~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~===~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '##################~~~~~~~~~#############',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                                        ',
    '          rrrrrrrrrr                    ',
    '   rrrrr  rrrrrrrrrr  rrrrr             ',
    '   rrrrr  rrrrrrrrrr  rrrrr             ',
    '   rrrrr  rrrrrrrrrr  rrrrr             ',
    '          rrrrrrrrrr                    ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                          rrrrr  rrrrr  ',
    '                          rrrrr  rrrrr  ',
    '                          rrrrr  rrrrr  ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 15, y: 8, to: { areaId: 'beaconholm-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'cave-stair', x: 7, y: 17, to: { areaId: 'sea-caves', warpId: 'beaconholm-stair' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'cliff-walk', offset: 2, range: [10, 14] },
    { edge: 'down', areaId: 'kelp-sound', offset: 12, range: [18, 27] },
  ],
  objects: [
    { kind: 'item', id: 'keeper-lantern', x: 29, y: 9, itemId: 'glow-lantern' },
    { kind: 'npc', id: 'lighthouse-keeper', x: 31, y: 9, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 10, text: 'Beaconholm. The light has never gone out.' },
    { kind: 'sign', id: 'hall-sign', x: 13, y: 10, text: 'Beaconholm Hall: metal.' },
    { kind: 'sign', id: 'stair-sign', x: 9, y: 18, text: 'Sea caves: the stair is below the boat sheds.' },
    // Townsfolk (track ENTRY-fjord). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-fjord).
    { kind: 'npc', id: 'shed-hand', x: 14, y: 17, facing: 'down' },
    { kind: 'npc', id: 'miner-wife', x: 5, y: 9, facing: 'right' },
    { kind: 'npc', id: 'leaflet-reader', x: 18, y: 13, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'fog-watcher', x: 36, y: 10, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'net-hauler', x: 24, y: 18, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'smith', x: 8, y: 4, facing: 'down' },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'oil-seller-gerd', x: 33, y: 12, facing: 'down' },
    pickup(38, 1, 'keen-orb', { hidden: true }),
  ],
  spawn: { x: 3, y: 11, facing: 'right' },
});

/** The mending house and the store (track WD-fjord, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 22, y: 4 }, store: { x: 3, y: 4 } });
