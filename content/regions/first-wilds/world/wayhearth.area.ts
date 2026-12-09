/**
 * Wayhearth (track ENTRY-first-wilds): the gate village where the hub's First Wilds arch opens.
 * A small, friendly badlands village with no hall and no wild grass: a mending house (red roof)
 * a few steps from the gate, a store (blue roof), a hot spring and people who say where to go. The road runs east into Emberroot, the first hall
 * town. The region intro plays here once, on first entry (`world/scripts.ts`).
 * Track TOWNLIFE-first-wilds: redrawn round the spring, a hot stream running down from the north
 * rocks under the road's bridge into terraced pools, daub houses scattered up the slope and the
 * bathhouse by the pools, which can be entered; the spring keeper's quest starts here (`world/quests.ts`).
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
    'llllbbllbbbbllbbbbbb~~bbbbbbbllbbbbbllll',
    'lbbUUUUUbbbbbbbbbbbb~~bbUUUUUbbbbbbbbbbl',
    'llbUUUUUbbbbbbbbbbbb~~bbUUUUUbbbbbbbbbbl',
    'lbbUUUUUbbUUUUUUbbbbb~~bUUUUUbbbbbbbbbll',
    'lbbUUUUUbbUUUUUUbbbb~~bbUUUUUbbbbbbbbbbl',
    'llbbbbbbbbUUUUUUbb&b~~bbbbbbbbbbUUUUUbbl',
    'lbbbbbbbbbbbbbbbbbbb~~bbbbbbbbbbUUUUUbll',
    'lbbbbbbbbbbbbbbbbbbbb~~bbbbbbbbbUUUUUbbl',
    'lbbbbbbbbbbbbbbbbbbb~~b&bbbbbbbbbbbbbbbl',
    'lPPPPPPPPbbbbbbbbbbb~~bbbbbbbbbbbbbbbbbl',
    'lPPPPPPPPbbbbbbbbbbb[[[bbbbbbb__________',
    'gPPPPPPPP___________[[[_________________',
    'lPPPPPPPPbbbbbbb_bbb[[[bbbbbbb__________',
    'lPPPPPPPPbbbbbbb_bb~~~bbbbbbbbbbbbbbbbbl',
    'lbbbbbbbbbbbb&~~~~~~~~~~~~~~~bbbbbbbbbbl',
    'lbbbbbbbbbbbbb~~~PPP~~~~~~~~~&bbbbbbbbbl',
    'lbbUUUUUUUbbbb~~~~~~~~~~PPP~~bbUUUUUbbll',
    'llbUUUUUUUbbbb~~~~~~~~~~~~~~~bbUUUUUbbbl',
    'lbbUUUUUUUbbbbbb~~~~~~~~~~~bbbbUUUUUbbbl',
    'lbbUUUDUUUbbbbbb~~~~~~~~~~~&bbbUUUUUbbll',
    'llbbbbbbbbbbbbb&bbbbbbbbbbbbbbbbbbbbbbbl',
    'lbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbQQQbQQbbl',
    'lbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbl',
    'llbblbbblbbbllllbbbbbbbbbbbbbbbblbbbblll',
    'llllllllllllllllllllllllllllllllllllllll',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '   rrrrr                rrrrr           ',
    '   rrrrr                rrrrr           ',
    '   rrrrr  rrrrrr        rrrrr           ',
    '          rrrrrr                        ',
    '                                rrrrr   ',
    '                                rrrrr   ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   rrrrrrr                     rrrrr    ',
    '   rrrrrrr                     rrrrr    ',
    '   rrrrrrr                     rrrrr    ',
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
      x: 6,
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
      y: 9,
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
      x: 12,
      y: 15,
      text: 'The Wayhearth spring. Warm all year. Please don’t wash socks in it.',
    },
    { kind: 'npc', id: 'wayhearth-gate-warden', x: 4, y: 9, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-porter', x: 7, y: 10, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-order-runner', x: 17, y: 10, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-kid', x: 8, y: 16, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'wayhearth-hall-fan', x: 33, y: 10, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'wayhearth-lookout', x: 37, y: 14, facing: 'left' },
    { kind: 'npc', id: 'wayhearth-catcher', x: 24, y: 22, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'wayhearth-spring-keeper', x: 15, y: 14, facing: 'right' },
    { kind: 'npc', id: 'wayhearth-traveller', x: 11, y: 21, facing: 'up' },
    // NPC-REGION: new people and pickups.
    { kind: 'npc', id: 'wayhearth-quartermaster', x: 6, y: 14, facing: 'down' },
    { kind: 'npc', id: 'wayhearth-herbalist', x: 13, y: 19, facing: 'left' },
    { kind: 'npc', id: 'wayhearth-gran', x: 20, y: 22, facing: 'up' },
    { kind: 'npc', id: 'wayhearth-storage-keeper', x: 29, y: 5, facing: 'down' },
    pickup(38, 23, 'remedy-tonic', { hidden: true }),
  ],
  spawn: { x: 1, y: 12, facing: 'right' },
});

/** The mending house and the store (track WD-first-wilds, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 10, y: 7 }, store: { x: 24, y: 7 } });
