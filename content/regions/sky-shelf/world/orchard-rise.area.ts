/**
 * Orchard Rise: the second route, terraced orchards on the island east of Driftmere. A grove and a deep
 * wood hold the forest habitats (the wood has a nocturnal slot). A gondola in the east crosses to Lee Scrub; a
 * wind lift in the north climbs to Frostcap Reach behind a climb wall (the Grapple Line).
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'orchard-rise',
  regionId: 'sky-shelf',
  kind: 'route',
  name: 'Orchard Rise',
  climate: 'forest',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^#YYYYY#^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^g#YYYYY#^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^T^gggTg#YYYYY#gggggT^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^gggggggggg#ggggg#TgggggggT^^^^^^^^^^^^^^^',
    '^^^^^^^^^^;;;;;;;;;;;;ggg#ggggg#gTgggggggggg^^^^^^^^^^^^',
    '^^^^^^^^^^;;;;;;;;;;;;ggg#ggggg#gggTTggggTggTgTg^^^^^^^^',
    '^^^^^^^^^g;;;;;;;;;;;;ggg#CCCCC#ggggggggggTTTTgg^^^^^^^^',
    '^^^^^^^TTg;;;;;;;;;;;;ggg#ggggg#gggggggTgggTgggggT^^^^^^',
    '^^^^^^gggT;;;;;;;;;;;;ggg#ggggg#gggTgggggTggggTTgggg^^^^',
    '^^g^^Tgggg;;;;;;;;;;;;gTg#ggggg#ggggTggggTggggggggggg^^^',
    'gggggggggg;;;;;;;;;;;;ggT#ggggg#TgTgTggggTTgggggggggg^^^',
    'gggggggggg;;;;;;;;;;;;ggT#ggggg#ggggggggggTgTTgggGGGGG^^',
    '...............gggggggggggg..ggggggggggggggggggggGGGGG^^',
    '.................................................GGGGG^^',
    'gggggggggggg.....................................GGGGGg^',
    'ggggggggggggggggggTggTTgggggggggggTgggggggggggTggGGGGGg^',
    '^^^gggTggTgTggggggggTgggggggTTgg;;;;;;;;;;;;;;gggGGGGGg^',
    '^^^TgTggggggggTggTgggggggggggggg;;;;;;;;;;;;;;ggggggg^^^',
    '^^^gTgTggggggggggggTTTgggggggggg;;;;;;;;;;;;;;gTgTgTgg^^',
    '^^^gggggggTgTgTgTgTgTggggTgTgggT;;;;;;;;;;;;;;gggggTgT^^',
    '^^^^ggggggggTgggggggggggTggTgggg;;;;;;;;;;;;;;ggTTTgg^^^',
    '^^^^^ggggggggggggggTgggggggggggg;;;;;;;;;;;;;;ggTggg^^^^',
    '^^^^^ggggTgTgggTTTggggTgTgTggggT;;;;;;;;;;;;;;gggg^^^^^^',
    '^^^^^^ggTgggggTTgTggggggggTTgTTg;;;;;;;;;;;;;;TggT^^^^^^',
    '^^^^^^^^^ggggTggggTggTgTgggggggg;;;;;;;;;;;;;;ggg^^^^^^^',
    '^^^^^^^^^^gggggggTggTgTgTgggggggggggggggggggTgg^^^^^^^^^',
    '^^^^^^^^^^^ggggggggggggTgTggTggggTTTgggTgggggg^^^^^^^^^^',
    '^^^^^^^^^^^^^^^g^ggTgTgggggggTTgggggTgggg^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^g^Tggggggggggggggg^ggg^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^g^ggggTg^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'gondola-lee', x: 52, y: 15, to: { areaId: 'lee-scrub', warpId: 'gondola-orchard' }, exit: 'left' },
    { id: 'lift-frost', x: 28, y: 3, to: { areaId: 'frostcap-reach', warpId: 'lift-orchard' }, exit: 'down' },
  ],
  seams: [{ edge: 'left', areaId: 'driftmere', offset: 0, range: [12, 18] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'leaflet-recruiter', x: 14, y: 17, facing: 'up' },
    pickup(20, 4, 'rekindle-spark'),
    pickup(3, 21, 'deep-salve', { hidden: true }),
    { kind: 'npc', id: 'trail-hiker', x: 5, y: 13, facing: 'down' },
    { kind: 'npc', id: 'wall-climber', x: 24, y: 9, facing: 'right' },
    { kind: 'sign', id: 'route-sign', x: 2, y: 11, text: 'Orchard Rise.' },
    { kind: 'sign', id: 'wall-sign', x: 27, y: 11, text: 'The lift is up the wall.' },
  ],
  habitats: [
    { habitatId: 'orchard-groves', rect: [10, 6, 12, 8] },
    { habitatId: 'orchard-deepwood', rect: [32, 18, 14, 9] },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
