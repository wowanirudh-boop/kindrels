/**
 * Anchorrest: the meadow-island town where the university's gate arrives (world-regions draft §9).
 * The region gate is on the west rim; Starstone Hall (astra) stands north of the plaza; the east
 * path runs into Meadow Steps. Everything here is open without items.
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
    '^^^^ggTggggggg................gggggggTgTTT^^',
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
    { id: 'hub-gate', x: 0, y: 14, to: { areaId: 'campus', warpId: 'sky-shelf-arch' }, exit: 'right' },
    { id: 'hall-door', x: 22, y: 8, to: { areaId: 'starstone-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  gates: [{ id: 'to-hub', x: 0, y: 14, to: { areaId: 'campus', warpId: 'sky-shelf-arch' }, leadsTo: 'hub' }],
  seams: [{ edge: 'right', areaId: 'meadow-steps', offset: 0, range: [12, 18] }],
  objects: [
    { kind: 'sign', id: 'town-sign', x: 3, y: 12, text: 'Anchorrest.' },
    { kind: 'sign', id: 'hall-sign', x: 20, y: 9, text: 'Starstone Hall: astra.' },
    { kind: 'npc', id: 'arrival-warden', x: 4, y: 18, facing: 'up' },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
