/**
 * Canal Ward (world-regions draft §9): the capital's canal district, islands and canals.
 *
 * Track TOWNLIFE-iron-capital: three cuts split the ward into four islands joined by quay
 * bridges. The Cross Cut runs west to east under the north bank quay; the East Cut runs down
 * from under the city to the basin, with Lock Nine at its foot; the Mill Cut drops from the Cross
 * Cut to the basin. The north island takes the avenue from the Foundry Ward (Avenue Bridge south,
 * the promenade stepping up east to the Hall Bridge), the metro kiosk and the mending house; the
 * south-west island holds the store, the boat shed and the skiff jetty on the basin quay; the
 * centre island holds the lock house and the west quay of Lock Nine; the east island, past the
 * pylons, holds Canal Hall at its foot by the basin. The open basin along the south leads out to
 * Tideway Cut and the port. Every door, person and sign is reached on foot, over the bridges.
 */
import type { Legend } from '../../../../src/contracts/area';
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

/** The ward's own tiles: the canal houses and their teal roofs, the lock gates, the pylons. */
const CANAL_LEGEND: Legend = {
  ...IRON_CAPITAL_LEGEND,
  H: { tile: 'house', flags: ['SOLID'], color: 0xb8a890 },
  t: { tile: 'roof', color: 0x3a6a72 },
  Z: { tile: 'sluice-weir', flags: ['SOLID'], color: 0x6a5a48 },
  M: { tile: 'machinery', flags: ['SOLID'], color: 0x5a5a62 },
  I: { tile: 'pillar', flags: ['SOLID'], color: 0x7a7e86 },
  V: { tile: 'flowerbed', flags: ['SOLID'], color: 0x6aa050 },
};

const TOWN = defineArea({
  id: 'canal-ward',
  regionId: 'iron-capital',
  kind: 'town',
  name: 'Canal Ward',
  climate: 'coast',
  legend: CANAL_LEGEND,
  ground: [
    '##################_______###################',
    '#............HHHHH_______HHHHH.wwq.........#',
    '#.BBB........HHHHH._____.HHHHH.wwq..HHHHH..#',
    '#.BuB........HHHHH._____.HHHHH.wwq..HHHHH..#',
    '#............HHHHH._____.......wwq..HHHHH..#',
    '#.................._____.HHHH..wwq.........#',
    '#......HHHH........_____.HHHH..wwq.I.....I.#',
    '#......HHHH........____________qqq.........#',
    '#..................____________qqq.........#',
    '#_______________________.......wwq.........#',
    '#_______________________.......wwq.........#',
    '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqwwq..VV.....#',
    '#wwwwqqqwwwwwwwwwwwwqqqwwwwwwwwwwq.I.....I.#',
    '#wwwwqqqwwwwwwwwwwwwqqqwwwwwwwwwwq.........#',
    '#qqqqqqqqqqqqqqwwqqqqqqqqqqqqqqwwqq........#',
    '#..............ww............qqZZqq.BBBBBBB#',
    '#.......HHHHHH.ww.V......HHHHqMwwMq.BBBBBBB#',
    '#.......HHHHHH.ww.V......HHHHqqwwqq.BBBBBBB#',
    '#.......HHHHHH.qq........HDHHqqwwqq.BBBBBBB#',
    '#.......HHHDHH.ww............qqwwqq.BBBDBBB#',
    '#..............ww............qqqqqq..=====.#',
    '#qqqqqqqqqqqqqqwwqqqqqqqqqqqqqqwwqqqqqqqqqq#',
    '#qqqqqqqqqqwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwqq#',
    '#.BBBBBB..qwwwwwwwwwwwwwwwwwwwwwwwwqqqqqqqq#',
    '#.BBBBBB..qwwwwwwwwwwwwwwwwwwwwwwwwqBBBB..q#',
    '#.BBBBBB..qwwwwwwwwwwwwwwwwwwwwwwwwqBBBB..q#',
    '#.........qwwwwwwwwwwwwwwwwwwwwwwwwq....OOq#',
    '#..OO.C...qwwwwwwwwwwwwwwwwwwwwwwwwq......q#',
    '#qqqqqqqqqqwwwwwwwwwwwwwwwwwwwwwwwwqqqqqqqq#',
    '##############wwwwwwwwwwwwwwwww#############',
  ],
  overhead: [
    '                                            ',
    '             ttttt       ttttt              ',
    '  rrr        ttttt       ttttt      ttttt   ',
    '             ttttt                  ttttt   ',
    '                                            ',
    '                         tttt               ',
    '       tttt                                 ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                    rrrrrrr ',
    '        tttttt           tttt       rrrrrrr ',
    '        tttttt           tttt       rrrrrrr ',
    '        tttttt                      rrrrrrr ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 39, y: 19, exit: 'down', to: { areaId: 'canal-hall', warpId: 'entrance' } },
    { id: 'metro-stair', x: 3, y: 3, exit: 'down', to: { areaId: 'metro-concourse', warpId: 'canal-stair' } },
    {
      id: 'lock-house-door',
      x: 26,
      y: 18,
      exit: 'down',
      to: { areaId: 'canal-ward-lock-house', warpId: 'entrance' },
    },
    {
      id: 'boat-shed-door',
      x: 11,
      y: 19,
      exit: 'down',
      to: { areaId: 'canal-ward-boat-shed', warpId: 'entrance' },
    },
  ],
  seams: [
    { edge: 'up', areaId: 'foundry-ward', offset: 0, range: [18, 25] },
    { edge: 'down', areaId: 'tideway-cut', offset: 0, range: [14, 31] },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'wharf-sign',
      x: 8,
      y: 26,
      text: 'Bonded wharf. Night barges load here for Portwatch.',
    },
    { kind: 'sign', id: 'mole-sign', x: 37, y: 27, text: 'East mole. Ministry stores. No mooring.' },
    { kind: 'npc', id: 'canal-inspector', x: 31, y: 20, facing: 'left' },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'canal-tinker', x: 40, y: 8, facing: 'left' },
    pickup(34, 20, 'deep-salve', { hidden: true }),
    {
      kind: 'sign',
      id: 'town-sign',
      x: 18,
      y: 5,
      text: 'Canal Ward. Canal Hall: the east island, over the Hall Bridge.',
    },
    { kind: 'sign', id: 'hall-sign', x: 36, y: 20, text: 'Canal Hall: electric.' },
    { kind: 'sign', id: 'dock-sign', x: 13, y: 20, text: 'Dock: skiffs for the basin.' },
    { kind: 'item', id: 'skiff-crate', x: 8, y: 21, itemId: 'reed-skiff' },
    { kind: 'npc', id: 'dockmaster', x: 7, y: 21, facing: 'right' },
    { kind: 'npc', id: 'canal-lockkeeper', x: 30, y: 18, facing: 'right' },
    { kind: 'sign', id: 'lock-sign', x: 29, y: 15, text: 'Lock Nine: the basin lock. Mind the step.' },
    { kind: 'npc', id: 'canal-lineman', x: 38, y: 10, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'canal-kid', x: 4, y: 7, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'canal-ferry-hand', x: 23, y: 11, facing: 'left' },
    { kind: 'npc', id: 'canal-angler', x: 24, y: 21, facing: 'down', wander: { radius: 2 } },
  ],
  habitats: [{ habitatId: 'canal-basin', rect: [11, 22, 24, 7] }],
  spawn: { x: 21, y: 10, facing: 'down' },
});

/** The mending house (red roof) on the north island and the store (blue roof) on the south-west island. */
export const AREA = withServices(TOWN, { care: { x: 8, y: 1 }, store: { x: 2, y: 16 } });
