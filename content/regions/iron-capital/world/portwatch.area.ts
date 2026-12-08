/**
 * Portwatch (world-regions draft §9; reworked by track TOWNLIFE-iron-capital): a harbour crescent.
 * The bay fills the west (the skiff comes in from Tideway Cut and ties up at the landing stage).
 * The breakwater runs out north-west to the lighthouse, which keeps the Glow Lantern; the
 * netmender's pier with its net racks juts west below it. To the south, the Iron Fleet's berth: one
 * long pier fenced on both sides, grey hulls moored along it. Warehouses line the quay, the
 * harbour office stands mid-waterfront, and the streets climb east in a crescent, past the houses,
 * the mending house and the store, to the paved terrace and the hall on the high ground.
 */
import type { Legend } from '../../../../src/contracts/area';
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

/** The region legend plus the harbour's own piers, hulls, nets and roofs. */
const PORTWATCH_LEGEND: Legend = {
  ...IRON_CAPITAL_LEGEND,
  c: { tile: 'pier', color: 0x9a7a52 },
  E: { tile: 'house', flags: ['SOLID'], color: 0xc8b89a },
  I: { tile: 'lighthouse', flags: ['SOLID'], color: 0xe8e4d8 },
  W: { tile: 'house-wall', flags: ['SOLID'], color: 0x8a7a64 },
  V: { tile: 'brick-building', flags: ['SOLID'], color: 0x5a6a7a },
  H: { tile: 'stone-block', flags: ['SOLID'], color: 0x5e646c },
  F: { tile: 'fence', flags: ['SOLID'], color: 0x6a5a48 },
  N: { tile: 'fence', flags: ['SOLID'], color: 0xa08a5a },
  // Roofs: rust on the warehouses, slate on the harbour office, teal on the hall.
  M: { tile: 'roof', color: 0x8a4a32 },
  Y: { tile: 'roof', color: 0x3e4a5a },
  Z: { tile: 'roof', color: 0x3a6a6a },
};

