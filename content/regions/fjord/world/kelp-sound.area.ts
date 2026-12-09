/**
 * Kelp Sound (track R4): open water between the strand and Beaconholm, crossed by skiff. Kelp
 * beds (dive zones, they need the Tide Lung) lie west and south; a whirlpool turns in the middle;
 * a drowned church stands on a shingle islet to the north-east; a cave mouth opens on the
 * south-east islet.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'kelp-sound',
  regionId: 'fjord',
  kind: 'route',
  name: 'Kelp Sound',
  climate: 'coast',
  legend: FJORD_LEGEND,
  ground: [
    '##############################~~~~~~~~~#####################',
    '##############################~~~~~~~~~#####################',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~......~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~.........~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~...CCCCC....~~~##',
    '##~~~~~~~KKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~~~....CCCCC...~~~~##',
    '##~~~~~KKKKKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~~....CCCCC....~~~##',
    '##~~~~KKKKKKKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~.............~~~##',
    '##~~~~KKKKKKKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~...,,,,,,,...~~~##',
    '##~~~~KKKKKKKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~~.,,,,,,,,,.~~~~##',
    '##~~~~~KKKKKKKKKK~~~~~~~~~WWWWW~~~~~~~~~~~~..,,,,,,,.~~~~~##',
    '##~~~~~~~KKKKKK~~~~~~~~~~WWWWWWWW~~~~~~~~~~~~~.....~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~WWWWWWWWW~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~WWWWWWWWW~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~WWWWWWWWW~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~WWWWWWWW~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~WWWWW~~~~~~~~~~~~~~~~~~~~~~~~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#######~~~##',
    '##~~~~~~~~~~~KKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~~~~.###u###.~~##',
    '##~~~~~~~~~KKKKKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~~..........~~##',
    '##~~~~~~~~KKKKKKKKKKKK~~~~~~~~~~~~~~~~~~~~~~~~...........~##',
    '##~~~~~~~~KKKKKKKKKKKK~~~~~~~~~~~KKKKKKKK~~~~~...........~##',
    '##~~~~~~~~~KKKKKKKKKKK~~~~~~~~~KKKKKKKKKKKK~~~...........~##',
    '##~~~~~~~~~~~KKKKKK~~~~~~~~~~~KKKKKKKKKKKKKK~~...........~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~KKKKKKKKKKKKKK~~~........~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~KKKKKKKKKKKK~~~~~~.....~~~~##',
    '##~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~KKKKKKK~K~~~~~~~~~~~~~~~~##',
    '####################~~~~~~~~~###############################',
    '####################~~~~~~~~~###############################',
  ],
  warps: [{ id: 'cave-mouth', x: 51, y: 19, to: { areaId: 'sea-caves', warpId: 'mouth' }, exit: 'down' }],
  seams: [
    { edge: 'down', areaId: 'harrow-strand', offset: 0, range: [20, 29] },
    { edge: 'up', areaId: 'beaconholm', offset: -12, range: [30, 39] },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'church-sign',
      x: 45,
      y: 9,
      text: 'The drowned church. Its bell still rings at low tide.',
    },
    { kind: 'sign', id: 'whirl-sign', x: 22, y: 14, text: 'Whirlpool. Give it room.' },
    // NPC-REGION: living NPCs and pickups.
    // TOWNLIFE: the Front's deckhand guards the church porch until Morrow sends the player.
    { kind: 'npc', id: 'front-deckhand-una', x: 52, y: 9, facing: 'left' },
    pickup(47, 25, 'mending-salve', { qty: 2 }),
    pickup(50, 3, 'keen-orb', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'kelp-dive', rect: [6, 6, 12, 7] },
    { habitatId: 'kelp-dive', rect: [30, 22, 14, 6] },
    { habitatId: 'kelp-dive', rect: [10, 19, 12, 6] },
    { habitatId: 'kelp-islet', rect: [44, 9, 9, 3] },
    { habitatId: 'kelp-water', rect: [1, 1, 58, 28] },
  ],
  spawn: { x: 24, y: 27, facing: 'up' },
});
