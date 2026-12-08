/**
 * Stiltmoor (track T21; world-regions draft §9): the stilt town at the delta mouth. The main
 * boardwalk comes in from Cradlewater, the gate village, on the west (track ENTRY-tidewater); the boatwright's counter,
 * where the Reed Skiff is handed over, lies just south of it. The boardwalk runs east into
 * Glasswater Flats. Across the water to the north stand the hall and the stair down to the
 * drowned catacombs.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'stiltmoor',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Stiltmoor',
  climate: 'coast',
  legend: TIDEWATER_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T~~~~~~~~~~~~~====LLLLLLLLLL=======####===~T',
    'T~~~~~~~~~~~~~====LLLLLLLLLL=======####===~T',
    'T~~~~~~~~~~~~~====LLLLLLLLLL=======####===~T',
    'T~~~~~~~~~~~~~====LLLLLLLLLL=======#u##===~T',
    'T~~~~~~~~~~~~~====LLLLDLLLLL==============~T',
    'T~~~~~~~~~~~~~============================~T',
    'T~~~~~~~~~~~~~============================~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~HHHH~~~~~~~~~~~~~~~HHHH~~~~~~~~~~~~~~T',
    'T~~~~~HHHH~~~~~~~~~~~~~~~HHHH~~~~~~~~~~~~~~T',
    'T~HH~~HHHH~~HHHHH~~~~~~~~HHHH~~~~~~~~~~~~~~T',
    'T~HH~~~=~~~~HHHHH~~~~~~~~~=~~~~~~~~~~~~~~~~T',
    'TTHH=~~=~~~~kk=kk~~~~~~~~~=~~~~~~~~~~~~~~~~T',
    '============================================',
    '============================================',
    '============================================',
    'TT~~~~=========~~~~=~~~~~~~~~~~=~~~~~~~~~~~T',
    'T~~~~~~kkkkkkk~~~~HHHH~~~~~~~~HHHH~~~~~~~~~T',
    'T~~~~~~HHHHHHH~~~~HHHH~~~~~~~~HHHH~~~~~~~~~T',
    'T~~~~~~HHHHHHH~~~~HHHH~~~~~~~~HHHH~~~~~~~~~T',
    'T~~~~~~HHHHHHH~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.......T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.......T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.......T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.......T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.......T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.......T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                            ',
    '                  rrrrrrrrrr                ',
    '                  rrrrrrrrrr                ',
    '                  rrrrrrrrrr                ',
    '                  rrrrrrrrrr                ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '      rrrr               rrrr               ',
    '      rrrr               rrrr               ',
    '  rr        rrrrr                           ',
    '  rr                                        ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                  rrrr        rrrr          ',
    '       rrrrrrr    rrrr        rrrr          ',
    '       rrrrrrr                              ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 22, y: 5, to: { areaId: 'stiltmoor-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'catacomb-stair',
      x: 36,
      y: 4,
      to: { areaId: 'drowned-catacombs', warpId: 'stiltmoor-stair' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'right', areaId: 'glasswater-flats', offset: 6, range: [14, 17] },
    // The gate village (Cradlewater) lies west; the hub's east arch opens there.
    { edge: 'left', areaId: 'cradlewater', offset: -4, range: [14, 17] },
  ],
  objects: [
    { kind: 'item', id: 'skiff-rack', x: 10, y: 18, itemId: 'reed-skiff', via: 'npc' },
    { kind: 'npc', id: 'boatwright', x: 8, y: 18, facing: 'up' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 4,
      y: 13,
      text: 'Stiltmoor. The hall stands across the water, north-east. Take a skiff from the boatwright’s rack, just south-east of here.',
    },
    { kind: 'sign', id: 'workshop-sign', x: 6, y: 17, text: 'Boatwright: reed skiffs.' },
    { kind: 'sign', id: 'hall-sign', x: 20, y: 6, text: 'Stiltmoor Hall: water and grass.' },
    // Track ENTRY-tidewater: a store front and the people of the boardwalk.
    { kind: 'npc', id: 'stilt-carpenter', x: 7, y: 13, facing: 'down' },
    { kind: 'npc', id: 'dock-crier', x: 22, y: 14, facing: 'down' },
    { kind: 'npc', id: 'hall-watcher', x: 24, y: 14, facing: 'down' },
    { kind: 'npc', id: 'fish-seller', x: 19, y: 17, facing: 'up' },
    { kind: 'npc', id: 'lamp-lighter', x: 31, y: 17, facing: 'up' },
    { kind: 'npc', id: 'house-mover', x: 36, y: 16, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'flats-guide', x: 41, y: 14, facing: 'down' },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'gatekeeper', x: 2, y: 16, facing: 'right' },
    { kind: 'npc', id: 'dock-cook', x: 12, y: 16, facing: 'up' },
    { kind: 'npc', id: 'gull-child', x: 9, y: 15, facing: 'down', wander: { radius: 2 } },
    pickup(41, 1, 'keen-orb', { hidden: true }),
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});

/** The mending house and the store (track WD-CORE, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 24, y: 9, sign: { x: 27, y: 14 } },
  store: { x: 12, y: 10 },
});
