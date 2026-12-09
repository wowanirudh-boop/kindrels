/**
 * Lantern Market (track R1; reworked by track TOWNLIFE-tidewater): the floating market. The whole
 * town is a ring of planks around a harbour basin, lit by lanterns, with barges moored to it on
 * every side. The barges are not tied along a street.
 *
 * - In the middle of the basin lies the guild barge, where Guildmistress Marsh holds council; it
 *   has one gangway, from the south side of the ring.
 * - The stall barge runs along the north side; the store and mending barges are moored on the
 *   west; the hall barge (electric) is on the north-east.
 * - The cook's galley and the net trader's barge are on the south side; a lantern float sits to
 *   the south-east.
 *
 * The piers from the Fogreed Maze (west) and to Delta Crown (east) meet the ring at rows 12-13.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'lantern-market',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Lantern Market',
  climate: 'coast',
  legend: {
    ...TIDEWATER_LEGEND,
    // The ring's lanterns.
    l: { tile: 'hall-lamp', flags: ['SOLID'], color: 0xf0c060 },
  },
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T~~~~~~~~~~~BkkBBkkBBBBkkBBkkB~~~~~~BLLLLLBT',
    'TBBBBBB~~~~~BBBBBBBBBBBBBBBBBB~~~~~~BLLLLLBT',
    'TBBBBBB~~~~~BBBBBBBBBBBBBBBBBB~~~~~~BLLLLLBT',
    'TBBBBBB~~============l=============~BLLLLLBT',
    'TBBBBBB~=l========================l=BLLDLLBT',
    'TBBBBBB====~~~~~~~~~~~~~~~~~~~~~~===BBBBBBBT',
    'TBBBBBB===~~~~~~~~~~~~~~~~~~~~~~~~==BBBBBBBT',
    'TBBBBBB~==~~~~~~~~~~~~~~~~~~~~~~~~==BBBBBBBT',
    'TBBBBBB~==~~~~~~BBBBBBBBBBBB~~~~~~==BBBBBBBT',
    'T~~=~~~~==~~~~~~BBHHHHHHHHBB~~~~~~==~~=~~~~T',
    'T~~=~~~~==~~~~~~BBHHHHHHHHBB~~~~~~==~~=~~~~T',
    '==========~~~~~~BBHHHDHHHHBB~~~~~~==========',
    '==========~~~~~~BBBBBBBBBBBB~~~~~~==========',
    'T~~=~~~~==~~~~~~BBBBBBBBBBBB~~~~~~==~~~~~~~T',
    'T~~=~~~~==~~~~~~BBBBBBBBBBBB~~~~~~==~~~~~~~T',
    'TBBBBBBB==~~~~~~BlBBBBBBBBlB~~~~~~==~BBBBBBT',
    'TBBBBBBB==~~~~~~~~~~~==~~~~~~~~~~~==~BBBBBBT',
    'TBBBBBBB==~~~~~~~~~~~==~~~~~~~~~~~===BBBlBBT',
    'TBBBBBBB==~~~~~~~~~~~==~~~~~~~~~~~==~BBBBBBT',
    'TBBBBBBB==~~~~~~~~~~~==~~~~~~~~~~~==~BBBBBBT',
    'TBBBBBBB===~~~~~~~~~~==~~~~~~~~~~===~BBBBBBT',
    'TBBBBBBB=l========================l=~~~~~~~T',
    'TBBBBBBB~=============l============~~~~~~~~T',
    'TBBBBBBB~~~~BBBBBBBB~~~~BBBBBBBBB~~~~~~~~~~T',
    'T~~~~~~~~~~~BHHHBBBB~~~~BBBBBHHHB~~~~~~~~~~T',
    'T~~~~~~~~~~~BHHHBBBB~~~~BBBBBHHHB~~~~~~~~~~T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { id: 'hall-door', x: 39, y: 5, to: { areaId: 'lantern-market-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'guild-door',
      x: 21,
      y: 12,
      to: { areaId: 'lantern-market-guild', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'left', areaId: 'fogreed-maze', offset: -2, range: [12, 14] },
    { edge: 'right', areaId: 'delta-crown', offset: 2, range: [12, 14] },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'town-sign',
      x: 5,
      y: 13,
      text: 'Lantern Market. Follow the ring; every barge is tied to it.',
    },
    { kind: 'sign', id: 'hall-sign', x: 38, y: 6, text: 'Lantern Market Hall: electric.' },
    { kind: 'sign', id: 'guild-sign', x: 24, y: 16, text: 'The market guild. Council inside.' },
    // Track ENTRY-tidewater: services, townsfolk and travellers.
    { kind: 'npc', id: 'barge-cook', x: 16, y: 25, facing: 'down' },
    { kind: 'npc', id: 'guild-runner', x: 23, y: 22, facing: 'up' },
    { kind: 'npc', id: 'hall-sparker', x: 40, y: 7, facing: 'up' },
    { kind: 'npc', id: 'net-trader', x: 27, y: 25, facing: 'up' },
    { kind: 'npc', id: 'old-bargee', x: 5, y: 23, facing: 'up' },
    { kind: 'npc', id: 'courier', x: 39, y: 20, facing: 'up', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'barge-netter', x: 5, y: 9, facing: 'down' },
    { kind: 'npc', id: 'deckhand', x: 28, y: 4, facing: 'down', wander: { radius: 3 } },
    // TOWNLIFE-tidewater: the lantern seller, whose apprentice is lost in the fog.
    { kind: 'npc', id: 'lantern-seller', x: 20, y: 2, facing: 'down' },
    pickup(42, 2, 'mending-salve', { qty: 2, hidden: true }),
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});

/** The store and mending house barges, moored on the west of the ring (track WD-CORE). */
export const AREA = withServices(TOWN, { care: { x: 2, y: 17 }, store: { x: 1, y: 3 } });
