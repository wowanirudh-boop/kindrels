/**
 * Halo Spire: the championship venue and the academy's seat (redrawn by track
 * TOWNLIFE-sky-shelf). A radial plan, the only one on the Shelf: an avenue runs north from the
 * wind-lift pad to the spire's door, through a round plaza ringed by a colonnade with a fountain
 * at its centre. The academy's quad lies west (the lecture hall, which can be entered, under two
 * observatory domes); the mending house and the store face the plaza from the east crescent;
 * frozen gardens and Astra crystals fill the rim. The venue gate stands at the spire door.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor } from './interiors';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'halo-spire',
  regionId: 'sky-shelf',
  kind: 'venue',
  name: 'Halo Spire',
  climate: 'cold',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^LLLLLL^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^LLLLLLLLLL^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^oooLLLLLLLLLLooo^^^^^^^^^^^^',
    '^^^^^^^^^ooooooLLLLLLLLLLoooooo^^^^^^^^^',
    '^^^^^^^^oooooooLLLLLLLLLLooooooo^^^^^^^^',
    '^^^^^^oooooooqoLLLLLLLLLLooooooooo^^^^^^',
    '^^^^^MoMoooooooLLLLLDLLLLoooooooooo^^^^^',
    '^^^HHHHHHHooooooooo...oooooooooooqoo^^^^',
    '^^^HHHHHHHoooooooP.....Poooooooooooo^^^^',
    '^^^HHHDHHHooooP...........Poooooooooo^^^',
    '^^^o.......oo...............ooooooooo^^^',
    '^^ooooooo...................oooooooooo^^',
    '^^oooooooooo.................ooooooooo^^',
    '^^ooooqoooooP.......u.......Pooooooooo^^',
    '^^oooooowwwo.................oooooooqo^^',
    '^^ooooooooooo...............oooooooooo^^',
    '^^ooooooooooo...............oooooooooo^^',
    '^^^oooooooooooP...........Poooooooooo^^^',
    '^^^oHHHHHooooooooP.....Pooooooooooooo^^^',
    '^^^^HHHHHoooooooooo...oooooooooooooo^^^^',
    '^^^^HHDHHoooooooooo...ooooooooowwwoo^^^^',
    '^^^^^o........ooooo...ooooooooooooo^^^^^',
    '^^^^^^ooooooooooooo...oooooooooooo^^^^^^',
    '^^^^^^^^ooowoooooYY...YYoooowooo^^^^^^^^',
    '^^^^^^^^^ooooooooYY...YYooooooq^^^^^^^^^',
    '^^^^^^^^^^^^oooooYY.Y.YYoooo^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^ooYYYYYYYo^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'lift-shatter', x: 20, y: 26, to: { areaId: 'shattered-isle', warpId: 'lift-halo' }, exit: 'up' },
    homeDoor('halo-spire', 6, 10),
  ],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'bracket-clerk', x: 23, y: 11, facing: 'down' },
    pickup(36, 16, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 18, y: 22, text: 'Halo Spire. The academy and the championship.' },
    {
      kind: 'sign',
      id: 'academy-sign',
      x: 11,
      y: 11,
      text: 'Halo Spire academy. “Change in hours, not seasons.”',
    },
    { kind: 'npc', id: 'venue-gate', x: 21, y: 8, facing: 'down' },
    { kind: 'npc', id: 'arrival-warden', x: 22, y: 22, facing: 'up' },
    // TOWNLIFE: the scholar gives the venue's quest outside the lecture hall.
    { kind: 'npc', id: 'spire-scholar', x: 10, y: 12, facing: 'down' },
    { kind: 'npc', id: 'snow-sweeper', x: 28, y: 7, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'wind-reader', x: 36, y: 12, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'old-veteran', x: 15, y: 20, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'lift-lineman', x: 24, y: 23, facing: 'up' },
  ],
  spawn: { x: 20, y: 23, facing: 'up' },
});

/** The mending house and the store on the east crescent (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 30, y: 9 }, store: { x: 30, y: 16 } });
