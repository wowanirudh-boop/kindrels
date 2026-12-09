/**
 * Beaconholm (track R4; laid out again by track TOWNLIFE-fjord): the lighthouse town on its
 * headland. The Cliff Walk comes in over the cliff lip on the west onto the lower terrace, with
 * Smith Ketil's brick forge, the metal hall and the mending house. A switchback road climbs the
 * headland to the keeper's yard and the lighthouse on the point; the lamp room is open, its four
 * perches empty. A stair drops south to the boat sheds and the harbour, where the cave stair goes
 * down to the sea caves and the boat channel opens onto Kelp Sound.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { fjordTownLegend } from './legend';

const door = (id: string, x: number, y: number, areaId: string) => ({
  id,
  x,
  y,
  to: { areaId, warpId: 'entrance' },
  exit: 'down' as const,
});

export const AREA = defineArea({
  id: 'beaconholm',
  regionId: 'fjord',
  kind: 'town',
  name: 'Beaconholm',
  climate: 'coast',
  // Slate roofs on the windy headland.
  legend: fjordTownLegend(0x5a5a66),
  ground: [
    '########################################',
    '#...................HHHH.......YYYY..~~~',
    '#...................HHHH.......YYYY..~~~',
    '#.........LLLLLLLLL.HHHH.______YYYY..~~~',
    '#.........LLLLLLLLL......______YYYY..~~~',
    '#.........LLLLLLLLL......__....YYYY..~~~',
    '#..7777770LLLLLLLLL......__....YDYY..~~~',
    '#..777777.LLLLDLLLL________...eeeeee.~~~',
    '#..777777....._....________...eeeeee.~~~',
    '#..77D777....._....__....._33333.....~~~',
    '^^^.._........_....__....._33333.HHHH~~~',
    '^^^__________________....._33333.HHHH~~~',
    '^^^__________________....._33533.HHHH~~~',
    '^^^...._...........__....._____......~~~',
    '#....111111........__................~~~',
    '#....111111.HHHHH..__.HHHHHH.........~~~',
    '#....111111.HHHHH..__.HHHHHH.........~~~',
    '#....115111.HHHHH..__.HHHHHH.........~~~',
    '#....##.______________________.......~~~',
    '#....##u______________________.......~~~',
    '#.....#=======================.......~~~',
    '#######~~~=~~~~~~~~~~~~~~~~~=~#######~~~',
    '#######~~~=~~~~~~~~~~~~~~~~~=~#######~~~',
    '#######~~~=~~~~~~~~~~~~~~~~~=~~~~~~~~~~~',
    '#######~~~=~~~~~~~~~~~~~~~~~=~~~~~~~~~~~',
    '#######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '#######~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '##################~~~~~~~~~#############',
  ],
  overhead: [
    '                                        ',
    '                    rrrr                ',
    '                    rrrr                ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   rrrrrr                               ',
    '   rrrrrr                               ',
    '   rrrrrr                               ',
    '                           44444        ',
    '                           44444 rrrr   ',
    '                           44444 rrrr   ',
    '                                        ',
    '                                        ',
    '     222222                             ',
    '     222222 rrrrr     rrrrrr            ',
    '     222222 rrrrr     rrrrrr            ',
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
    { id: 'hall-door', x: 14, y: 7, to: { areaId: 'beaconholm-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'cave-stair', x: 7, y: 19, to: { areaId: 'sea-caves', warpId: 'beaconholm-stair' }, exit: 'down' },
    door('mending-door', 7, 17, 'beaconholm-mending-house'),
    door('store-door', 29, 12, 'beaconholm-store'),
    door('smithy-door', 5, 9, 'beaconholm-smithy'),
    door('lighthouse-door', 32, 6, 'beaconholm-lighthouse'),
  ],
  seams: [
    { edge: 'left', areaId: 'cliff-walk', offset: 2, range: [10, 14] },
    { edge: 'down', areaId: 'kelp-sound', offset: 12, range: [18, 27] },
  ],
  objects: [
    { kind: 'item', id: 'keeper-lantern', x: 34, y: 8, itemId: 'glow-lantern' },
    { kind: 'npc', id: 'lighthouse-keeper', x: 31, y: 8, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 4, y: 13, text: 'Beaconholm. The light has never gone out.' },
    { kind: 'sign', id: 'hall-sign', x: 15, y: 8, text: 'Beaconholm Hall: metal.' },
    {
      kind: 'sign',
      id: 'stair-sign',
      x: 11,
      y: 14,
      text: 'Sea caves: the stair is below the boat sheds, west.',
    },
    {
      kind: 'sign',
      id: 'mending-house-sign',
      x: 8,
      y: 18,
      text: 'Beaconholm mending house. Free rest for every Kindrel.',
    },
    {
      kind: 'sign',
      id: 'store-house-sign',
      x: 30,
      y: 13,
      text: 'Beaconholm store. Orbs, salves and charms.',
    },
    { kind: 'sign', id: 'switchback-sign', x: 21, y: 9, text: 'Up: the lighthouse. Down: the boat sheds.' },
    { kind: 'npc', id: 'shed-hand', x: 21, y: 19, facing: 'down' },
    { kind: 'npc', id: 'miner-wife', x: 2, y: 8, facing: 'right' },
    { kind: 'npc', id: 'leaflet-reader', x: 22, y: 11, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'fog-watcher', x: 36, y: 8, facing: 'right' },
    { kind: 'npc', id: 'net-hauler', x: 24, y: 20, facing: 'down' },
    { kind: 'npc', id: 'smith', x: 4, y: 10, facing: 'up' },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'oil-seller-gerd', x: 27, y: 8, facing: 'down' },
    pickup(36, 2, 'keen-orb', { hidden: true }),
  ],
  spawn: { x: 3, y: 11, facing: 'right' },
});
