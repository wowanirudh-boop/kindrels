/**
 * Cradlewater (track ENTRY-tidewater; reworked by track TOWNLIFE-tidewater): the gate village
 * between the hub's east arch and Stiltmoor. It has no hall and no wild grass. It is built around
 * the nursery, where the delta's hatchlings are raised:
 *
 * - the gate plaza, where Wren Alder meets new arrivals; the main boardwalk runs straight east
 *   into Stiltmoor;
 * - the nursery lagoon to the north-east, inside a ring of boardwalk, with reed islets the
 *   hatchlings sleep on; the mending house (red roof) and its garden stand west of it, the store
 *   (blue roof) east of it;
 * - the green to the south: the lower pool where older hatchlings learn to swim, Wren's nursery
 *   hut, the hatchery pool fed by the tide creek, the net-drying racks and the Old Hull, a barge
 *   left on the mud by a spring tide forty years ago.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';
import { FLOAT_QUEST_FISHER } from './quests';

const TOWN = defineArea({
  id: 'cradlewater',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Cradlewater',
  climate: 'coast',
  legend: {
    ...TIDEWATER_LEGEND,
    // Reed islets in the lagoon, the drying racks and the mending house garden.
    N: { tile: 'reedbed', color: 0x5a8a44 },
    F: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
  },
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T~~~~~~~~~~=============~~~~~T',
    'T~~........==~~~~~~~~~==.....T',
    'T.......PPP=~~NN~~~~~~~=.....T',
    'T.......PPP=~~~~~~~~~~~=.....T',
    'T.......PPP=~~~~~~~NN~~=.....T',
    'T..........=~~~~~~~~~~~=_____T',
    'T..........==~~~~~~~~~==.HHHHT',
    'T..........=============.HHHHT',
    'T========..=....==...........T',
    'T=============================',
    'g=============================',
    'T====_===TT........TT....TT...',
    'T...._...TT...._...TT.___TT__T',
    'T.~~~~~~~.HHHHH.======_......T',
    'T.~NN~~~~.HHHHH.=~~~~=_BBHHHBT',
    'T.~~~~~N~.HHHHH.=~~~~=_BBHHHBT',
    'T.~~~~~~~.....TT=~~~~=.BBBBBBT',
    'T.............TT=~~~~=.BBBBBBT',
    'T.FFFFFFFFFFFF..======~......T',
    'T.............~~~~~~~~~~~~~~~T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [{ id: 'hub-gate', x: 0, y: 11, to: { areaId: 'campus', warpId: 'tidewater-arch' }, exit: 'right' }],
  gates: [{ id: 'to-hub', x: 0, y: 11, to: { areaId: 'campus', warpId: 'tidewater-arch' }, leadsTo: 'hub' }],
  seams: [{ edge: 'right', areaId: 'stiltmoor', offset: 4, range: [10, 13] }],
  objects: [
    // The greeter: Wren Alder keeps the nursery and meets new arrivals at the gate.
    { kind: 'npc', id: 'wren-alder', x: 2, y: 9, facing: 'down' },
    // Services: the mending house (red roof) and the store (blue roof) are stamped on below.
    // Signs.
    { kind: 'sign', id: 'town-sign', x: 8, y: 12, text: 'Cradlewater. Stiltmoor is straight on, east.' },
    {
      kind: 'sign',
      id: 'nursery-sign',
      x: 11,
      y: 9,
      text: 'The nursery lagoon. Hatchlings sleep on the reed islets.',
    },
    {
      kind: 'sign',
      id: 'east-sign',
      x: 27,
      y: 9,
      text: 'East: Stiltmoor and its hall. Then Glasswater Flats.',
    },
    {
      kind: 'sign',
      id: 'hull-sign',
      x: 22,
      y: 18,
      text: 'The Old Hull. Left here by the spring tide of forty years ago.',
    },
    // Townsfolk.
    { kind: 'npc', id: 'nursery-hand', x: 17, y: 8, facing: 'up' },
    { kind: 'npc', id: 'ferry-porter', x: 24, y: 9, facing: 'down' },
    { kind: 'npc', id: 'net-mender', x: 8, y: 20, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'tide-watcher', x: 23, y: 3, facing: 'left' },
    { kind: 'npc', id: 'basket-weaver', x: 15, y: 15, facing: 'left' },
    { kind: 'npc', id: 'skipping-child', x: 13, y: 18, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'old-pilot', x: 26, y: 19, facing: 'up', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'orb-giver', x: 8, y: 9, facing: 'down' },
    { kind: 'npc', id: 'catch-tutor', x: 12, y: 8, facing: 'down' },
    { kind: 'npc', id: 'salve-aunt', x: 16, y: 9, facing: 'down' },
    { kind: 'npc', id: 'old-captain', x: 24, y: 14, facing: 'down' },
    // TOWNLIFE-tidewater: the fisher who lost the lucky float (`./quests.ts`).
    FLOAT_QUEST_FISHER,
    pickup(28, 19, 'field-orb', { qty: 2, hidden: true }),
  ],
  spawn: { x: 1, y: 11, facing: 'right' },
});

/** The mending house west of the lagoon and the store east of it (track WD-CORE). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 3 }, store: { x: 24, y: 2 } });
