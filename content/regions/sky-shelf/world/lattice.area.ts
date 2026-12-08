/**
 * Lattice: the high town beside the forced-evolution laboratories. The east-facing works door opens on
 * the Lattice Works (a story dungeon, hooks only); Mindforge Hall (psychic and metal) stands north of the plaza.
 * The engineer by the west path hands over the Glow Lantern.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'lattice',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Lattice',
  climate: 'cold',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^oo^#^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^oooooooooo#oo^^^^^^^^^^^^',
    '^^^^^^^^^^^oooLLLLLLLLLLLLoooo^^^^^^^^^^',
    '^^^^^^^^ooooooLLLLLLLLLLLLoooLLLLLLLL^^^',
    '^^^^^^^oooooooLLLLLLLLLLLLoooLLLLLLLL^^^',
    '^^^^^^^oooooooLLLLLLDLLLLLoooLLLLLLLL^^^',
    '^^^^^oooo#oooooooooo.ooooooooLLLLLLLL^^^',
    '^^^^oooooooo................oLLLDLLLL^^^',
    '^^^^oooooooo................o........o^^',
    '^^^#.ooo#ooo................o........o^^',
    'oooooooooooooo..............oooooooooo^^',
    '............................oooo##oooo^^',
    '............................oooooooooo^^',
    '............................oooooooooo^^',
    '............................ooooooooooo^',
    'oooooooooooooo..............#o#oooooooo^',
    '^^^ooooooooo................oooooooooo^^',
    '^^^oo.ooooooooo#oooooooooooooooo.oo#oo^^',
    '^^^^ooooooooooo#ooo#ooooooooooo#ooooo^^^',
    '^^^^oHHHHH#o#oooooooooooooooooHHHHHoo^^^',
    '^^^^^HHHHHooooooooo#ooo#ooooooHHHHHo^^^^',
    '^^^^^HHDHHoooooo#oo#ooooooooooHHDHH^^^^^',
    '^^^^^^^.ooooooooooooo#oooooooooo.o^^^^^^',
    '^^^^^^^^^ooooooooooooooooooooooo^^^^^^^^',
    '^^^^^^^^^^oooooooo#ooooooo#ooo^^^^^^^^^^',
    '^^^^^^^^^^^^^oooooooooooooo^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^o^oooooo^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'hall-door', x: 20, y: 7, to: { areaId: 'mindforge-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'works-door', x: 32, y: 9, to: { areaId: 'lattice-works', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [{ edge: 'left', areaId: 'frostcap-reach', offset: 0, range: [12, 18] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'stone-reader', x: 6, y: 10, facing: 'down' },
    pickup(37, 10, 'rekindle-spark', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 4, y: 11, text: 'Lattice.' },
    { kind: 'sign', id: 'hall-sign', x: 18, y: 8, text: 'Mindforge Hall: psychic and metal.' },
    { kind: 'sign', id: 'works-sign', x: 27, y: 10, text: 'Lattice Works.' },
    { kind: 'npc', id: 'engineer', x: 8, y: 15, facing: 'right' },
    { kind: 'item', id: 'lamp-crate', x: 10, y: 15, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 3, y: 18, facing: 'up' },
    { kind: 'npc', id: 'cable-lineman', x: 24, y: 10, facing: 'up' },
    { kind: 'npc', id: 'snow-skier', x: 35, y: 14, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'works-porter', x: 30, y: 12, facing: 'up' },
    { kind: 'npc', id: 'ore-digger', x: 18, y: 24, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'lattice-kid', x: 14, y: 21, facing: 'down', wander: { radius: 2 } },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-sky-shelf, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 5, y: 20, sign: { x: 10, y: 23 } },
  store: { x: 30, y: 20 },
});
