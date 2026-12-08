/**
 * Gravity Falls: the gravity waterfall, where the shelf's water falls upward in a column and pools on the
 * underside. The stair from Frostcap Reach arrives at the top; a path runs down the west side to a spray bank
 * (walking habitat) and the pool (water habitat, the coast's required one). The south edge runs into Undershore.
 * The clue stone is the story clue site (hook only).
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { SKY_SHELF_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'gravity-falls',
  regionId: 'sky-shelf',
  kind: 'route',
  name: 'Gravity Falls',
  climate: 'coast',
  legend: SKY_SHELF_LEGEND,
  ground: [
    '^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^^^ggggggg^^^^^^^^^^^^^^^^',
    '^^^^^^^^^^^^^^^ggg.....ggg^^^^^^^^^^^^^^',
    '^^^^^^^^.................gg#^^^^^^^^^^^^',
    '^^^^^^^^.................gggggg^^^^^^^^^',
    '^^^^^^^^.................ggggg#g^^^^^^^^',
    '^^^^^^^^...gggggggggg#~~~~~~~~~~g#^^^^^^',
    '^^^^^^^g...ggggggggggg~~~~~~~~~~gg^^^^^^',
    '^^^^^^gg...ggggg#ggggg~~~~~~~~~~ggg^^^^^',
    '^^^^^ggg...gggggggg#gg~~~~~~~~~~gggg^^^^',
    '^^^^#ggg...ggggggggggg~~~~~~~~~~#ggg^^^^',
    '^^^^gggg...gggg#gggggg~~~~~~~~~~g#ggg^^^',
    '^^^^gggg...ggggggggggg~~~~~~~~~~ggggg^^^',
    '^^^ggggg...ggggggggggg~~~~~~~~~~gggggg^^',
    '^^^ggggg...ggggggggggg~~~~~~~~~~#ggggg^^',
    '^^^ggggg...ggggggggggg~~~~~~~~~~gggggg^^',
    '^^^ggggg...gggg#gggggg~~~~~~~~~~gggg#gg^',
    '^^gggggg...ggggggggggg~~~~~~~~~~ggggggg^',
    '^^^#gggg...ggggggggg#g~~~~~~~~~~ggggggg^',
    '^^^ggggg...ggggggggggg~~~~~~~~~~gggggg^^',
    '^^gg#ggg...ggggggggggg~~~~~~~~~~gggg#g^^',
    '^^^ggggg...ggggggggggg~~~~~~~~~~ggggggg^',
    '^^^ggggg...ggg~~~~~~~~~~~~~~~~~~gggggg^^',
    '^^^g#ggg...ggg~~~~~~~~~~~~~~~~~~#ggggg^^',
    '^^^^gggg...ggg~~~~~~~~~~~~~~~~~~ggggg^^^',
    '^^^^gggg...ggg~~~~~~~~~~~~~~~~~~gg#g^^^^',
    '^^^^^#gg...ggg~~~~~~~~~~~~~~~~~~gggg^^^^',
    '^^^^^ggg...ggg~~~~~~~~~~~~~~~~~~gggg^^^^',
    '^^^^^^gg...ggg~~~~~~~~~~~~~~~~~~ggg^^^^^',
    '^^^^^^bbbbbbbbbbbbbbbbbbbbbbbbbbbb^^^^^^',
    '^^^^^^bbbbbbbbbbbbbbbbbbbbbbbbbbbb^^^^^^',
    '^^^^^^bbbbbbbbbbbbbbbbbbbbbbbbbbbb^^^^^^',
    '^^^^^^bbbbbbbbbbbbbbbbbbbbbbbbbbbb^^^^^^',
    '^^^^^^bbbbbbbbbbbbbbbbbbbbbbbbbbbb^^^^^^',
    '^^^^^^bbbbbbbbbbbbbbbbbbbbbbbbbbbb^^^^^^',
    '^^^^^^bbbbbbbbbbbbbbbbbbbbbbbbbbbb^^^^^^',
  ],
  warps: [
    { id: 'falls-top', x: 20, y: 2, to: { areaId: 'frostcap-reach', warpId: 'falls-rim' }, exit: 'down' },
  ],
  seams: [{ edge: 'down', areaId: 'undershore', offset: 0, range: [10, 31] }],
  objects: [
    // NPC-REGION: living NPCs (gifts, the tutor, the quest, pickups)
    // TOWNLIFE: the route's story beat (content/regions/sky-shelf/world/townlife.ts).
    { kind: 'npc', id: 'warden-scout', x: 14, y: 10, facing: 'left' },
    pickup(38, 17, 'deep-salve'),
    pickup(26, 3, 'remedy-tonic', { hidden: true }),
    { kind: 'npc', id: 'falls-hiker', x: 11, y: 5, facing: 'down' },
    { kind: 'sign', id: 'route-sign', x: 17, y: 4, text: 'Gravity Falls.' },
    { kind: 'sign', id: 'clue-stone', x: 12, y: 12, text: 'A weathered marker.' },
  ],
  habitats: [
    { habitatId: 'falls-spraybank', rect: [6, 29, 28, 7] },
    { habitatId: 'falls-pool', rect: [14, 22, 18, 7] },
    { habitatId: 'falls-pool', rect: [22, 6, 10, 16] },
  ],
  spawn: { x: 20, y: 3, facing: 'down' },
});
