/**
 * Canyonmouth (track R3): the town where the dunes end and the slot canyon begins. The guide
 * hands over the Grapple Line. Canyonmouth Hall (rock and terra) stands on the north side.
 *
 * Layout (track TOWNLIFE-starwell): a town inside the canyon. The walls close in north and
 * south; the street switchbacks across the floor from the dunes to the slot canyon. A ledge is cut
 * into the north wall, up two stairs: the hall and the rope guild's door are carved into the rock
 * above it. Stones the red wall has shed since the blasting began lie where they fell, and the
 * rockfall yard, dug into the south wall, is where the crews sort them.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'canyonmouth',
  regionId: 'starwell',
  kind: 'town',
  name: 'Canyonmouth',
  climate: 'arid',
  legend: STARWELL_LEGEND,
  ground: [
    '########################################',
    '##################WWWWWWWW##############',
    '#######D##########WWWWWWWW##############',
    '####..K.K.........WWWWWWWW.........#####',
    '####..............WWWWWWWW.........#####',
    '####..............WWWDWWWW.........#####',
    '####...............................#####',
    '####...............................#####',
    '###########..###################.#######',
    '####.J...........J..................J..#',
    '####........................J..........#',
    '........................................',
    '___________............_________________',
    '___________............_________________',
    '___________............_________________',
    '........___............___..............',
    '........__________________..............',
    '#.......__________________.............#',
    '#.......__________________.............#',
    '#...................................####',
    '#.J............................J....####',
    '#..............######.....EEEE...EEE####',
    '##########################............##',
    '##########################.J...&..J...##',
    '##########################...J......J.##',
    '##########################......&.....##',
    '########################################',
    '########################################',
  ],
  overhead: [
    '                                        ',
    '                  RRRRRRRR              ',
    '                  RRRRRRRR              ',
    '                  RRRRRRRR              ',
    '                  RRRRRRRR              ',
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
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 21, y: 5, to: { areaId: 'canyonmouth-hall', warpId: 'entrance' }, exit: 'down' },
    // The rope guild's hall, cut into the rock above the ledge (track TOWNLIFE-starwell).
    {
      id: 'rope-hall-door',
      x: 7,
      y: 2,
      to: { areaId: 'canyonmouth-rope-hall', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'left', areaId: 'glass-dunes', offset: 0, range: [11, 17] },
    { edge: 'right', areaId: 'slot-canyon', offset: 0, range: [11, 17] },
  ],
  objects: [
    { kind: 'item', id: 'grapple-crate', x: 32, y: 10, itemId: 'grapple-line', via: 'npc' },
    { kind: 'npc', id: 'canyon-guide', x: 30, y: 10, facing: 'down' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 3,
      y: 11,
      text: 'Canyonmouth. Canyonmouth Hall: east along the street.',
    },
    { kind: 'sign', id: 'guide-sign', x: 30, y: 9, text: 'Guide: grapple lines for the slot canyon.' },
    { kind: 'sign', id: 'hall-sign', x: 17, y: 6, text: 'Canyonmouth Hall: rock and terra.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'yard-sign',
      x: 30,
      y: 20,
      text: 'Rockfall yard: the stones the red wall shed this month.',
    },
    { kind: 'npc', id: 'boulder-digger', x: 30, y: 22, facing: 'up' },
    { kind: 'npc', id: 'climber-kid', x: 19, y: 17, facing: 'left', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'hall-porter', x: 27, y: 5, facing: 'down' },
    { kind: 'npc', id: 'rock-carver', x: 6, y: 10, facing: 'down' },
    { kind: 'npc', id: 'canyon-cook', x: 20, y: 20, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'weary-traveller', x: 34, y: 9, facing: 'left', wander: { radius: 2 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    pickup(4, 7, 'stamina-draught', { hidden: true }),
    // TOWNLIFE-starwell: the yard boss's quest (`./quests.ts`).
    { kind: 'npc', id: 'yard-boss', x: 33, y: 22, facing: 'down' },
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 2, y: 16 }, store: { x: 13, y: 12 } });
