/**
 * Anchorrest: the meadow-island town of the Lift Wardens (world-regions draft §9). The west path
 * comes in from Tethergreen, the gate village where the university's arch lands (track
 * ENTRY-sky-shelf); Starstone Hall (astra) stands north of the plaza; the east path runs into
 * Meadow Steps. The mending house (red roof) and the store (blue roof) stand
 * north of the plaza. Everything here is open
 * without items.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

const TOWN = defineArea({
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
    '^^^^ggTgggg.gg................gggggg.ggTTT^^',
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
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    { kind: 'npc', id: 'warden-armourer', x: 38, y: 12, facing: 'down' },
    { kind: 'npc', id: 'post-keeper', x: 36, y: 19, facing: 'down' },
    pickup(4, 20, 'keen-orb', { qty: 2, hidden: true }),
    { kind: 'sign', id: 'town-sign', x: 3, y: 12, text: 'Anchorrest. Starstone Hall: east.' },
    { kind: 'sign', id: 'hall-sign', x: 20, y: 9, text: 'Starstone Hall: astra.' },
    { kind: 'npc', id: 'arrival-warden', x: 4, y: 18, facing: 'up' },
    { kind: 'sign', id: 'west-sign', x: 2, y: 17, text: 'West: Tethergreen and the university arch.' },
    { kind: 'npc', id: 'meadow-forager', x: 40, y: 13, facing: 'left' },
    { kind: 'npc', id: 'hall-student', x: 18, y: 10, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'stonemason', x: 14, y: 19, facing: 'up' },
    { kind: 'npc', id: 'kite-flyer', x: 26, y: 25, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'gondola-rigger', x: 41, y: 17, facing: 'up' },
    { kind: 'npc', id: 'orchard-gardener', x: 13, y: 24, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house and the store (track WD-sky-shelf, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 6, y: 5 }, store: { x: 32, y: 5 } });
