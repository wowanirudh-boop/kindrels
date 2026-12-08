/**
 * Oasis Rest (track R3; world-regions draft §9): the caravan town at the spring. The main road
 * comes in from Wayspring, the gate village to the west (track ENTRY-starwell). The trader's stall
 * hands over the Dune Treads. Roads run east into Glass Dunes, north onto the steppe and south to
 * the salt lake; Nightwatch Hall (the night battlefield) stands in the north-east.
 *
 * Layout (track TOWNLIFE-starwell): a ring. A ring road circles the broad shade pool and its palm
 * island, and the four roads leave it like spokes. Each quarter is its own place: the keeper's
 * well house and the mending house (north-west), the hall between its lamps (north-east), the
 * caravan market and the store (south-east), the date grove and the trader (south-west).
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'oasis-rest',
  regionId: 'starwell',
  kind: 'town',
  name: 'Oasis Rest',
  climate: 'arid',
  legend: STARWELL_LEGEND,
  ground: [
    '##############....____....##############',
    '#.................____.................#',
    '#.......HHHH......____.......WWWWWWWW..#',
    '#.......HHHH......____.......WWWWWWWW..#',
    '#.......HDHH......____.......WWWWWWWW..#',
    '#.................____.......WWWWWWWW..#',
    '#.................____......KWWWDWWWWK.#',
    '#...........________________...........#',
    '#.....Z....._.............._...........#',
    '#..........._.Y.~~~~~~~~.Y._...........#',
    '#..........._..~~~~~~~~~~.._...........#',
    '#..........._Y.~~~~~~~~~~.._............',
    '_____________..~~~~~~~~~~.._............',
    '_____________..~~~~YY~~~~.._____________',
    '_____________..~~~~YY~~~~.._____________',
    '#..........._..~~~~~~~~~~.._............',
    '#..........._..~~~~~~~~~~.Y_............',
    '#...kk......_..~~~~~~~~~~.._...........#',
    '#..........._.Y.~~~~~~~~.Y._...........#',
    '#..........._.............._...........#',
    '#...........________________...........#',
    '#.Y..Y..Y.........____.................#',
    '#.................____.................#',
    '#.................____.................#',
    '#.Y..Y..Y..Y......____......!kkk..kkk!.#',
    '#.................____.................#',
    '#.................____.................#',
    '##############....____....##############',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '        RRRR                 RRRRRRRR   ',
    '        RRRR                 RRRRRRRR   ',
    '                             RRRRRRRR   ',
    '                             RRRRRRRR   ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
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
    { id: 'hall-door', x: 32, y: 6, to: { areaId: 'nightwatch-hall', warpId: 'entrance' }, exit: 'down' },
    // The keeper's well house over the town well (track TOWNLIFE-starwell).
    {
      id: 'well-house-door',
      x: 9,
      y: 4,
      to: { areaId: 'oasis-rest-well-house', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    // West: Wayspring, the gate village, and the hub arch beyond it (track ENTRY-starwell).
    { edge: 'left', areaId: 'wayspring', offset: 0, range: [12, 15] },
    { edge: 'right', areaId: 'glass-dunes', offset: 0, range: [11, 17] },
    { edge: 'up', areaId: 'steppe-road', offset: 0, range: [14, 26] },
    { edge: 'down', areaId: 'salt-lake-shore', offset: 0, range: [14, 26] },
  ],
  objects: [
    { kind: 'item', id: 'treads-crate', x: 8, y: 17, itemId: 'dune-treads', via: 'npc' },
    { kind: 'npc', id: 'trader', x: 6, y: 17, facing: 'down' },
    { kind: 'npc', id: 'oasis-keeper', x: 7, y: 8, facing: 'down' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 3,
      y: 11,
      text: 'Oasis Rest. The first hall is Canyonmouth Hall: east, over the Glass Dunes.',
    },
    { kind: 'sign', id: 'trader-sign', x: 3, y: 18, text: 'Trader: wide-soled dune treads.' },
    { kind: 'sign', id: 'hall-sign', x: 30, y: 7, text: 'Nightwatch Hall: the night battlefield.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'pool-sign',
      x: 14,
      y: 8,
      text: 'The shade pool. Young Kindrels sleep here: walk softly.',
    },
    { kind: 'npc', id: 'oasis-nomad', x: 26, y: 11, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'petition-courier', x: 24, y: 22, facing: 'left', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'pool-child', x: 13, y: 15, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'hall-watcher', x: 35, y: 8, facing: 'left' },
    { kind: 'npc', id: 'dune-guide', x: 36, y: 12, facing: 'left' },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'oasis-cook', x: 15, y: 22, facing: 'down' },
    { kind: 'npc', id: 'well-digger', x: 14, y: 4, facing: 'down' },
    pickup(1, 26, 'keen-orb', { hidden: true }),
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 2, y: 2 }, store: { x: 30, y: 17 } });
