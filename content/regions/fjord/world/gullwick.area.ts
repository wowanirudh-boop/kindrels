/**
 * Gullwick (track ENTRY-fjord; laid out again by track TOWNLIFE-fjord): the gate village where
 * the hub's arch comes out. A cove hamlet: the village sits on a shelf above a little cove, its
 * net sheds stand on stilts over the water and Gull Rock rises in the middle of it. The lane runs
 * east from the arch past the mending house and the bake-house, then the cliff stair climbs to
 * the high road along the cliff top, past the gull post's brick loft, and on into Harrowhaven.
 * Landmarks: Gull Rock, the gull loft (the gull post: letters by wing while the ferry is down),
 * the stilt sheds. No hall and no wild grass.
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
  id: 'gullwick',
  regionId: 'fjord',
  kind: 'town',
  name: 'Gullwick',
  climate: 'coast',
  // Tarred grey-blue sod roofs: a fisher's village.
  legend: fjordTownLegend(0x3a5a7a),
  ground: [
    '##############################',
    '######################7777####',
    '###.....##............7777...#',
    '#.111111..............7D77...#',
    '#.111111........._____________',
    '#.111111........._____________',
    '#.115111....._____.HHHH......#',
    '#............_.....HHHH.HHHH.#',
    'g_____________.....HHHH.HHHH.#',
    '#..HHHHH0._...33333.....HHHH.#',
    '#..HHHHH.._...33333..........#',
    '#..HHDHH.._...33333.FF.FF.FF.#',
    '#........._...33533..........#',
    '#~~~~~~~........---------...~#',
    '#~~---------------......-~~~~#',
    '#~~6666~~~~-~~~~~~~~~~~~-~~~~#',
    '#~~6666~~~~-6666~~~~~~~6666~~#',
    '#~~~~~~~~~~~6666~~~###~6666~~#',
    '#~~~~~~~~~~~~~~~~~#####~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~###~~~~~~~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '##############################',
  ],
  overhead: [
    '                              ',
    '                      rrrr    ',
    '                      rrrr    ',
    '  222222                      ',
    '  222222                      ',
    '  222222                      ',
    '                   rrrr       ',
    '                   rrrr rrrr  ',
    '                        rrrr  ',
    '   rrrrr      44444           ',
    '   rrrrr      44444           ',
    '              44444           ',
    '                              ',
    '                              ',
    '                              ',
    '   rrrr                       ',
    '            rrrr       rrrr   ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
  ],
  warps: [
    { id: 'hub-gate', x: 0, y: 8, to: { areaId: 'campus', warpId: 'fjord-arch' }, exit: 'right' },
    door('mending-door', 4, 6, 'gullwick-mending-house'),
    door('store-door', 16, 12, 'gullwick-store'),
    door('loft-door', 23, 3, 'gullwick-loft'),
    door('bakehouse-door', 5, 11, 'gullwick-bakehouse'),
  ],
  seams: [{ edge: 'right', areaId: 'harrowhaven', offset: 0, range: [4, 6] }],
  gates: [{ id: 'to-hub', x: 0, y: 8, to: { areaId: 'campus', warpId: 'fjord-arch' }, leadsTo: 'hub' }],
  objects: [
    // The greeter waits by the gate and runs the region intro.
    { kind: 'npc', id: 'gate-greeter', x: 2, y: 7, facing: 'left' },
    { kind: 'sign', id: 'town-sign', x: 1, y: 9, text: 'Gullwick. Gate village of the Fjord Isles.' },
    {
      kind: 'sign',
      id: 'road-sign',
      x: 28,
      y: 6,
      text: 'East along the cliff road: Harrowhaven, the harbour town. The first hall is there.',
    },
    {
      kind: 'sign',
      id: 'mending-house-sign',
      x: 5,
      y: 7,
      text: 'Gullwick mending house. Free rest for every Kindrel.',
    },
    { kind: 'sign', id: 'store-house-sign', x: 17, y: 13, text: 'Gullwick store. Orbs, salves and charms.' },
    {
      kind: 'sign',
      id: 'loft-sign',
      x: 26,
      y: 3,
      text: 'The gull post. Letters by wing while the ferry is down.',
    },
    {
      kind: 'sign',
      id: 'rock-sign',
      x: 18,
      y: 13,
      text: 'Gull Rock. Nesting season: keep your Kindrels on the boardwalk.',
    },
    // Villagers.
    { kind: 'npc', id: 'net-mender', x: 9, y: 14, facing: 'down' },
    { kind: 'npc', id: 'ferry-runner', x: 18, y: 7, facing: 'down' },
    { kind: 'npc', id: 'old-skipper', x: 26, y: 12, facing: 'down' },
    { kind: 'npc', id: 'gull-watcher', x: 28, y: 2, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'trail-warden', x: 27, y: 6, facing: 'left' },
    { kind: 'npc', id: 'baker', x: 9, y: 10, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'pier-child', x: 14, y: 14, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'gran-hilde', x: 7, y: 12, facing: 'down' },
    { kind: 'npc', id: 'nurse-dagny', x: 8, y: 13, facing: 'up' },
    { kind: 'npc', id: 'coach-ingrid', x: 12, y: 7, facing: 'down' },
    pickup(1, 12, 'mending-salve', { hidden: true }),
  ],
  spawn: { x: 1, y: 8, facing: 'right' },
});
