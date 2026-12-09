/**
 * Grassreach (track R3): the steppe town, home of the lamplighter, who hands over the Glow Lantern.
 * Grassreach Hall (precision) stands in the north-east; the road continues east into the gallery
 * forest.
 *
 * Layout (track TOWNLIFE-starwell): a farm town round its great sun-clock. The drove road from the
 * steppe runs straight into a round paved plaza ringed by twelve stone pillars, with the gnomon
 * at the centre; the town's lamps stand round it and are lit by its evening shadow. Out of the
 * plaza a hedged lane leads east. Barley strips and a farmstead lie to the north-west, the goat
 * paddock to the south-west, the lamplighter's workshop and the services to the south-east.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'grassreach',
  regionId: 'starwell',
  kind: 'town',
  name: 'Grassreach',
  climate: 'plains',
  legend: STARWELL_LEGEND,
  ground: [
    '########################################',
    '#GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GjjjjjjjjjjGHHHHGGGGGGGGGGGWWWWWWWWGGG#',
    '#GjGmmmmmmmGGHHHHGGGGGGGGGGGWWWWWWWWGGG#',
    '#GjGGGGGGGGGGHHHHGGGGGGGGGGGWWWWWWWWGGG#',
    '#GjGmmmmmmmGGGGGGGGGGGGGGGGGWWWWWWWWGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGGGGGGGWWWDWWWWGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GGGGGKGGGGG**P**GGGGGKGGGGPGGGGGGGGPGG#',
    '#GGGGGGGGG*P*****P*GGGGGGGGGGGGGGGGGGGG#',
    '#GGGGGGGGP*********PGGGGGGGGGGGGGGGGGGG#',
    '#GGGGGGG*************GGGGGGGGGGGGGGGGGG#',
    'GGGGGGGG*************GjjjjjjjjjjjjjjjjjG',
    '________******P******___________________',
    '________*************___________________',
    'GGGGGGGG*************GjjjjjjGGGGjjjjjjjG',
    'GGGGGGGGGP*********PGGGGGGGGGGGGGGGGGGGG',
    'GGGGGGGGGG*P*****P*GGGGGGGGGGGGGGGGGGGGG',
    '#GGGGGGGGGGG**P**GGGGGKGGGGGGGGGGGGGGGG#',
    '#GGGGGKGGGGGGGGGGGGGGGGGHHHHHGGGGGGGGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGGGHHHHHGGGGGGGGGG#',
    '#GEEEEEEEEEEEGGGGGGGGGGGHHDHHGGGGGGGGGG#',
    '#GEGGGGGGGGGEGGGGGGGGGGGGGGGGGGGGHHHHGG#',
    '#GEGGGGGGGGGEGGGGGGGGGGGGGGGGGGGGHHHHGG#',
    '#GEGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHHHGG#',
    '#GEGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '########################################',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '             RRRR           RRRRRRRR    ',
    '             RRRR           RRRRRRRR    ',
    '                            RRRRRRRR    ',
    '                            RRRRRRRR    ',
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
    '                                        ',
    '                                        ',
    '                        RRRRR           ',
    '                        RRRRR           ',
    '                                        ',
    '                                 RRRR   ',
    '                                 RRRR   ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 31, y: 6, to: { areaId: 'grassreach-hall', warpId: 'entrance' }, exit: 'down' },
    // The lamplighter's workshop (track TOWNLIFE-starwell).
    {
      id: 'workshop-door',
      x: 26,
      y: 21,
      to: { areaId: 'grassreach-lamp-workshop', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'left', areaId: 'steppe-road', offset: 0, range: [12, 18] },
    { edge: 'right', areaId: 'gallery-forest', offset: 0, range: [12, 18] },
  ],
  objects: [
    { kind: 'item', id: 'lantern-crate', x: 22, y: 23, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'npc', id: 'lamplighter', x: 24, y: 23, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 12, text: 'Grassreach.' },
    { kind: 'sign', id: 'lamp-sign', x: 23, y: 22, text: 'Lamplighter: glow lanterns for the tombs.' },
    { kind: 'sign', id: 'hall-sign', x: 29, y: 7, text: 'Grassreach Hall: precision.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'sun-clock-sign',
      x: 7,
      y: 12,
      text: 'The Grassreach sun-clock. The lamps are lit by its evening shadow.',
    },
    { kind: 'npc', id: 'pillar-scholar', x: 11, y: 11, facing: 'left' },
    { kind: 'npc', id: 'goat-herder', x: 6, y: 24, facing: 'down', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'grassreach-porter', x: 33, y: 8, facing: 'down' },
    { kind: 'npc', id: 'steppe-rider', x: 5, y: 10, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'lantern-maker', x: 14, y: 11, facing: 'down' },
    { kind: 'npc', id: 'tea-seller', x: 20, y: 18, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'sundial-keeper', x: 15, y: 12, facing: 'down' },
    pickup(38, 1, 'field-orb', { qty: 2 }),
    // TOWNLIFE-starwell: the herd mother's quest (`./quests.ts`).
    { kind: 'npc', id: 'herd-mother', x: 14, y: 24, facing: 'left' },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 14, y: 20 }, store: { x: 29, y: 16 } });
