/**
 * Lattice: the company town of the Works (redrawn by track TOWNLIFE-sky-shelf). The only town on
 * the Shelf laid out on a plan: a grid of streets (the lattice) with brick blocks in the cells,
 * iron roofs and smokestacks. Mindforge Hall fills the north middle cell; the Lattice Works fill
 * the north-east, with the ore crane and heaps in its yard; ore carts stand along the haul road.
 * The snow square (south-west) is in front of the mending house; the store is on the haul road.
 * The haulers' bunkhouse (north) can be entered: the town's quest starts there.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor } from './interiors';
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
    '^^^^oooooooooooooooooooooooooooooooo^^^^',
    '^^^oooooooooooooooooooooooooooooooooo^^^',
    '^^o..................................o^^',
    '^^o.oooooooo.oooooooo.oooooooo.LLLLLLX^^',
    '^^o.BBBBBXoo.LLLLLLLL.BBBBBBXo.LLLLLLL^^',
    '^^o.BBBBBBoo.LLLLLLLL.BBBBBBBo.LLLLLLL^^',
    '^^o.BBDBBBoo.LLLLLLLL.BBBDBBBo.LLLLLLL^^',
    '^^o.oooooooo.LLLDLLLL.oooooooo.LLLDLLL^^',
    '^^o.oooooooo.ooo.oooo.oooooooo.ooo.ooV^^',
    '^^o.oooooooo.ooo.oooo.oooooooo.oEo.oEo^^',
    'ooo.oooooooo.ooo.oooo.oooooooo.ooo.ooo^^',
    '.....................................o^^',
    '.....................................o^^',
    '.....................................o^^',
    '.oo.oooooooo.oooooooo.oooooooo.ooooooo^^',
    'ooo........o.BBBBBBBo.oooooooo.Eoooooo^^',
    '^^o........o.BBBBBBBo.BBBBBBoo.ooooooo^^',
    '^^o........o.BBBDBBBo.BBBBBBoo.Eoooooo^^',
    '^^o........o.oooooooo.BBDBBBoo.ooooooo^^',
    '^^o........o.oooooooo.oooooooo.ooooooo^^',
    '^^o......u.o.oooooooo.oooooooo.ooooEoo^^',
    '^^o.oooooEoo.oooooooo.ooooEooo.ooooooo^^',
    '^^o.oooooooo.oooooooo.oooooooo.ooooooo^^',
    '^^o..................................o^^',
    '^^^oooooooooooooooooooooooooooooooooo^^^',
    '^^^^oooooooooooooooooooooooooooooo^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'hall-door', x: 16, y: 9, to: { areaId: 'mindforge-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'works-door', x: 34, y: 9, to: { areaId: 'lattice-works', warpId: 'entrance' }, exit: 'down' },
    homeDoor('lattice', 25, 8),
  ],
  seams: [{ edge: 'left', areaId: 'frostcap-reach', offset: 0, range: [12, 18] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'stone-reader', x: 18, y: 20, facing: 'down' },
    pickup(37, 12, 'rekindle-spark', { hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 1, y: 12, text: 'Lattice. Every street is numbered.' },
    { kind: 'sign', id: 'hall-sign', x: 18, y: 10, text: 'Mindforge Hall: psychic and metal.' },
    { kind: 'sign', id: 'works-sign', x: 36, y: 10, text: 'Lattice Works. Academy property. No visitors.' },
    {
      kind: 'sign',
      id: 'square-sign',
      x: 10,
      y: 18,
      text: 'Snow square. Haulers meet here at the shift bell.',
    },
    { kind: 'npc', id: 'engineer', x: 8, y: 10, facing: 'right' },
    { kind: 'item', id: 'lamp-crate', x: 10, y: 10, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'npc', id: 'arrival-warden', x: 4, y: 12, facing: 'up' },
    { kind: 'npc', id: 'cable-lineman', x: 24, y: 10, facing: 'up' },
    { kind: 'npc', id: 'snow-skier', x: 36, y: 16, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'works-porter', x: 33, y: 11, facing: 'up' },
    { kind: 'npc', id: 'ore-digger', x: 18, y: 24, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'lattice-kid', x: 14, y: 22, facing: 'down', wander: { radius: 2 } },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, {
  care: { x: 4, y: 17 },
  store: { x: 31, y: 17 },
});
