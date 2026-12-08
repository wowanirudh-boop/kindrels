/**
 * Fogwharf (track R3; world-regions draft §9): the fog harbour at the end of the coast road.
 * Fogwharf Hall (coastal water) stands on a platform out on the water.
 *
 * Layout (track TOWNLIFE-starwell): a pier town. The coast road comes in on a sand spit to the
 * quay, which runs the length of the shore. Piers reach south into the sea like the teeth of a
 * comb, with stilt houses along them: the fishers' long pier, a short jetty, the hall's platform
 * and the lighthouse pier with the fog bell. Net racks, smoking braziers, the harbour office and
 * the services stand on the beach behind the quay.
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
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbHHHHHHbb#',
    '#bbbbbbbbbbbbbbbbbbbEEEEEbbbbbbHHHHHHbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbKbKbHHHHHHbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbEEEEEbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbbbbbbbbMbbbbbbbbMbbbbbbbb#',
    'bbbbb=================================~~',
    'bbbbb=================================~~',
    'bbbbbb~~~==~~~~~~==~~~~~==~~~~~~~~==~~~~',
    'bbbbbb~~~==~~~~~~==~~~~~==~~~~~~~~==SSS~',
    'bbbbbb~~~==SSS~~~==~~~~~==~~~~~~~~==SSS~',
    'bbbbbb~~~==SSS~~~~~=============~~==SSS~',
    '#bbbbb~~~==SSS~~~~~==WWWWWWWW===~~==~~~~',
    '~~~~~~~~~==~~~~~~~~==WWWWWWWW===~~==~~~~',
    '~~~~~~SSS==~~~~~~~~==WWWWWWWW===~~==~~~~',
    '~~~~~~SSS==~~~~~~~~==WWWDWWWW===~SDSS~~~',
    '~~~~~~SSS==~~~~~~~~=============~SSLS~~~',
    '~~~~~~~~~==~~~~~~~~=============~SSSS~~~',
    '~~~~~~~~~==~~~~~~~~=============~~~~~~~~',
    '~~~~~~~~~==~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
    '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                               RRRRRR   ',
    '                               RRRRRR   ',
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
    '                                    RRR ',
    '           RRR                      RRR ',
    '           RRR                          ',
    '                     RRRRRRRR           ',
    '                     RRRRRRRR           ',
    '      RRR            RRRRRRRR           ',
    '      RRR                               ',
    '                                 RRRR   ',
    '                                 RRRR   ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 24, y: 21, to: { areaId: 'fogwharf-hall', warpId: 'entrance' }, exit: 'down' },
    // The lighthouse at the end of its pier (track TOWNLIFE-starwell); its door faces the pier.
    {
      id: 'lighthouse-door',
      x: 34,
      y: 21,
      to: { areaId: 'fogwharf-lighthouse', warpId: 'entrance' },
      exit: 'up',
    },
  ],
  seams: [{ edge: 'left', areaId: 'fog-coast', offset: 0, range: [12, 18] }],
  objects: [
    { kind: 'npc', id: 'harbourmaster', x: 16, y: 12, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 12, text: 'Fogwharf.' },
    { kind: 'sign', id: 'hall-sign', x: 22, y: 22, text: 'Fogwharf Hall: coastal water.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'harbour-sign',
      x: 15,
      y: 11,
      text: 'Fogwharf harbour. Ships in, fish out, fog always.',
    },
    {
      kind: 'sign',
      id: 'fog-bell',
      x: 35,
      y: 19,
      text: 'The fog bell. Rung when the fog comes in, and again when it lifts.',
    },
    { kind: 'npc', id: 'fogwharf-angler', x: 9, y: 25, facing: 'down' },
    { kind: 'npc', id: 'wharf-kid', x: 8, y: 11, facing: 'right', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'net-mender', x: 22, y: 5, facing: 'down' },
    { kind: 'npc', id: 'fog-poet', x: 33, y: 8, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'salt-trader', x: 20, y: 23, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'lamp-keeper', x: 18, y: 15, facing: 'down' },
    pickup(38, 1, 'mending-salve', { qty: 2 }),
    // TOWNLIFE-starwell: the fisher's quest (`./quests.ts`).
    { kind: 'npc', id: 'fisher-bram', x: 7, y: 13, facing: 'left', wander: { radius: 1 } },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 2, y: 3 }, store: { x: 11, y: 3 } });
