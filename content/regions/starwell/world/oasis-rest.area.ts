/**
 * Oasis Rest (track R3; world-regions draft §9): the caravan town at the spring. The main road
 * comes in from Wayspring, the gate village to the west (track ENTRY-starwell). The trader's counter hands over
 * the Dune Treads. The road runs east into Glass Dunes, north onto the steppe and south to the salt
 * lake; Nightwatch Hall (the night battlefield) stands in the north-east.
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
    '#.................____......WWWWWWWW...#',
    '#...Y........Y....____......WWWWWWWW...#',
    '#....~~~~~~~~.....____......WWWWWWWW...#',
    '#....~~~~~~~~.....____......WWWWWWWW...#',
    '#....~~~~~~~~.....____......WWWDWWWW...#',
    '#....~~~~~~~~.....____.................#',
    '#....~~~~~~~~.....____.....HHHHH..HHHH.#',
    '#...Y........Y....____.....HHHHH..HHHH.#',
    '#.......Y.........____.....HHHHH..HHHH.#',
    '#.................____..................',
    '________________________________________',
    '________________________________________',
    '________________________________________',
    '#........_........____..................',
    '#........_........____..................',
    '#..HHHHHH_.kkkkkkk____.................#',
    '#..HHHHHH_........____......HHHHH......#',
    '#..HHHHHH_........____......HHHHH......#',
    '#..HHHHHH_........____......HHHHH......#',
    '#..Y....._....Y...____......kk.kk......#',
    '#..HHHHH._HHHH....____.................#',
    '#..HHHHH._HHHH....____.................#',
    '#..HHHHH._HHHH....____.................#',
    '#........_........____.................#',
    '#.................____.................#',
    '##############....____....##############',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                            RRRRRRRR    ',
    '                            RRRRRRRR    ',
    '                            RRRRRRRR    ',
    '                            RRRRRRRR    ',
    '                                        ',
    '                                        ',
    '                           RRRRR  RRRR  ',
    '                           RRRRR  RRRR  ',
    '                           RRRRR        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   RRRRRR                               ',
    '   RRRRRR                               ',
    '   RRRRRR                               ',
    '   RRRRRR                               ',
    '                                        ',
    '          RRRR                          ',
    '          RRRR                          ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 31, y: 6, to: { areaId: 'nightwatch-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    // West: Wayspring, the gate village, and the hub arch beyond it (track ENTRY-starwell).
    { edge: 'left', areaId: 'wayspring', offset: 0, range: [12, 15] },
    { edge: 'right', areaId: 'glass-dunes', offset: 0, range: [11, 17] },
    { edge: 'up', areaId: 'steppe-road', offset: 0, range: [14, 26] },
    { edge: 'down', areaId: 'salt-lake-shore', offset: 0, range: [14, 26] },
  ],
  objects: [
    { kind: 'item', id: 'treads-crate', x: 16, y: 18, itemId: 'dune-treads', via: 'npc' },
    { kind: 'npc', id: 'trader', x: 14, y: 18, facing: 'up' },
    { kind: 'npc', id: 'oasis-keeper', x: 10, y: 11, facing: 'down' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 3,
      y: 11,
      text: 'Oasis Rest. The first hall is Canyonmouth Hall: east, over the Glass Dunes.',
    },
    { kind: 'sign', id: 'trader-sign', x: 12, y: 16, text: 'Trader: wide-soled dune treads.' },
    { kind: 'sign', id: 'hall-sign', x: 29, y: 7, text: 'Nightwatch Hall: the night battlefield.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'pool-sign',
      x: 13,
      y: 6,
      text: 'The shade pool. Young Kindrels sleep here: walk softly.',
    },
    { kind: 'npc', id: 'oasis-nomad', x: 24, y: 10, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'petition-courier', x: 25, y: 16, facing: 'left', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'pool-child', x: 14, y: 5, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'hall-watcher', x: 36, y: 7, facing: 'left' },
    { kind: 'npc', id: 'dune-guide', x: 35, y: 16, facing: 'left' },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'oasis-cook', x: 20, y: 16, facing: 'down' },
    { kind: 'npc', id: 'well-digger', x: 22, y: 4, facing: 'down' },
    pickup(1, 26, 'keen-orb', { hidden: true }),
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 21 }, store: { x: 28, y: 18 } });