const TOWN = defineArea({
  id: 'portwatch',
  regionId: 'iron-capital',
  kind: 'town',
  name: 'Portwatch',
  climate: 'coast',
  legend: PORTWATCH_LEGEND,
  ground: [
    '############################################',
    '#wEIEwwwwwq..........___........===........#',
    '#wEDEwwwwwqqq.........___........==..BBBBB.#',
    '#wqqqqqqqqqqqq.........___.......===.BBBBB.#',
    '#wqqqqqqqqqqqqq...WWWWWW__.......===.BBBBB.#',
    '#wwwwwwwwwwwwqqq..WWWWWW___.......==.......#',
    '#wwwwwwwwwwwwwqqq.WWWWWW.__.......===..EEE.#',
    '#wwwwwwwwwwwwwwqqq_________.......===..EEE.#',
    '#wwwwwNNNcNNccccqq.......__________==......#',
    '#wwwwcccccccccccqqq.VVVVV.__.EEEEE.==......#',
    '#wwwwwwwwwwwwwwwqqq.VVVVV.__.EEEEE.========#',
    '#wwwwwwwwwwwwwwwwqq.VVVVV.__.EEEEE.===BBBBB#',
    'wwwwwwwwwwwwwwwwwqqqVVDVV.___EE....===BBBBB#',
    'wwwwwwwwwwwwwwwwwCq__________......===BBBBB#',
    'wwwwwwwwwwwwwwwwwqqq......__BBBB...===BBBBB#',
    'wwwwwwwwwwcccccccqqq......__BBBB...===BBBBB#',
    'wwwwwwwwwwwwwwwwwqqq......__BBBB...===BBDBB#',
    'wwwwwwwwwwwwwwwwwqqqWWWWWW___......========#',
    'wwwwwwwwwwwwwwwwwqqqWWWWWW__________=======#',
    '#wwwwwwwwwwwwwwwwCq.WWWWWW__.......========#',
    '#wHHHHHHHHHwwwwwqqq.......__.......==......#',
    '#wHHHHHHHHHwwwwwqqq.......__.......==..EEE.#',
    '#FFFFFFFFFFFFFFqqq__________.......==..EEE.#',
    '#cccccccccccccccqq.......__________==......#',
    '#FFFFFFFFFFFFFFqq.WWWWWW.__.EEEEEE===......#',
    '#wHHHHHwHHHHHqqq..WWWWWW___.EEEEEE==.BBBB..#',
    '#wHHHHHwHHHHHqq...WWWWWW__..EEEEEE==.BuBB..#',
    '#wwwwwwwwwqqqq.........___.......===.......#',
    '#qqqqqqqqqqqq.........___........==........#',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '  r r                                       ',
    '                                     rrrrr  ',
    '                                     rrrrr  ',
    '                  MMMMMM                    ',
    '                  MMMMMM                    ',
    '                                       rrr  ',
    '                                            ',
    '                                            ',
    '                    YYYYY    rrrrr          ',
    '                    YYYYY    rrrrr          ',
    '                    YYYYY    rr       ZZZZZ ',
    '                                      ZZZZZ ',
    '                                      ZZZZZ ',
    '                            rrrr      ZZZZZ ',
    '                            rrrr      ZZZZZ ',
    '                                            ',
    '                    MMMMMM                  ',
    '                    MMMMMM                  ',
    '                                            ',
    '                                            ',
    '                                       rrr  ',
    '                                            ',
    '                                            ',
    '                  MMMMMM    rrrrrr          ',
    '                  MMMMMM    rrrrrr   rrrr   ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    {
      id: 'lighthouse-door',
      x: 3,
      y: 2,
      exit: 'down',
      to: { areaId: 'portwatch-lighthouse', warpId: 'entrance' },
    },
    {
      id: 'office-door',
      x: 22,
      y: 12,
      exit: 'down',
      to: { areaId: 'portwatch-harbour-office', warpId: 'entrance' },
    },
    { id: 'hall-door', x: 40, y: 16, exit: 'down', to: { areaId: 'portwatch-hall', warpId: 'entrance' } },
    {
      id: 'metro-stair',
      x: 38,
      y: 26,
      exit: 'down',
      to: { areaId: 'metro-concourse', warpId: 'portwatch-stair' },
    },
  ],
  seams: [{ edge: 'left', areaId: 'tideway-cut', offset: 0, range: [12, 19] }],
  objects: [
    // Netmender Ola at the end of her pier, looking out where her boy rows to watch the fleet.
    { kind: 'npc', id: 'portwatch-netmender', x: 5, y: 9, facing: 'left' },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'portwatch-fishwife', x: 19, y: 14, facing: 'left' },
    // Tucked in the gap between the net racks.
    pickup(9, 8, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 20, y: 15, text: 'Portwatch.' },
    { kind: 'sign', id: 'hall-sign', x: 39, y: 17, text: 'Portwatch Hall: doubles.' },
    { kind: 'sign', id: 'lighthouse-sign', x: 4, y: 3, text: 'Lighthouse.' },
    { kind: 'item', id: 'lantern-crate', x: 2, y: 3, itemId: 'glow-lantern' },
    { kind: 'sign', id: 'metro-sign', x: 39, y: 27, text: 'Metro: Portwatch stop.' },
    { kind: 'sign', id: 'pier-sign', x: 15, y: 22, text: 'Fleet pier. Ministry crew only past the fence.' },
    { kind: 'sign', id: 'office-sign', x: 23, y: 13, text: 'Harbour office. Every ship files its course.' },
    { kind: 'npc', id: 'harbour-pilot', x: 10, y: 15, facing: 'left' },
    { kind: 'npc', id: 'portwatch-dockhand', x: 1, y: 23, facing: 'right' },
    { kind: 'npc', id: 'portwatch-kid', x: 33, y: 15, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'portwatch-net-mender', x: 13, y: 8, facing: 'down' },
    { kind: 'npc', id: 'portwatch-lamp-keeper', x: 6, y: 4, facing: 'up' },
    { kind: 'npc', id: 'portwatch-sailor', x: 21, y: 21, facing: 'left', wander: { radius: 2 } },
  ],
  spawn: { x: 22, y: 16, facing: 'down' },
});

/** The mending house (red roof) on the upper crescent and the store (blue roof) on the lower: `content/_lib/services.ts`. */
export const AREA = withServices(TOWN, { care: { x: 28, y: 3 }, store: { x: 28, y: 19 } });
