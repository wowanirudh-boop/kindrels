/**
 * Lantern Market (track R1): the floating market, barges tied to a central boardwalk. The barge layout is a
 * placeholder: the by-period rearrangement (draft §9) is a later scripted change. The electric hall stands
 * on the north-east barge. Reached only by water, from Rootwater Mangrove through the Fogreed Maze.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'lantern-market',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Lantern Market',
  climate: 'coast',
  legend: TIDEWATER_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~BBBBBBBBBB~T',
    'T~~~~~~~~~~~~~~~BBBBBBBBBB~~~~~~BBLLLLLLLB~T',
    'T~~~BBBBBBBB~~~~BBBBBBBBBB~~~~~~BBLLLLLLLB~T',
    'T~~~BBBBBBBB~~~~BBBBBBBBBB~~~~~~BBLLLLLLLB~T',
    'T~~~BBBBBBBB~~~~BBBBBBBBBB~~~~~~BBLLLDLLLB~T',
    'T~~~BBBBBBBB~~~~BBBBBBBBBB~~~~~~BBBBBBBBBB~T',
    'T~~~BBBBBBBB~~~~BBBBBBBBBB~~~~~~BBBBBBBBBB~T',
    'T~~~~~~~==~~~~~~~~~~==~~~~~~~~~~~~~~==~~~~~T',
    'T~~~~~~~==~~~~~~~~~~==~~~~~~~~~~~~~~==~~~~~T',
    'T~~~~~~~==~~~~~~~~~~==~~~~~~~~~~~~~~==~~~~~T',
    '============================================',
    '============================================',
    'T===========================================',
    'T===========================================',
    'T~~~~~~~==~~~~~~~~~~~==~~~~~~~~~~~~==~~~~~~T',
    'T~~~~~~~==~~~~~~~~~~~==~~~~~~~~~~~~==~~~~~~T',
    'T~~~BBBB==BBBB~~~~~~~==~~~~~~~BBBBB==BBBBB~T',
    'T~~~BBBBBBBBBB~~~~BBB==BBB~~~~BBBBBBBBBBBB~T',
    'T~~~BBBBBBBBBB~~~~BHHHHHHB~~~~BBBBBBBBBBBB~T',
    'T~~~BBBBBBBBBB~~~~BHHHHHHB~~~~BBBBBBBBBBBB~T',
    'T~~~BBBBBBBBBB~~~~BHHHHHHB~~~~BBBBBBBBBBBB~T',
    'T~~~BBBBBBBBBB~~~~BBBBBBBB~~~~BBBBBBBBBBBB~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                                            ',
    '                                  rrrrrrr   ',
    '                                  rrrrrrr   ',
    '                                  rrrrrrr   ',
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
    '                                            ',
    '                   rrrrrr                   ',
    '                   rrrrrr                   ',
    '                   rrrrrr                   ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 37, y: 6, to: { areaId: 'lantern-market-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'fogreed-maze', offset: -2, range: [12, 14] },
    { edge: 'right', areaId: 'delta-crown', offset: 2, range: [12, 14] },
  ],
  objects: [
    { kind: 'sign', id: 'town-sign', x: 3, y: 11, text: 'Lantern Market. The barges move with the tide.' },
    { kind: 'sign', id: 'hall-sign', x: 38, y: 7, text: 'Lantern Market Hall: electric.' },
    { kind: 'sign', id: 'guild-sign', x: 20, y: 19, text: 'The market guild.' },
    // Track ENTRY-tidewater: services, townsfolk and travellers.
    { kind: 'npc', id: 'barge-cook', x: 10, y: 8, facing: 'down' },
    { kind: 'npc', id: 'lantern-seller', x: 17, y: 7, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'guild-runner', x: 24, y: 8, facing: 'down' },
    { kind: 'npc', id: 'hall-sparker', x: 40, y: 8, facing: 'left' },
    { kind: 'npc', id: 'net-trader', x: 25, y: 19, facing: 'left' },
    { kind: 'npc', id: 'old-bargee', x: 5, y: 23, facing: 'up' },
    { kind: 'npc', id: 'courier', x: 40, y: 23, facing: 'up', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'barge-netter', x: 12, y: 19, facing: 'up' },
    { kind: 'npc', id: 'deckhand', x: 28, y: 14, facing: 'down', wander: { radius: 3 } },
    pickup(41, 2, 'mending-salve', { qty: 2, hidden: true }),
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});

/** The mending house and the store (track WD-CORE, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 32, y: 19 }, store: { x: 6, y: 19 } });
