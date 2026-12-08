/**
 * Sinkward (track R5; layout track TOWNLIFE-canopy): the town on the lip of the great sinkhole.
 * Its idea: a town that lost its middle. The square fell in one night, and the hole is now the
 * centre of everything: the houses and the street hug its north and east lip in a crescent, the
 * old square's paving rims the drop, and the south side is a broken slope of fallen stone. The
 * cellar stair on the north lip goes down into the sinkhole, by the lamplighter's rack (the Glow
 * Lantern). The university's dig office stands alone on the west lip; the terra hall in the
 * north-east. Scrubreach's road comes in from the east; the mountain road leaves north.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { HOME_DOOR } from './rooms';
import { townLegend, withRoofs } from './townkit';

const GROUND = [
  'TTTTTTTTTTTTTTTTT____TTTTTTTTTTTTTTTTTTT',
  'T;;;;;;;;;;;;;;;;____;;;;;;;;;;LLLLLLL;T',
  'T;T;;;;;;;;;;T;;;____;;;;;;;;;;LLLLLLL;T',
  'T;;;;;;;;;;;;;;;;____;;;;;;;;;;LLLLLLL;T',
  'T;;;;;;;;;;;;;;;;____;;;;;;;;;;LLLDLLL;T',
  'T;;__________________________________;;T',
  'T;___________________________________;;T',
  'T;___;;;;;;;;;;uuiuu;;;;;;;;;___;;;;;;;T',
  'T;___;;;;;;;uuuuuuuuuuu;;;;;;___;;;;;;TT',
  'T;___;;;;;;uuuXXXXXXXuuu;;;;;___;;;;;;;T',
  'T;___;;;;;uuXXXXXXXXXXXuu;;;;___;;;;T;;T',
  'T;___;;;;uuXXXXXXXXXXXXXuu;;;___;;;;;;;T',
  'T;___;;;uuXXXXXXXXXXXXXXXuu;;___________',
  'T;___;;;uuXXXXXXXXXXXXXXXuu;;___________',
  'Thhhhh;;uuXXXXXXXXXXXXXXXuu;;___________',
  'Thhhhh;uuXXXXXXXXXXXXXXXXXuu;___________',
  'ThhDhh;;uuXXXXXXXXXXXXXXXuu;;;;;;;;;;;;T',
  'T;___;;;uuXXXXXXXXXXXXXXXuu;;;;;;HHHHH;T',
  'T;___;;;uuXXXXXXXXXXXXXXXuu;;;;;;HHHHH;T',
  'T;;;;;;T;uuXXXXXXXXXXXXXuu;;;;;;;HHHHH;T',
  'T;;;;;;;;;uuXXXXXXXXXXXuu;;;;;;;;;;;;;;T',
  'T;;;;;;;;CCCCCXXXXXXXCCCCC;;;;;;;;;;;;;T',
  'Thhhh;;CCCCCCCCCCCCCCCCCCCCC;;;;;;HHHHHT',
  'Thhhh;;;;CCCCCCCCCCCCCCCCC;HHHH;;;HHHHHT',
  'Thhhh;;;;;;;;CCCCCCCCC;;;;;HHHH;;;HHHHHT',
  'T;;;;;;;;;;;;;;;;;;;;;;;;;;HHHH;;;;;;;;T',
  'T;;;;;;;;T;;;;;T;;;;;;;;;T;;;;;;;;;;;;TT',
  'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
];

const TOWN = defineArea({
  id: 'sinkward',
  regionId: 'canopy',
  kind: 'town',
  name: 'Sinkward',
  climate: 'plains',
  // Sand-walled houses with clay-tile roofs; the dig office in the old ruin stone.
  legend: townLegend({
    house: 'adobe-house',
    houseColor: 0xd8c098,
    house2: 'church-ruin',
    house2Color: 0x9a947a,
    roofColor: 0xb0603a,
  }),
  ground: GROUND,
  overhead: withRoofs(GROUND),
  warps: [
    {
      id: 'sinkhole-stair',
      x: 17,
      y: 7,
      to: { areaId: 'great-sinkhole', warpId: 'sinkward-stair' },
      exit: 'down',
    },
    { id: 'hall-door', x: 34, y: 4, to: { areaId: 'sinkward-hall', warpId: 'entrance' }, exit: 'down' },
    { id: HOME_DOOR, x: 3, y: 16, to: { areaId: 'sinkward-dig-office', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'up', areaId: 'frostcap-ascent', offset: 0, range: [17, 21] },
    { edge: 'right', areaId: 'scrubreach', offset: 0, range: [12, 16] },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    pickup(37, 26, 'remedy-tonic', { hidden: true }),
    { kind: 'item', id: 'rack-lantern', x: 21, y: 7, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'npc', id: 'sinkward-lamplighter', x: 20, y: 7, facing: 'left' },
    { kind: 'sign', id: 'town-sign', x: 36, y: 11, text: 'Sinkward. Do not lean over the edge.' },
    { kind: 'sign', id: 'hall-sign', x: 37, y: 5, text: 'Sinkward Hall: terra.' },
    { kind: 'sign', id: 'stair-sign', x: 15, y: 7, text: 'Cellar stair: lamps required below.' },
    { kind: 'sign', id: 'lamp-sign', x: 22, y: 7, text: 'Lamplighter.' },
    {
      kind: 'sign',
      id: 'rim-sign',
      x: 27,
      y: 10,
      text: 'Here stood the square. The fountain is somewhere down there.',
    },
    { kind: 'sign', id: 'office-sign', x: 5, y: 17, text: 'University dig office. Knock; we are busy.' },
    // Townsfolk (track ENTRY-canopy). The mending house and the store are stamped on below.
    { kind: 'npc', id: 'sinkward-watcher', x: 8, y: 10, facing: 'right' },
    { kind: 'npc', id: 'sinkward-digger', x: 6, y: 12, facing: 'left' },
    { kind: 'npc', id: 'sinkward-student', x: 26, y: 8, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'sinkward-elder', x: 34, y: 9, facing: 'down' },
    { kind: 'npc', id: 'sinkward-kid', x: 12, y: 25, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'sinkward-herder', x: 31, y: 21, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 36, y: 14, facing: 'left' },
});

/** The mending house and the store either side of the north road, on the street along the lip. */
export const AREA = withServices(TOWN, { care: { x: 8, y: 1 }, store: { x: 24, y: 1 } });
