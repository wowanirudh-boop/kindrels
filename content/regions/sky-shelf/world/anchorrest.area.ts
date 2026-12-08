/**
 * Anchorrest: the meadow-island town of the Lift Wardens (world-regions draft §9). The west path
 * comes in from Tethergreen, the gate village where the university's arch lands (track
 * ENTRY-sky-shelf); Starstone Hall (astra) stands north of the plaza; the east path runs into
 * Meadow Steps. A healer's stall and a shop stand by the north houses. Everything here is open
 * without items.
 */
import { defineArea } from '../../../_lib';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'anchorrest',
  regionId: 'sky-shelf',
  kind: 'town',
  name: 'Anchorrest',
  climate: 'plains',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^gg^gg^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^gTgggTggTggg^^g^^^^^^^^^^^^^',
    '^^^^^^^^^^^gggggggTTggTggggggggggg^^^^^^^^^^',
    '^^^^^^HHHHHggggggLLLLLLLLLLgggggHHHHH^^^^^^^',
    '^^^^^^HHHHHTgggggLLLLLLLLLLgTgggHHHHH^^^^^^^',
    '^^^^^^HHDHHggggggLLLLLLLLLLggTggHHDHH^^^^^^^',
    '^^^^^ggg.gggggggTLLLLLDLLLLggggggg.gggTg^^^^',
    '^^^^^ggg.ggggg................gggg.ggggg^^^^',
    '^^^^gggT.ggTgg................gTTg.ggTggg^^^',
    '^^^^ggTgggk.kg................gggggk.kgTTT^^',
    '^^^ggggggggggg................gggggggggggggg',
    'ggggggggggggggg.............................',
    '............................................',
    '............................................',
    '............................................',
    'ggggggggggggggg...............gggggggggggggg',
    '^^^^gggg.ggggg................ggg.gggggggg^^',
    '^^^ggTgg.ggggTggTgggggTTggTggTggg.TgggggT^^^',
    '^^^^gggg.TgggggggggTggggggggggggg.ggggTTg^^^',
    '^^^^ggHHHHHggggTggggggggggggggHHHHHHgggg^^^^',
    '^^^^^^HHHHHgTgggTgggTggggTggggHHHHHHgTT^^^^^',
    '^^^^^^HHDHHTgTgggggggggggggTggHHHDHHgg^^^^^^',
    '^^^^^^^^ggggTggTgggggggggTggggTTgTTg^^^^^^^^',
    '^^^^^^^^^^ggggTgggggggTgggggggggggg^^^^^^^^^',
    '^^^^^^^^^^^g^TgTTggTgggggggggggggg^^^^^^^^^^',
    '^^^^^^^^^^^^^ggggTggggggTTggg^T^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^ggTgg^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'hall-door', x: 22, y: 8, to: { areaId: 'starstone-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'tethergreen', offset: 0, range: [12, 18] },
    { edge: 'right', areaId: 'meadow-steps', offset: 0, range: [12, 18] },
  ],
  objects: [
    { kind: 'sign', id: 'town-sign', x: 3, y: 12, text: 'Anchorrest.' },
    { kind: 'sign', id: 'hall-sign', x: 20, y: 9, text: 'Starstone Hall: astra.' },
    { kind: 'npc', id: 'arrival-warden', x: 4, y: 18, facing: 'up' },
    { kind: 'sign', id: 'healer-sign', x: 13, y: 12, text: 'Healer. Free rest for every Kindrel.' },
    { kind: 'sign', id: 'shop-sign', x: 38, y: 12, text: 'Shop: orbs, salves and charms.' },
    { kind: 'sign', id: 'west-sign', x: 2, y: 17, text: 'West: Tethergreen and the university arch.' },
    { kind: 'npc', id: 'anchorrest-healer', x: 11, y: 11, facing: 'down' },
    { kind: 'npc', id: 'anchorrest-shop-clerk', x: 36, y: 11, facing: 'down' },
    { kind: 'npc', id: 'meadow-forager', x: 40, y: 13, facing: 'left' },
    { kind: 'npc', id: 'hall-student', x: 18, y: 10, facing: 'up' },
    { kind: 'npc', id: 'stonemason', x: 14, y: 19, facing: 'up' },
    { kind: 'npc', id: 'kite-flyer', x: 26, y: 25, facing: 'up' },
    { kind: 'npc', id: 'gondola-rigger', x: 41, y: 17, facing: 'up' },
    { kind: 'npc', id: 'orchard-gardener', x: 13, y: 24, facing: 'up' },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
