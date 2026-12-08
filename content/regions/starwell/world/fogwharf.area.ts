/**
 * Fogwharf (track R3; world-regions draft §9): the fog harbour at the end of the coast road.
 * Fogwharf Hall (coastal water) stands on the north quay.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'fogwharf',
  regionId: 'starwell',
  kind: 'town',
  name: 'Fogwharf',
  climate: 'coast',
  legend: STARWELL_LEGEND,
  ground: [
    '########################################',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbWWWWWWWWbbHHHHHHb#',
    '#bbbbbbbbbbbbbbbbbbbbbWWWWWWWWbbHHHHHHb#',
    '#bbbHHHHHbbHHHHHHbbbbbWWWWWWWWbbHHHHHHb#',
    '#bbbHHHHHbbHHHHHHbbbbbWWWWWWWWbbbbbbbbb#',
    '#bbbHHHHHbbHHHHHHbbbbbWWWDWWWWbbbbbbbbb#',
    '#bbbHHHHHbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    'b======================================#',
    'b======================================#',
    'b======================================#',
    'b======================================#',
    'bbbbbbbbbbbbkbkkkb====bbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbHHHHHb====bbbbbbbbHHHHHHbbb#',
    '#bbbbbbbbbbbHHHHHb====bbbbbbbbHHHHHHbbb#',
    '#bbbbbbbbbbbHHHHHb====bbbbbbbbHHHHHHbbb#',
    '#bbbbbbbbbbbbbbbbb====bbbbbbbbbbbbbbbbb#',
    '#~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~~~~=~#',
    '#~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~~~~=~#',
    '#~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~~~~=~#',
    '#~~~~~~~=~~~~~~~~~~~~~~~~~~~~~~~~~~~~=~#',
    '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    '########################################',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                                        ',
    '                      RRRRRRRR  RRRRRR  ',
    '                      RRRRRRRR  RRRRRR  ',
    '           RRRRRR     RRRRRRRR          ',
    '           RRRRRR     RRRRRRRR          ',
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
    '                              RRRRRR    ',
    '                              RRRRRR    ',
    '                              RRRRRR    ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 25, y: 7, to: { areaId: 'fogwharf-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [{ edge: 'left', areaId: 'fog-coast', offset: 0, range: [12, 18] }],
  objects: [
    { kind: 'npc', id: 'harbourmaster', x: 20, y: 18, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 12, text: 'Fogwharf.' },
    { kind: 'sign', id: 'hall-sign', x: 23, y: 8, text: 'Fogwharf Hall: coastal water.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'harbour-sign',
      x: 17,
      y: 17,
      text: 'Fogwharf harbour. Ships in, fish out, fog always.',
    },
    {
      kind: 'sign',
      id: 'fog-bell',
      x: 19,
      y: 21,
      text: 'The fog bell. Rung when the fog comes in, and again when it lifts.',
    },
    { kind: 'npc', id: 'fogwharf-angler', x: 26, y: 17, facing: 'down' },
    { kind: 'npc', id: 'wharf-kid', x: 8, y: 11, facing: 'right', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'net-mender', x: 27, y: 10, facing: 'down' },
    { kind: 'npc', id: 'fog-poet', x: 33, y: 8, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'salt-trader', x: 25, y: 20, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'lamp-keeper', x: 14, y: 14, facing: 'down' },
    pickup(38, 1, 'mending-salve', { qty: 2 }),
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 4, y: 5 }, store: { x: 12, y: 17 } });
