/**
 * Wayhearth (track ENTRY-first-wilds): the gate village where the hub's First Wilds arch opens.
 * A small, friendly badlands village with no hall and no wild grass: a mending house (red roof)
 * a few steps from the gate, a store (blue roof), a hot spring and people who say where to go. The road runs east into Emberroot, the first hall
 * town. The region intro plays here once, on first entry (`world/scripts.ts`).
 * Track TOWNLIFE-first-wilds: daub houses, steam vents round the spring, and the bathhouse south
 * of the road, which can be entered; the spring keeper's quest starts here (`world/quests.ts`).
 */

import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'wayhearth',
  regionId: 'first-wilds',
  kind: 'town',
  name: 'Wayhearth',
  climate: 'hot',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'llllllllllllllllllllllllllllllllllllllll',
    'lllbblbbblbbbblbbbbbbblbbblbbbblbbbblbll',
    'lbbbbbbbbbbUUUUUUUbbbbbbbbbbbbUUUUUbbbll',
    'llbbbbbbbbbUUUUUUUbbbbbbbbbbbbUUUUUbbbbl',
    'lbbbbbbbbbbUUUUUUUbbbbbbTbbbbbUUUUUbbbbl',
    'lbbUUUUUbbbUUUUUUUbbbbbbbbbbbbUUUUUbbbll',
    'lbbUUUUUbbbUUUUUUUbPPPPPPPPbbbbbbbbbbbbl',
    'llbUUUUUbbbUUUUUUUbPPPPPPPPbbbbbbbbbbbbl',
    'lbbbbbbbbbbbbbbbbbbPPPvPPPPbbbbbbbbbbbll',
    'lbzbbbbbbbbbbbbbbbbPPPPPPPPbbbbbbbbbTbbl',
    'lbbbbbbbbbbbbbbbbbbPPPPPPPPbbbbbbbbbbbbl',
    'l_______________________________________',
    'g_______________________________________',
    'l_______________________________________',
    'lbbbbbbbbbbbbbbbbbbbbb_bbbbbbbbbbbbbbbbl',
    'lbzbbbbbbbbbbbbbbbbbbb_bbbbbbbbbbbbbbbbl',
    'lbbUUUUUUbbbbbbbbbb&~~~~~&bbUUUUUUbbbbbl',
    'llbUUUUUUbbbUUUUUUbb~~~~~bbbUUUUUUbbbbbl',
    'lbbUUUUUUbbbUUUUUUbb~~~~~&bbUUUUUUbbbbll',
    'lbbUUUUUUbbbUUUUUUbbbbbbbbbbUUUUUUbbbbbl',
    'lbbUUUUUUbbbUUDUUUbbbbbbbbbbUUUUUUMMMMbl',
    'llbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbMMMMbl',
    'lbbbbbbbbbvbbbbbbbbbbbbbbbbbbQQQQQMMMMll',
    'lbbbbbbbbbbbbbbbbbbbbbbbbvbbbbbbbbbbbbbl',
    'llbblbbblbbblbbbblbbblbbbbblbblbbbblbbll',
    'llllllllllllllllllllllllllllllllllllllll',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '           rrrrrrr            rrrrr     ',
    '           rrrrrrr            rrrrr     ',
    '           rrrrrrr            rrrrr     ',
    '   rrrrr   rrrrrrr                      ',
    '   rrrrr   rrrrrrr                      ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   rrrrrr                   rrrrrr      ',
    '   rrrrrr   rrrrrr          rrrrrr      ',
    '   rrrrrr   rrrrrr          rrrrrr      ',
    '   rrrrrr   rrrrrr          rrrrrr      ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hub-gate', x: 0, y: 12, to: { areaId: 'campus', warpId: 'first-wilds-arch' }, exit: 'right' },
    {
      id: 'bath-door',
      x: 14,
      y: 20,
      to: { areaId: 'wayhearth-bathhouse', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [{ edge: 'right', areaId: 'emberroot', offset: 4, range: [11, 14] }],
  gates: [
    { id: 'to-hub', x: 0, y: 12, to: { areaId: 'campus', warpId: 'first-wilds-arch' }, leadsTo: 'hub' },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'town-sign',
      x: 2,
      y: 10,
      text: 'Wayhearth, gate of the First Wilds. Emberroot is east along the road.',
    },
    {
      kind: 'sign',
      id: 'road-sign',
      x: 37,
      y: 10,
      text: 'East: Emberroot and its hall (Fire). Beyond it, Cinderfall Road.',
    },
    {
      kind: 'sign',
      id: 'spring-sign',
      x: 19,
      y: 19,
      text: 'The Wayhearth spring. Warm all year. Please don’t wash socks in it.',
    },
    { kind: 'npc', id: 'wayhearth-gate-warden', x: 4, y: 9, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-porter', x: 9, y: 10, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-order-runner', x: 17, y: 10, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-kid', x: 24, y: 9, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'wayhearth-hall-fan', x: 30, y: 10, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'wayhearth-lookout', x: 36, y: 14, facing: 'left' },
    { kind: 'npc', id: 'wayhearth-catcher', x: 25, y: 14, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'wayhearth-spring-keeper', x: 19, y: 17, facing: 'right' },
    { kind: 'npc', id: 'wayhearth-traveller', x: 10, y: 21, facing: 'up' },
    // NPC-REGION: new people and pickups.
    { kind: 'npc', id: 'wayhearth-quartermaster', x: 14, y: 9, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-herbalist', x: 22, y: 19, facing: 'left' },
    { kind: 'npc', id: 'wayhearth-gran', x: 20, y: 22, facing: 'up' },
    { kind: 'npc', id: 'wayhearth-storage-keeper', x: 28, y: 7, facing: 'down' },
    pickup(38, 23, 'remedy-tonic', { hidden: true }),
  ],
  spawn: { x: 1, y: 12, facing: 'right' },
});

/** The mending house and the store (track WD-first-wilds, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 5 }, store: { x: 30, y: 2 } });
