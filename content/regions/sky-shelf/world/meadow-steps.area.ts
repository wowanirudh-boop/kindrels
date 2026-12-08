/**
 * Meadow Steps: the first route, a wide meadow island east of Anchorrest. Two grass patches hold the
 * plains habitats. A gondola in the east leaves for Driftmere; a wind lift in the south drops to Kiln Atoll.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'meadow-steps',
  regionId: 'sky-shelf',
  kind: 'route',
  name: 'Meadow Steps',
  climate: 'plains',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^gg^^gg^g^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^gggggggggggggggggggg^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^g^ggggggggggggggggggggggggTg^^^^^^^^^^^^^^',
    '^^^^^^^^^^^ggggggTgggTggggggggggggggggggggggg^^^^^^^^^^^',
    '^^^^^^^^^gTg,,,,,,,,,,ggggggggggggggggTggggggg^g^^^^^^^^',
    '^^^^^^^^gggg,,,,,,,,,,gTggTggggggggTggggggggggggg^^^^^^^',
    '^^^^^^g^gggT,,,,,,,,,,gg,,,,,,,,gggggggggggTggggggg^^^^^',
    '^^^^^^gggggg,,,,,,,,,,gg,,,,,,,,TgggggggggTggggTgggg^^^^',
    '^^^^gggTgggg,,,,,,,,,,gg,,,,,,,,ggggTggTggTgggggggggg^^^',
    '^^g^gggTgggg,,,,,,,,,,gg,,,,,,,,gggggggggTggggggggggg^^^',
    'gggggggggggggggggTggTggggggggggggTggggggTgggggGGGGGggg^^',
    'gggggggggggggggggggggTggggggggggggggggggTgggggGGGGGgggg^',
    '..............................................GGGGGgggg^',
    '..............................................GGGGGggg^^',
    'ggggggggggggggggggggTgggggg..gggggTgggggggggggGGGGGgggg^',
    'ggggggggggggggggggggggggggg..gggggggTgggggggggggggggggg^',
    '^^^^gTggTgggggTgggggggggggg..ggg,,,,,,,,,,,,gggggggggg^^',
    '^^^g^gggggggTgggggggggggggg..ggg,,,,,,,,,,,,gggTggggg^^^',
    '^^^^gggggggggggggggggTggggg..ggg,,,,,,,,,,,,gggggggg^^^^',
    '^^^^^gggggTgTgggggggggggggg..ggg,,,,,,,,,,,,gggggggg^^^^',
    '^^^^^^^gggTgggggggggggggggg..ggg,,,,,,,,,,,,ggggggg^^^^^',
    '^^^^^^^^gggggggTgggTggggggg..ggg,,,,,,,,,,,,ggggg^^^^^^^',
    '^^^^^^^^^g^gggggggggggTggYYYYYgggggggTggggggggg^^^^^^^^^',
    '^^^^^^^^^^^g^ggggTgggggggYYYYYgggTgTgggggggg^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^gggggggggggYYYYYgggggggggggg^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^ggTgggYYYYYggggggg^^g^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^g^^^gg^^^gg^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
  ],
  warps: [
    {
      id: 'gondola-driftmere',
      x: 48,
      y: 14,
      to: { areaId: 'driftmere', warpId: 'gondola-meadow' },
      exit: 'left',
    },
    { id: 'lift-kiln', x: 27, y: 26, to: { areaId: 'kiln-atoll', warpId: 'lift-meadow' }, exit: 'up' },
  ],
  seams: [{ edge: 'left', areaId: 'anchorrest', offset: 0, range: [12, 18] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'kite-chaser', x: 23, y: 9, facing: 'left' },
    { kind: 'npc', id: 'grey-coat', x: 31, y: 24, facing: 'left' },
    { kind: 'npc', id: 'sink-surveyor', x: 50, y: 17, facing: 'left' },
    pickup(41, 4, 'deep-salve'),
    pickup(14, 4, 'keen-orb', { hidden: true }),
    { kind: 'npc', id: 'meadow-hiker', x: 6, y: 13, facing: 'down' },
    { kind: 'npc', id: 'lift-traveller', x: 24, y: 23, facing: 'right' },
    { kind: 'sign', id: 'route-sign', x: 2, y: 11, text: 'Meadow Steps.' },
    { kind: 'sign', id: 'lift-sign', x: 26, y: 22, text: 'Wind lift: Kiln Atoll.' },
  ],
  habitats: [
    { habitatId: 'meadow-tallgrass', rect: [12, 6, 10, 6] },
    { habitatId: 'meadow-tallgrass', rect: [32, 18, 12, 6] },
    { habitatId: 'meadow-blooms', rect: [24, 8, 8, 4] },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
