/**
 * The Old Quarter (world-regions draft §9; reworked by track TOWNLIFE-iron-capital): the capital's
 * oldest streets, crooked lanes that jog between old houses round a walled square. Clock Tower
 * Square sits in the middle, gated on four sides, none in line, with the tower itself as a
 * stone mass under a lead roof; the Grapple Line lies at its foot. The Assembly reading rooms
 * face the square's north gate. The Citadel, on the north-east, rises over grand steps to the
 * door onto the championship arena. The dark tactical hall hides in the south-west, round the
 * back of the row houses; the metro stair is a narrow house in the north-west. Seams join the
 * Foundry Ward (west) and the farmland (east).
 */
import type { Legend } from '../../../../src/contracts/area';
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

/** The region legend, plus the Quarter's lanes, old stone and coloured roofs. */
const OLD_QUARTER_LEGEND: Legend = {
  ...IRON_CAPITAL_LEGEND,
  c: { tile: 'stone-path', color: 0x8e867a },
  H: { tile: 'house', flags: ['SOLID'], color: 0xa8845e },
  A: { tile: 'stone-block', flags: ['SOLID'], color: 0x7a7268 },
  I: { tile: 'pillar', flags: ['SOLID'], color: 0x9a9284 },
  E: { tile: 'arch', flags: ['SOLID'], color: 0x6a6258 },
  U: { tile: 'stairs', color: 0xb8b0a0 },
  V: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
  b: { tile: 'brazier', flags: ['SOLID'], color: 0xd07a3a },
  // Roofs: the Citadel's and the hall's dark slate, old terracotta, the Assembly's verdigris,
  // and the clock tower's lead.
  K: { tile: 'roof', color: 0x2e2e3a },
  N: { tile: 'roof', color: 0x9a4a32 },
  Z: { tile: 'roof', color: 0x4a8a78 },
  M: { tile: 'roof', color: 0x5a6a7a },
};

