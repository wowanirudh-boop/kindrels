/**
 * Timberfall (world-regions draft §9; track TOWNLIFE-iron-capital): a clearing town on a river in
 * the logging forest. The river runs north to south through the middle, crossed by the north
 * bridge, the two-wide main bridge and a plank footbridge below the mill. The sawmill stands on
 * the west bank with its mill race, weir and wheel; timber houses sit in clearings among the
 * pines, joined by needle-litter paths. The sawmill road comes in from the west by the forester's
 * lodge; the fire hall stands down in the south-east by the charcoal kilns, at the end of a path
 * that bends along the east bank. Everything is reachable over the bridges, without swimming.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

/** Timberfall's own ground: clearings, the river and its bridges, timber houses, mill and kilns. */
const LEGEND = {
  ...IRON_CAPITAL_LEGEND,
  c: { tile: 'forest-floor', color: 0x7a6a48 },
  '~': { tile: 'river', flags: ['WATER'], color: 0x3f7a9a },
  b: { tile: 'bridge', color: 0x8a6a44 },
  J: { tile: 'planks', color: 0xa07a4a },
  H: { tile: 'house', flags: ['SOLID'], color: 0x8a5a34 },
  Q: { tile: 'roof', color: 0x5a3a2a },
  U: { tile: 'roof', color: 0x4a5a48 },
  M: { tile: 'machinery', flags: ['SOLID'], color: 0x5a5a62 },
  Y: { tile: 'mill-wheel', flags: ['SOLID'], color: 0x7a5a3a },
  Z: { tile: 'sluice-weir', flags: ['SOLID'], color: 0x6a6a60 },
  F: { tile: 'fence', flags: ['SOLID'], color: 0x7a5030 },
  E: { tile: 'stone-block', flags: ['SOLID'], color: 0x6a625a },
  K: { tile: 'brazier', flags: ['SOLID'], color: 0xc0603a },
} as const;

const TOWN = defineArea({
  id: 'timberfall',
  regionId: 'iron-capital',
  kind: 'town',
  name: 'Timberfall',
  climate: 'forest',
  legend: LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTT',
    'TTcccccccccccccTccccTHHHHTT~~~cccccccccccccT',
    'TTcccccccccHHHcTccccTHHHHTT~~~cccccccccHHHHT',
    'TTcTcccccccHHHcTcccccccccTTbbbcccccccccHHHHT',
    'TTcccccccccHHHcTcccccccccppbbbppppppcccHHHHT',
    'TTcccccccccccccTcccccccccpT~~~pccccccccccccT',
    'TTccppppccccpccTTpTTTTTTTpT~~~ppcccccccccccT',
    'TTccpccpccccppppTppppppppp~~~TcpccTccccccTcT',
    'TTccpcccTccccccTTTTTTTTTTT~~~TcpccccHHHHHccT',
    'TTTTpTTTTHHHcccccHHHHccTcT~~~TcpccccHHHHHccT',
    'TcccpcccTHHHccTccHHHHccccT~~~TcpccccHHHHHccT',
    'pcccpcccTccccccccHHHHcccc~~~TccpcccccccccccT',
    'pccccpppppppcccccccccTccc~~~TccpcTcccccccTcT',
    'pccccpccTccpcccccccccccccbbbppppccccccTccccT',
    'ppppppccTccppppppppppppppbbbTccpcccccccccccT',
    'pcccccccTccccccpccccccccc~~~TccpcEEcEEcEEcLT',
    'pcTccccTTccccccpccccccccc~~~TccpcEEcEEcEEccT',
    'pcccccccTTTTTTTpTTTTTTTTT~~~TcTpcKccKccKcccT',
    'TccpcccccccccTcpppppcccc~~~~TccpcccccccccccT',
    'TTTpTTTTcccccccHHHHHHHHH~Z~~~ccpcccccccccLcT',
    'TccpccccccFFFccHHHHHHHHH~Z~~~ccpccccBBBBBBcT',
    'TcHHHHHccccccccHHHHHHHHHYZ~~~TcpccccBBBBBBcT',
    'TcHHHHHcccFFFccHHHHHHHHH~Z~~~ccpccBBBBBBBBcT',
    'TcHHHHHccccccccHMHDHHHHH~Z~~~ccpccBBBBBBBBcT',
    'TcHHDHHccccccccccccpcccc~~~~~~cpccBBBDBBBBcT',
    'TTccccccccccTccccccppppppppJJJppppppppcccccT',
    'TcccccccccccccccccccFFFcTTT~~~cccccccccccccT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTT~~~TTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                     QQQQ                   ',
    '           QQQ                         QQQQ ',
    '           QQQ                         QQQQ ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                    QQQQQ   ',
    '         QQQ     QQQQ               QQQQQ   ',
    '                 QQQQ                       ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '               UUUUUUUUU                    ',
    '               UUUUUUUUU            rrrrrr  ',
    '  QQQQQ        UUUUUUUUU            rrrrrr  ',
    '  QQQQQ        UUUUUUUUU          rrrrrrrr  ',
    '  QQQQQ                           rrrrrrrr  ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 37, y: 25, exit: 'down', to: { areaId: 'timberfall-hall', warpId: 'entrance' } },
    {
      id: 'sawmill-door',
      x: 18,
      y: 24,
      exit: 'down',
      to: { areaId: 'timberfall-sawmill', warpId: 'entrance' },
    },
    { id: 'lodge-door', x: 4, y: 25, exit: 'down', to: { areaId: 'timberfall-lodge', warpId: 'entrance' } },
  ],
  seams: [{ edge: 'left', areaId: 'sawmill-trail', offset: 8, range: [12, 19] }],
  objects: [
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'timberfall-kiln-hand', x: 40, y: 19, facing: 'left' },
    pickup(1, 27, 'canopy-orb', { qty: 2 }),
    { kind: 'sign', id: 'town-sign', x: 2, y: 14, text: 'Timberfall.' },
    { kind: 'sign', id: 'hall-sign', x: 38, y: 26, text: 'Timberfall Hall: fire endurance.' },
    { kind: 'sign', id: 'kiln-sign', x: 35, y: 18, text: 'Charcoal kilns: the hall fires start here.' },
    { kind: 'sign', id: 'sawmill-sign', x: 20, y: 25, text: 'Sawmill: logs in, planks out.' },
    {
      kind: 'sign',
      id: 'bridge-sign',
      x: 24,
      y: 16,
      text: 'Main bridge. Cut from one pine. Carts in single file, Kindrels any way they like.',
    },
    { kind: 'npc', id: 'kiln-stoker', x: 37, y: 19, facing: 'left' },
    { kind: 'npc', id: 'timberfall-sawyer', x: 22, y: 25, facing: 'up' },
    { kind: 'npc', id: 'timberfall-forester', x: 6, y: 26, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'timberfall-charcoal-burner', x: 36, y: 14, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'timberfall-ranger', x: 3, y: 12, facing: 'right' },
    { kind: 'npc', id: 'timberfall-woodcarver', x: 13, y: 14, facing: 'down', wander: { radius: 2 } },
  ],
  spawn: { x: 12, y: 15, facing: 'down' },
});

/** The mending house (red roof) in the north-west clearing; the store (blue roof) past the north bridge. */
export const AREA = withServices(TOWN, { care: { x: 5, y: 3 }, store: { x: 32, y: 2 } });
