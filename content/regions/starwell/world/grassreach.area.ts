/**
 * Grassreach (track R3): the steppe town, home of the lamplighter, who hands over the Glow Lantern.
 * Grassreach Hall (precision) stands on the north side; the road continues east into the gallery
 * forest.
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
    '#GGGGGGGGGGGGGGGGGGGGGWWWWWWWWGGGGGGGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGWWWWWWWWGGGGGGGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGWWWWWWWWGGGGGGGGG#',
    '#GGHHHHHHGGGGGGGGGGGGGWWWWWWWWGGGGGGGGG#',
    '#GGHHHHHHGGGGGHHHHHGGGWWWDWWWWHHHHHHGGG#',
    '#GGHHHHHHGGGGGHHHHHGGGGGGGGGGGHHHHHHGGG#',
    '#GGHHHHHHGGGGGHHHHHGGGGGGGGGGGHHHHHHGGG#',
    '#GGGGGGGGGGGGGHHHHHGGGGGGGGGGGGGGGGGGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
    '________________________________________',
    '________________________________________',
    '________________________________________',
    '________________________________________',
    'GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG',
    '#GGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GGGGGGGkkkkkkGGHHHHHGGGGGGGGGHHHHHGGGG#',
    '#GGGGGGGGGGGGGGGHHHHHGGGGGGGGGHHHHHGGGG#',
    '#GGGGGGGGGGGGGGGHHHHHGGGGGGGGGHHHHHGGGG#',
    '#GPGGGPGGGPGGGGGkkGkkGGGGGGGGGHHHHHGGGG#',
    '#GG_______GGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GP_______PGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GG_______GGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '#GPGGGPGGGPGGGGGGGGGGGGGGGGGGGGGGGGGGGG#',
    '########################################',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                      RRRRRRRR          ',
    '                      RRRRRRRR          ',
    '                      RRRRRRRR          ',
    '   RRRRRR             RRRRRRRR          ',
    '   RRRRRR     RRRRR           RRRRRR    ',
    '   RRRRRR     RRRRR           RRRRRR    ',
    '   RRRRRR     RRRRR                     ',
    '              RRRRR                     ',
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
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 25, y: 6, to: { areaId: 'grassreach-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'steppe-road', offset: 0, range: [12, 18] },
    { edge: 'right', areaId: 'gallery-forest', offset: 0, range: [12, 18] },
  ],
  objects: [
    { kind: 'item', id: 'lantern-crate', x: 12, y: 20, itemId: 'glow-lantern', via: 'npc' },
    { kind: 'npc', id: 'lamplighter', x: 10, y: 20, facing: 'up' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 12, text: 'Grassreach.' },
    { kind: 'sign', id: 'lamp-sign', x: 9, y: 18, text: 'Lamplighter: glow lanterns for the tombs.' },
    { kind: 'sign', id: 'hall-sign', x: 23, y: 7, text: 'Grassreach Hall: precision.' },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    {
      kind: 'sign',
      id: 'sun-clock-sign',
      x: 6,
      y: 24,
      text: 'The Grassreach sun-clock. The lamps are lit by its evening shadow.',
    },
    { kind: 'npc', id: 'pillar-scholar', x: 11, y: 23, facing: 'left' },
    { kind: 'npc', id: 'goat-herder', x: 26, y: 10, facing: 'down', wander: { radius: 2 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'grassreach-porter', x: 26, y: 8, facing: 'down' },
    { kind: 'npc', id: 'steppe-rider', x: 5, y: 10, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'lantern-maker', x: 14, y: 11, facing: 'down' },
    { kind: 'npc', id: 'tea-seller', x: 25, y: 20, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'sundial-keeper', x: 20, y: 10, facing: 'down' },
    pickup(38, 1, 'field-orb', { qty: 2 }),
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 30, y: 19 }, store: { x: 16, y: 19 } });
