/**
 * Kiln Atoll: the low equatorial islands under the shelf, basalt and steam. The wind lift from Meadow Steps
 * lands on the west pad; the Survey Pick lies on the west island. A narrow isthmus closed by a climb wall (the
 * Grapple Line) leads to the east islet and the mouth of the hollow core.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'kiln-atoll',
  regionId: 'sky-shelf',
  kind: 'route',
  name: 'Kiln Atoll',
  climate: 'hot',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^h^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^hhhhhhhhhhhhh^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^hhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^hhhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^Khhhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^^^^^^^^hh^^^^^^^',
    '^^^^hhhhhhhhhhhhhhhhKhhhhhhhhhhh^^^^^^^^^^^hhhhhhhh^^^^^',
    '^^^^hhhhhhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^^^hhhhhhhhhhh^^^',
    '^^^hhKhhhhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^^hhhhhhhhhhhhh^^',
    '^^KhhhhhhhhhhhhhhhKhhKhhhKhhhhhhh^^^^^^^^hhhhhhhhhhhhhh^',
    '^........hhKhhhhhhhhhhhhhKhKhhhhh^^^^^^^hhhhhhhhhhhhhhh^',
    '^.YYYYY..hKhhhKhhhhhhhhhhhhKhhhh...C....hhhhhhhhhhhhhhh^',
    '^.YYYYY..hhhhhhhhhhhhhhhhhhhKhhh...C....hhhhhhhhhhhhhhh^',
    '^.YYYYY..hhhhhhhhhhhhhhhhhhhhhhh...C..............hhhhhh',
    '^........hhhhKhhhhhhhhhhhhhhhhhh...C..............hhhhhh',
    '^........hhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^hhhhhhhhhhhhhhh^',
    '^^hhhhhhhKhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^hhhhhhhhhhhhhhh^',
    '^^^hhhhhhhhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^hhhhhhhhhhhhh^^',
    '^^^hhhhhhKhhKhhhhhhhhhhhhhhhhhhh^^^^^^^^^hhhhhhhhhhhhh^^',
    '^^^hhhhhhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^^^^hhhhhhhhhhh^^^',
    '^^^^^KKKhhhhhKhhhhhhhhhhhhhhhh^^^^^^^^^^^^^^hhhhhhh^^^^^',
    '^^^^^^hhhhhhhhhhhhhhhhhhhhhhhh^^^^^^^^^^^^^^^^^^h^^^^^^^',
    '^^^^^^^hhhhhhhhhhhhhhhhhhhhh^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^hhhhhhhhhhKhhhhhKh^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^hhhhhhhhhhhhhh^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^h^^^h^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    { id: 'lift-meadow', x: 4, y: 14, to: { areaId: 'meadow-steps', warpId: 'lift-kiln' }, exit: 'right' },
    { id: 'core-mouth', x: 50, y: 15, to: { areaId: 'hollow-core-upper', warpId: 'mouth' }, exit: 'left' },
  ],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    // Roadside healer (owner decision v0.73): heals, never a wake-up point.
    { kind: 'npc', id: 'lift-medic', x: 1, y: 12, facing: 'right' },
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'core-cutter', x: 47, y: 16, facing: 'left' },
    {
      kind: 'sign',
      id: 'survey-stake',
      x: 36,
      y: 15,
      text: 'Survey stake. Halo Spire academy. Core sample 14.',
    },
    pickup(18, 3, 'deep-salve'),
    pickup(48, 7, 'whole-tonic', { hidden: true }),
    { kind: 'npc', id: 'survey-hiker', x: 7, y: 16, facing: 'up' },
    { kind: 'item', id: 'survey-pick', x: 14, y: 19, itemId: 'survey-pick' },
    { kind: 'sign', id: 'route-sign', x: 9, y: 11, text: 'Kiln Atoll.' },
    { kind: 'sign', id: 'wall-sign', x: 33, y: 13, text: 'Beyond the wall: the core.' },
  ],
  habitats: [
    { habitatId: 'kiln-basalt', rect: [8, 6, 10, 6] },
    { habitatId: 'kiln-basalt', rect: [20, 18, 10, 6] },
    { habitatId: 'kiln-steamvents', rect: [22, 5, 10, 6] },
    { habitatId: 'kiln-steamvents', rect: [42, 12, 6, 6] },
  ],
  spawn: { x: 5, y: 14, facing: 'right' },
});
