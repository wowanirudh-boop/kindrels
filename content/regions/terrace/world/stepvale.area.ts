/**
 * Stepvale (track R2; redrawn by track TOWNLIFE-terrace): the valley town built on three
 * terraces cut into the valley side, with the first hall (endurance). The town is a staircase:
 *
 * - the top terrace holds the hall behind its pillared forecourt, the mill on the irrigation
 *   channel (its wheel turns at the channel's edge) and the harvest elder's house by his barley;
 * - the middle terrace carries the road from Barleygate (west) to Barley Terraces (east), the
 *   gate mending house (red roof) by the west entrance, the plank bridge over the channel and
 *   the sluice pond;
 * - the bottom terrace holds the rope-warden's yard under the cliff (the Grapple Line's
 *   counter), the store (blue roof) and the stair south down the escarpment to the aqueduct.
 *
 * Dry-stone walls separate the terraces: stone stairs (u) climb them, and short ledges (l) let
 * the player hop down, the way Stepvale's children do.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor, roofsOver, serviceDoors } from './build';
import { TERRACE_LEGEND } from './legend';

const GROUND = [
  '############################################',
  '#.T........~~...LLLLLLLLLLLL...KKKKK.......#',
  '#...HHHHHH.~~...LLLLLLLLLLLL...KKKKK..HHHH.#',
  '#...HHHHHH.~~...LLLLLLLLLLLLT..KKDKK..HHHH.#',
  '#...HHHHHH.qq...LLLLLDLLLLLL..........HHHH.#',
  '#...HHDHHH.~~.....P_____P..................#',
  '#.........W~~.T...P_____P....tttttttt....T.#',
  '#..........~~.......___.__.................#',
  '##lll######~~###########uu###########uu#####',
  '#..........~~...........__.................#',
  '#.RRRRRR...~~..HHHHH....__...........T.....#',
  '#.RRRRRR...~~..HHHHH....__..Y.Y.Y.Y........#',
  '#.RR!RRR...~~..HHHHH....__..............____',
  '___________qq_______________________________',
  '___________qq_______________________________',
  '#........~~~~~....____..................____',
  '#.......T~~~~~....____....T........T.......#',
  '#.................____.....................#',
  '##################uuuu########lll#######uu##',
  '#.................____.....................#',
  '#..HHHHH..........____..k.kkkk........HHHH.#',
  '#..HHHHH..KKKK....____..........EEEE..HHHH.#',
  '#..HHHHH..KKKK....____..........EEEE..HHHH.#',
  '#.........KKKK....____..........EEEE.......#',
  '#.........KKKK....____..........EE!E.......#',
  '#.T............T..____.....................#',
  '#.................____......T...........T..#',
  '##################____######################',
];

const services = serviceDoors(
  { id: 'stepvale', name: 'Stepvale' },
  { x: 4, y: 12, sign: { x: 8, y: 12 } },
  { x: 34, y: 24 },
);

const TOWN: AreaSource = {
  id: 'stepvale',
  regionId: 'terrace',
  kind: 'town',
  name: 'Stepvale',
  climate: 'plains',
  legend: TERRACE_LEGEND,
  ground: GROUND,
  overhead: roofsOver(GROUND),
  warps: [
    { id: 'hall-door', x: 21, y: 4, to: { areaId: 'stepvale-hall', warpId: 'entrance' }, exit: 'down' },
    ...services.warps,
    homeDoor('mill-door', 6, 5, 'stepvale-mill'),
    homeDoor('elder-door', 33, 3, 'stepvale-elder-house'),
  ],
  seams: [
    // The west road from Barleygate, the gate village (track ENTRY-terrace).
    { edge: 'left', areaId: 'barleygate', offset: -3, range: [13, 15] },
    { edge: 'right', areaId: 'barley-terraces', offset: 0, range: [12, 16] },
    { edge: 'down', areaId: 'broken-aqueduct', offset: 0, range: [18, 22] },
  ],
  objects: [
    ...services.signs,
    // Track NPC-REGION: the crest gift and a hidden find in the corner.
    { kind: 'npc', id: 'harvest-elder', x: 30, y: 4, facing: 'down' },
    pickup(42, 1, 'field-orb', { qty: 2, hidden: true }),
    // Townsfolk. Miller Aldo works inside the mill now (`stepvale-mill.area.ts`).
    { kind: 'npc', id: 'barley-farmer', x: 33, y: 7, facing: 'up' },
    { kind: 'npc', id: 'flag-weaver', x: 29, y: 12, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'old-climber', x: 23, y: 19, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'youngster', x: 14, y: 9, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'hall-watcher', x: 25, y: 6, facing: 'left' },
    { kind: 'npc', id: 'granny-oda', x: 12, y: 19, facing: 'down' },
    // The rope-warden's counter under the cliff, with the rack of grapple lines.
    { kind: 'npc', id: 'rope-warden', x: 25, y: 20, facing: 'down' },
    { kind: 'item', id: 'grapple-rack', x: 27, y: 20, itemId: 'grapple-line', via: 'npc' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 1,
      y: 11,
      text: 'Stepvale. The hall is up the stair, on the top terrace.',
    },
    { kind: 'sign', id: 'hall-sign', x: 17, y: 6, text: 'Stepvale Hall: endurance.' },
    { kind: 'sign', id: 'shop-sign', x: 30, y: 20, text: 'Rope-warden: grapple lines.' },
    {
      kind: 'sign',
      id: 'channel-sign',
      x: 14,
      y: 12,
      text: 'The channel. It turns the mill, then waters the barley.',
    },
  ],
  spawn: { x: 2, y: 13, facing: 'right' },
};

export const AREA = defineArea(TOWN);
