/**
 * Rootwater Mangrove (track T21): the second route, mangrove forest. The channel from
 * Glasswater Flats enters from the south; a mud path climbs north through the reeds to a rock
 * outcrop, where the Glow Lantern lies on the path and a doorway leads down into the drowned
 * catacombs. R1 addition: the east edge (rows 27-28) leads into the Fogreed Maze.
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'rootwater-mangrove',
  regionId: 'tidewater',
  kind: 'route',
  name: 'Rootwater Mangrove',
  climate: 'forest',
  legend: TIDEWATER_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#########TTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#########TTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#########TTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT#########TTT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT####D####TTT',
    'TTTTTTTTTTTTT____________________________TTTTTTT',
    'TTTTTTT......_......TTT......................TTT',
    'TTTTTTT..TTT._......TTT......................TTT',
    'TTTTTTT..TTT._......TTT......................TTT',
    'TTT...~~~~~.._..........;;;;;;;;;;........TTTTTT',
    'TTT...~~~~~.._..........;;;;;;;;;;........TTTTTT',
    'TTT.........._..........;;;;;;;;;;........TTTTTT',
    'TTTTT........_..........;;;;;;;;;;........TTTTTT',
    'TTTTT........_.TTTT.....;;;;;;;;;;........TTTTTT',
    'TTTTT........_.TTTT.....;;;;;;;;;;...........TTT',
    'TTTTT........_..........;;;;;;;;;;...........TTT',
    'TTT.........._...............................TTT',
    'TTT..;;;;;;;;_..............TTT..............TTT',
    'TTT..;;;;;;;;_..............TTT..............TTT',
    'TTT..;;;;;;;;_..............TTT.....TTTT.....TTT',
    'TTT..;;;;;;;;_......................TTTT.....TTT',
    'TTT..;;;;;;;;_......................TTTT.....TTT',
    'TTT..;;;;;;;;_........TTTTT.....~~~~~~.......TTT',
    'TTT..;;;;;;;;_........TTTTT.....~~~~~~..TTTT.TTT',
    'TTT.........._..................~~~~~~..TTTT.TTT',
    'TTT.........._..................~~~~~~..TTTT.TTT',
    'T...............................................',
    'T...............................................',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'TTTTTTTTTT~~~~~~~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    {
      id: 'catacomb-door',
      x: 40,
      y: 5,
      to: { areaId: 'drowned-catacombs', warpId: 'mangrove-stair' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'down', areaId: 'glasswater-flats', offset: 10, range: [10, 18] },
    { edge: 'right', areaId: 'fogreed-maze', offset: -5, range: [27, 29] },
  ],
  objects: [
    { kind: 'item', id: 'lantern', x: 37, y: 6, itemId: 'glow-lantern' },
    { kind: 'sign', id: 'route-sign', x: 12, y: 26, text: 'Rootwater Mangrove.' },
    {
      kind: 'sign',
      id: 'catacomb-sign',
      x: 39,
      y: 7,
      text: 'The old catacombs. No light reaches the galleries.',
    },
    // Track ENTRY-tidewater: a traveller with tips.
    { kind: 'npc', id: 'mangrove-traveller', x: 16, y: 26, facing: 'left' },
    // TOWNLIFE-tidewater: she counts the nests every spring; fewer each year.
    { kind: 'npc', id: 'nest-counter', x: 34, y: 17, facing: 'down' },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    pickup(8, 7, 'mending-salve'),
    pickup(44, 26, 'keen-orb', { hidden: true }),
  ],
  habitats: [
    { habitatId: 'rootwater-reeds', rect: [5, 18, 8, 7] },
    { habitatId: 'rootwater-reeds', rect: [24, 10, 10, 7] },
  ],
  spawn: { x: 13, y: 27, facing: 'up' },
});