const TOWN = defineArea({
  id: 'old-quarter',
  regionId: 'iron-capital',
  kind: 'town',
  name: 'Old Quarter',
  climate: 'plains',
  legend: OLD_QUARTER_LEGEND,
  ground: [
    '############################################',
    '#HHH..........HHHH.HHHH.ccc..AAAAAAAAAAAA..#',
    '#HHH.....BBB..HHHH.HHHH.ccc..AAAAAAAAAAAA..#',
    '#........BBB..HHHH.HHHH.ccc.IAAAAAAAAAAAAI.#',
    '#........BBBccccccccccccccc.IAAAAAAAAAAAAI.#',
    '#........BBBcc..BBBBBBB.ccc.IAAAAAAAAAAAAI.#',
    '#........BBBcc..BBBBBBB.ccc.IAAAAEDEAAAAAI.#',
    '#........BuBcc..BBBBBBB.ccccccccbUUUb......#',
    '#..cccccccccccccIBBDBBI.cccccccc.UUU.......#',
    '#..ccccccccccccccccccccccccccccc.....cccccc#',
    '#.HHHHcc........cccccccccccccccc.....BBBBcc#',
    '#.HHHHcc.BBBBB.AAAAAA==AAAAAAcHHHHHH.BBBBcc#',
    '#.HHHHcc.BBBBB.AV==========VAcHHHHHH.BBBBcc#',
    'cccccccccBBBBB.A===IAAAAI====ccccccccBBBBccc',
    'cccccccccBBBBB.A===AAAAAA====ccccccc.BBBBccc',
    'ccccccccccccccc====AAAAAA===AHHHHccccccccccc',
    'ccccHHHHccccccc====AAAAAA===AHHHHccccccccccc',
    'ccccHHHHcccccccA===AAAAAA===AHHHHccccccccccc',
    '#ccc.....c.....A===IADAAI===A..............#',
    '#ccc.....cHHHH.A============A..........HHHH#',
    '#ccc.....cHHHH.A============A..........HHHH#',
    '#.BBBBBB.cHHHH.AV==========VA......ccccHHHH#',
    '#.BBBBBB.ccccccAAAAAAAA==AAAAccccc.ccccHHHH#',
    '#BBBBBBBBcccccccccccccccc..................#',
    '#BBBBBBBBcBBBBB.HHHHHH.cc.HHHHH..BBBBB.....#',
    '#BBBBBBBBcBBBBB.HHHHHH.cc.HHHHH..BBBBB.VV..#',
    '#BBBBDBBBcBBBBB.HHHHHH.cc.HHHHH..BBBBB.VV..#',
    '#cccccccccBBBBB........cc.HHHHH..BBBBB.....#',
    '#cccccccccccc..........cccccccccccc........#',
    '############################################',
  ],
  overhead: [
    '                                            ',
    ' NNN          NNNN rrrr      KKKKKKKKKKKK   ',
    '         KKK  NNNN rrrr      KKKKKKKKKKKK   ',
    '         KKK                KKKKKKKKKKKKKK  ',
    '         KKK                KKKKKKKKKKKKKK  ',
    '         KKK    ZZZZZZZ     KKKKKKKKKKKKKK  ',
    '         KKK    ZZZZZZZ                     ',
    '                ZZZZZZZ                     ',
    '                                            ',
    '                                            ',
    '  NNNN                               rrrr   ',
    '  NNNN   rrrrr                NNNNNN rrrr   ',
    '         rrrrr                       rrrr   ',
    '         rrrrr     MMMMMM            rrrr   ',
    '                   MMMMMM                   ',
    '                   MMMMMM    NNNN           ',
    '    NNNN           MMMMMM    NNNN           ',
    '                   MMMMMM                   ',
    '                                            ',
    '          rrrr                         NNNN ',
    '          rrrr                         NNNN ',
    '  KKKKKK                               NNNN ',
    '  KKKKKK                                    ',
    ' KKKKKKKK                                   ',
    ' KKKKKKKK NNNNN rrrrrr    NNNNN  rrrrr      ',
    ' KKKKKKKK NNNNN rrrrrr    NNNNN  rrrrr      ',
    '          NNNNN           NNNNN  rrrrr      ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 5, y: 26, exit: 'down', to: { areaId: 'old-quarter-hall', warpId: 'entrance' } },
    { id: 'citadel-door', x: 34, y: 6, exit: 'down', to: { areaId: 'citadel-arena', warpId: 'entrance' } },
    {
      id: 'metro-stair',
      x: 10,
      y: 7,
      exit: 'down',
      to: { areaId: 'metro-concourse', warpId: 'old-quarter-stair' },
    },
    {
      id: 'tower-door',
      x: 21,
      y: 18,
      exit: 'down',
      to: { areaId: 'old-quarter-clock-tower', warpId: 'entrance' },
    },
    {
      id: 'assembly-door',
      x: 19,
      y: 8,
      exit: 'down',
      to: { areaId: 'old-quarter-assembly-rooms', warpId: 'entrance' },
    },
  ],
  seams: [
    { edge: 'left', areaId: 'foundry-ward', offset: 0, range: [13, 18] },
    { edge: 'right', areaId: 'harvest-lane', offset: 0, range: [13, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'quarter-petitioner', x: 20, y: 10, facing: 'down' },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'quarter-bookseller', x: 38, y: 21, facing: 'left' },
    pickup(42, 28, 'dusk-orb', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 1, y: 12, text: 'Old Quarter.' },
    { kind: 'sign', id: 'hall-sign', x: 6, y: 27, text: 'Old Quarter Hall: dark tactical.' },
    { kind: 'sign', id: 'citadel-sign', x: 31, y: 8, text: 'The Citadel: arena of the High Council.' },
    { kind: 'sign', id: 'clock-sign', x: 25, y: 18, text: 'Clock tower.' },
    { kind: 'item', id: 'grapple-crate', x: 20, y: 19, itemId: 'grapple-line' },
    { kind: 'sign', id: 'metro-sign', x: 11, y: 8, text: 'Metro: Old Quarter stop.' },
    {
      kind: 'sign',
      id: 'assembly-sign',
      x: 17,
      y: 9,
      text: 'The Assembly sits under the clock tower. Speaker: Lenora Fisk.',
    },
    {
      kind: 'sign',
      id: 'tower-yard-sign',
      x: 18,
      y: 13,
      text: 'Tower yard. The broadcast horn hangs above.',
    },
    { kind: 'npc', id: 'clock-keeper', x: 23, y: 19, facing: 'down' },
    { kind: 'npc', id: 'assembly-scribe', x: 24, y: 9, facing: 'down' },
    { kind: 'npc', id: 'quarter-elder', x: 10, y: 17, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'metro-sentry', x: 8, y: 9, facing: 'up' },
    { kind: 'npc', id: 'quarter-guide', x: 3, y: 15, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'quarter-board-player', x: 41, y: 13, facing: 'left', wander: { radius: 1 } },
  ],
  spawn: { x: 22, y: 20, facing: 'down' },
});

/** The mending house (red roof) and the store (blue roof): track WD-iron-capital, `content/_lib/services.ts`. */
export const AREA = withServices(TOWN, { care: { x: 4, y: 3 }, store: { x: 30, y: 18 } });
