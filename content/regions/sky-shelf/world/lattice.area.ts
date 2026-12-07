/**
 * Lattice: the high town beside the forced-evolution laboratories. The east-facing works door opens on
 * the Lattice Works (a story dungeon, hooks only); Mindforge Hall (psychic and metal) stands north of the plaza.
 * The engineer by the west path hands over the Glow Lantern.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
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
    '^^^oooooooooooo#ooooooooooooooooooo#oo^^',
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
    { kind: 'sign', id: 'town-sign', x: 4, y: 11, text: 'Lattice.' },
    { kind: 'sign', id: 'hall-sign', x: 18, y: 8, text: 'Mindforge Hall: psychic and metal.' },
    { kind: 'sign', id: 'works-sign', x: 27, y: 10, text: 'Lattice Works.' },
    { kind: 'npc', id: 'engineer', x: 8, y: 15, facing: 'right' },
    { kind: 'item', id: 'lamp-crate', x: 10, y: 15, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 3, y: 18, facing: 'up' },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
