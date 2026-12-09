/**
 * Tethergreen: the gate village where the university's north arch lands (track
 * ENTRY-sky-shelf; redrawn by track TOWNLIFE-sky-shelf). A ring village round its landmark, the
 * First Tether: the Wardens' oldest mooring stone, standing on the village green. A lane runs
 * round the green; the arrival lane from the arch joins it from the west, the road to
 * Anchorrest leaves it east. The mending house (red roof) is the first building past the arch,
 * the store looks onto the ring from the north-east, and the kite field fills the south-east
 * rim, where the village's kites fly on shorter strings every year. The kite maker's loft (south
 * west) can be entered. No wild ground.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor } from './interiors';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'tethergreen',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Tethergreen',
  climate: 'plains',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^ggggggggg^^^^^^^^^^^',
    '^^^^^^^^^TggggHHHHgggTgg^^^^^^^^',
    '^^^^^^^gggggggHHHHgggggggg^^^^^^',
    '^^^^^^ggggggggHHDHggg#####g^^^^^',
    '^^^^gggggggggggg.gggg#####ggg^^^',
    '^^^^g#####gggggg.gggg#####ggg^^^',
    '^^^gg#####gggggg...gg#####ggTg^^',
    '^^gTg#####ggT.........g.ggggggg^',
    '^^ggg#####gg....ggg.....ggggggg^',
    '^gggggg.ggg...ggggggg...ggggggg^',
    '^gggggg.gg...ggwgggwgg...ggggggg',
    '.............ggggggggg..........',
    '............gggggOggggg.........',
    '^....ggggg...ggggggggg..........',
    '^ggggggggg...ggwgggwgg...ggggggg',
    '^gggggggggg...ggggggg...gggggTgg',
    '^^ggHHHHHgg.....ggg....ggggRggg^',
    '^^TgHHHHHgg.g.........ggRgggggg^',
    '^^^gHHDHHgg.g.gg...ggggggggggR^^',
    '^^^^gg......g.ggggggggggggggg^^^',
    '^^^^ggggggggg.gHHHHHggggggRgg^^^',
    '^^^^^^ggggggg.gHHHHHggggggg^^^^^',
    '^^^^^^^gggTgg.gHHDHHgggggg^^^^^^',
    '^^^^^^^^^gggg.....ggggTg^^^^^^^^',
    '^^^^^^^^^^^^ggggggggg^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'hub-gate', x: 0, y: 14, to: { areaId: 'campus', warpId: 'sky-shelf-arch' }, exit: 'right' },
    homeDoor('tethergreen', 6, 21),
  ],
  gates: [{ id: 'to-hub', x: 0, y: 14, to: { areaId: 'campus', warpId: 'sky-shelf-arch' }, leadsTo: 'hub' }],
  seams: [{ edge: 'right', areaId: 'anchorrest', offset: 0, range: [12, 18] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'evo-tutor', x: 17, y: 19, facing: 'up' },
    { kind: 'npc', id: 'warden-quartermaster', x: 10, y: 12, facing: 'down' },
    { kind: 'npc', id: 'old-catcher', x: 26, y: 12, facing: 'down' },
    pickup(5, 23, 'deep-salve', { hidden: true }),
    { kind: 'sign', id: 'arch-sign', x: 1, y: 12, text: 'West: the university arch.' },
    { kind: 'sign', id: 'village-sign', x: 3, y: 13, text: 'Tethergreen. Gate of the Sky Shelf.' },
    { kind: 'sign', id: 'east-sign', x: 28, y: 13, text: 'East: Anchorrest and Starstone Hall (astra).' },
    {
      kind: 'sign',
      id: 'tether-sign',
      x: 17,
      y: 13,
      text: 'The First Tether: the Wardens’ oldest mooring stone. Its rope was cut three hundred years ago.',
    },
    // The gate warden meets the player on the first visit (the region intro walks her to the arch).
    { kind: 'npc', id: 'gate-warden', x: 5, y: 12, facing: 'down' },
    // TOWNLIFE: the kite kid gives the village's quest from the kite field.
    { kind: 'npc', id: 'kite-kid', x: 25, y: 21, facing: 'down' },
    { kind: 'npc', id: 'meadow-forager', x: 27, y: 17, facing: 'left', wander: { radius: 1 } },
    { kind: 'npc', id: 'hall-student', x: 24, y: 18, facing: 'up' },
    { kind: 'npc', id: 'tether-elder', x: 19, y: 15, facing: 'left' },
    { kind: 'npc', id: 'lift-lineman', x: 9, y: 17, facing: 'up' },
    { kind: 'npc', id: 'post-courier', x: 9, y: 23, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (`content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 5, y: 8 }, store: { x: 21, y: 6 } });
