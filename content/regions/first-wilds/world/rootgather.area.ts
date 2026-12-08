/**
 * Rootgather (track TOWNLIFE-first-wilds): the village in a forest clearing, grown round the
 * Gathertree. The road comes in from Greatroot Fringe in the west, loops round the great tree
 * and its buttress roots, and leaves east for Heartwood. The houses sit between roots under moss
 * roofs; the grass hall stands on a mossy terrace to the north-east; the Listening Root breaks
 * the ground south of the loop, by the moss gardens. The root-singer's house (north-west) can be
 * entered (the root-singer's quest, `world/quests.ts`).
 */

import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FIRST_WILDS_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'rootgather',
  regionId: 'first-wilds',
  kind: 'town',
  name: 'Rootgather',
  climate: 'forest',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTToooTTTTooTooooTTToToooooTToooooTTTTTTTT',
    'TooooooooooooooooooooooooTTooLLLLLLLLLLLoooT',
    'TToooooooooTTooHHHHHooooooTooLLLLLLLLLLLooTT',
    'TTTooooooooToooHHHHHoooooooooLLLLLLLLLLLoTTT',
    'TooHHHHHHooooooHHHHHoooooooooLLLLLLLLLLLoooT',
    'TooHHHHHHooooooooooooooooooooLLLLLDLLLLLoooT',
    'ToYHHDHHHYoooooooooooooooooooooooo_ooHHHHooT',
    'Tooooooooooooooooooooooooooooooooo_ooHHHHooT',
    'TToooooooooooooooo________oooooooo_ooHHHHooT',
    'TTooooooooooooo______________oooooooooooooTT',
    'Tooooooooooooo_____oooooo_____oooooooooooooT',
    'Toooooooooooo____oooooooooo____ooooooooTTooT',
    'TooTTooooooo___oooooooooooYoo___ooooooooTooT',
    'Tooooooooooo___ooooTTTTTToooo___oooooooooooT',
    '______________ooYoTTTTTTTToooo______________',
    '______________ooooTTTTTTTToYoo______________',
    '_______________ooYoTTTTTToooo_______________',
    'Tooooooooooo___oooooooooooooo___oooooooooooT',
    'Toooooooooooo____oooooooooo____ooooooooooooT',
    'Tooooooooooooo_____oooooo_____oooooooooooooT',
    'TTooooooooooooo______________oooooooooooooTT',
    'TTToHHHHHHoooooooo________oooooHHHHHHoooooTT',
    'ToooHHHHHHoo0000oooooooooo000ooHHHHHHooooooT',
    'TooYHHHHHHYoooooooooooooooooooYHHHHHHYoooooT',
    'Tooooooooooo0000ooooYYYYooooooooooooooooooTT',
    'TToooooooooooooTTooYooooYooooooooooToooooToT',
    'ToooooooooooooooToooooooooooooooooTToooooooT',
    'TTToTToTTToooTTTTooooooooToTTToToooToTTTTooT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                             rrrrrrrrrrr    ',
    '               =====         rrrrrrrrrrr    ',
    '               =====         rrrrrrrrrrr    ',
    '   ======                    rrrrrrrrrrr    ',
    '   ======                                   ',
    '                                     ====   ',
    '                                     ====   ',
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
    '                                            ',
    '                                            ',
    '    ======                     ======       ',
    '    ======                     ======       ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 34, y: 6, to: { areaId: 'rootgather-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'root-door',
      x: 5,
      y: 7,
      to: { areaId: 'rootgather-root-house', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'left', areaId: 'greatroot-fringe', offset: 0, range: [15, 18] },
    { edge: 'right', areaId: 'heartwood', offset: 0, range: [15, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'rootgather-hall-watcher', x: 32, y: 8, facing: 'right' },
    { kind: 'npc', id: 'rootgather-traveller', x: 40, y: 14, facing: 'left' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 2,
      y: 14,
      text: 'Rootgather: a village that grows between the roots of the Gathertree.',
    },
    {
      kind: 'sign',
      id: 'hall-sign',
      x: 32,
      y: 7,
      text: 'Rootgather Hall: grass, and the philosophy of origin.',
    },
    { kind: 'npc', id: 'rootgather-keeper', x: 15, y: 17, facing: 'right' },
    { kind: 'npc', id: 'rootgather-vine-gardener', x: 13, y: 24, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootgather-moss-kid', x: 28, y: 19, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'rootgather-order-warden', x: 22, y: 24, facing: 'down', wander: { radius: 1 } },
    {
      kind: 'sign',
      id: 'listening-root-sign',
      x: 25,
      y: 25,
      text: 'The Listening Root: lay a hand on it, and hear the whole forest at once.',
    },
    { kind: 'npc', id: 'rootgather-moss-presser', x: 27, y: 24, facing: 'down' },
    pickup(41, 2, 'canopy-orb', { qty: 2 }),
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});

/** The mending house west of the loop, the store east of it (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 9, y: 9 }, store: { x: 36, y: 18 } });
