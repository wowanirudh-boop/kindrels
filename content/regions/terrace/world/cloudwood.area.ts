/**
 * Cloudwood (track R2): the cloud forest above the ridge. Fern beds between dense cloud-trees; the
 * path winds up to Mistcloister. A hatch off the path leads down into the monastery cellars.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TERRACE_LEGEND } from './legend';
import { HERB_CACHE_PICKUP } from './scripts';
export const AREA = defineArea({
  id: 'cloudwood',
  regionId: 'terrace',
  kind: 'route',
  name: 'Cloudwood',
  climate: 'forest',
  legend: TERRACE_LEGEND,
  ground: [
    'UUUUUUUUUUUUUUUUUUUUUU____UUUUUUUUUUUUUUUUUUUUUU',
    'U.....................____.....................U',
    'U..U...U...U..U.UU....U__................U..U..U',
    'U...;;;;;;;;;;;;;;.....__........U....U........U',
    'U..U;;;;;;;;;;;;;;....U__..U..........U..U.....U',
    'U...;;;;;;;;;;;;;;.....__.........U....U.......U',
    'U...;;;;;;;;;;;;;;U....__......................U',
    'U...;;;;;;;;;;;;;;....U__....................U.U',
    'U..U;;;;;;;;;;;;;;.....__........U.U..D........U',
    'U...;;;;;;;;;;;;;;.U...__....._________........U',
    'U.............U........__....._________........U',
    'U..............U.......__U....__U..........U...U',
    'U........UU............_________.........U.....U',
    'U........U.....U......._________..U.......U....U',
    'U...U.........................__;;;;;;;;;;;;...U',
    'U..........U....U........U....__;;;;;;;;;;;;...U',
    'U.....U......U................__;;;;;;;;;;;;U..U',
    'U.............U..U....U.......__;;;;;;;;;;;;...U',
    'U.................U...........__;;;;;;;;;;;;.U.U',
    'U......U..U..............U....__;;;;;;;;;;;;...U',
    'U..................U..........__.....U......U..U',
    'U....U........U...............__UU.............U',
    'U...U.....______________________..........U..U.U',
    'U.......U.______________________....U...U......U',
    'U....UU...__.....U......U.............U........U',
    'U.........__;;;;;;;;;;;;;;UUU........U.......U.U',
    'U.........__;;;;;;;;;;;;;;U.......U..U.....U...U',
    'U.........__;;;;;;;;;;;;;;.....................U',
    'U.........__;;;;;;;;;;;;;;......U....U...U.....U',
    'U.........__;;;;;;;;;;;;;;........U......U.....U',
    'U.........__..U....U....U............U.........U',
    'U....U.U.._____________...U.U..U...U........U..U',
    'U......U.._____________.......;;;;;;;;;;;;;;...U',
    'U.;;;;;;;;;;;;;;...U.__..U....;;;;;;;;;;;;;;...U',
    'U.;;;;;;;;;;;;;;.....__.......;;;;;;;;;;;;;;U..U',
    'U.;;;;;;;;;;;;;;U....__UU...U.;;;;;;;;;;;;;;UU.U',
    'U.;;;;;;;;;;;;;;U.U..__..U....;;;;;;;;;;;;;;...U',
    'U.;;;;;;;;;;;;;;.....__...U...U.UU.............U',
    'U...................____.......................U',
    'UUUUUUUUUUUUUUUUUUUU____UUUUUUUUUUUUUUUUUUUUUUUU',
  ],
  warps: [
    {
      id: 'cellar-hatch',
      x: 38,
      y: 8,
      to: {
        areaId: 'monastery-cellars',
        warpId: 'hatch-stair',
      },
      exit: 'down',
    },
  ],
  seams: [
    {
      edge: 'down',
      areaId: 'prayer-flag-ridge',
      offset: 6,
      range: [20, 24],
    },
    {
      edge: 'up',
      areaId: 'mistcloister',
      offset: -4,
      range: [22, 26],
    },
  ],
  objects: [
    // Track NPC-REGION: pickups.
    pickup(46, 1, 'deep-salve'),
    pickup(1, 38, 'clearwater-drops', { hidden: true }),
    // Services, townsfolk and travellers (track ENTRY-terrace).
    { kind: 'npc', id: 'forager', x: 27, y: 24, facing: 'down' },
    // Track TOWNLIFE-terrace: the herbalist's pouch, under the fern by the hatch (a quest find).
    HERB_CACHE_PICKUP,
    {
      kind: 'sign',
      id: 'route-sign',
      x: 19,
      y: 36,
      text: 'Cloudwood. The monastery hatch is east of the path.',
    },
  ],
  habitats: [
    {
      habitatId: 'cloudwood-ferns',
      rect: [2, 33, 14, 5],
    },
    {
      habitatId: 'cloudwood-ferns',
      rect: [30, 32, 14, 5],
    },
    {
      habitatId: 'cloudwood-ferns',
      rect: [12, 25, 14, 5],
    },
    {
      habitatId: 'cloudwood-ferns',
      rect: [32, 14, 12, 6],
    },
    {
      habitatId: 'cloudwood-ferns',
      rect: [4, 3, 14, 7],
    },
  ],
  spawn: {
    x: 21,
    y: 36,
    facing: 'up',
  },
});
