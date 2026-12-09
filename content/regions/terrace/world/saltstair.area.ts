/**
 * Saltstair (track R2; redrawn by track TOWNLIFE-terrace): the lake harbour where salt is
 * raked. The town is a stair: from the aqueduct gate (north) a wide salt stair runs straight
 * down three salt terraces to the quay, with salt pans raked into squares on every step. The
 * top terrace holds the salt house and the hall (adaptive); the middle the mending house (red
 * roof) and the harbour office; the bottom the store (blue roof) and the boat-hand's counter.
 * Below the quay the long pier runs out into the lake, and in the west the old quay steps go
 * down into the water: the lake has drowned seven of them since spring.
 */
import type { AreaSource } from '../../../../src/contracts/area';
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { homeDoor, roofsOver, serviceDoors } from './build';
import { TERRACE_LEGEND } from './legend';

const GROUND = [
  '##################____######################',
  '#./////..KKKKKK...____...///////..LLLLLLLL.#',
  '#./////..KKKKKK...____...///////..LLLLLLLLT#',
  '#./////..KKDKKK...____...///////..LLLDLLLL.#',
  '#T..............T.____..........T...___....#',
  '###u##############uuuu######################',
  '#.////.RRRRRR.....____..HHHHH..HHHH.KKKKK..#',
  '#.////.RRRRRR.....____..HHHHH..HHHH.KKKKK..#',
  '#.////.RR!RRR.....____..HHDHH..HHHH.KKKKK..#',
  '#..............T..____.....................#',
  '##################uuuu##################uu##',
  '#...HHHHH.........____.EEEE.......///////..#',
  '#...HHHHH..F.F.F..____.EEEE.......///////..#',
  '#...HHHHT.........____.E!EE.......///////..#',
  '#___________________________k_kkk__________#',
  '#qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq#',
  '#~uuuuu~~~~~~~~~~~~qq~~~~~~~~~~~~~~~qqqqqq~#',
  '#~~~~~~~~~~~~~~~~~~qq~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~qq~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~qq~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~qq~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~qq~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~qq~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~qqqqqq~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
  '############################################',
];

const services = serviceDoors({ id: 'saltstair', name: 'Saltstair' }, { x: 9, y: 8 }, { x: 24, y: 13 });

const TOWN: AreaSource = {
  id: 'saltstair',
  regionId: 'terrace',
  kind: 'town',
  name: 'Saltstair',
  climate: 'coast',
  legend: TERRACE_LEGEND,
  ground: GROUND,
  overhead: roofsOver(GROUND),
  warps: [
    { id: 'hall-door', x: 37, y: 3, to: { areaId: 'saltstair-hall', warpId: 'entrance' }, exit: 'down' },
    ...services.warps,
    homeDoor('salthouse-door', 11, 3, 'saltstair-salt-house'),
    homeDoor('office-door', 26, 8, 'saltstair-harbour-office'),
  ],
  seams: [{ edge: 'up', areaId: 'broken-aqueduct', offset: 0, range: [18, 22] }],
  objects: [
    ...services.signs,
    // Track NPC-REGION: a hidden find in the corner.
    pickup(42, 4, 'shore-orb', { hidden: true }),
    // Townsfolk. Captain Rask keeps the harbour office now (`saltstair-harbour-office.area.ts`).
    { kind: 'npc', id: 'net-mender', x: 8, y: 15, facing: 'down' },
    { kind: 'npc', id: 'pier-fisher', x: 21, y: 23, facing: 'down' },
    { kind: 'npc', id: 'salt-raker', x: 28, y: 2, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'youngster', x: 14, y: 9, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'lake-watcher', x: 4, y: 15, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'dockhand', x: 12, y: 13, facing: 'down' },
    // The boat-hand's counter on the quay, with the rack of skiffs.
    { kind: 'npc', id: 'boat-hand', x: 29, y: 14, facing: 'down' },
    { kind: 'item', id: 'skiff-rack', x: 31, y: 14, itemId: 'reed-skiff', via: 'npc' },
    { kind: 'sign', id: 'town-sign', x: 17, y: 1, text: 'Saltstair. Mind the steps; they are salty.' },
    { kind: 'sign', id: 'hall-sign', x: 33, y: 2, text: 'Saltstair Hall: adaptive.' },
    { kind: 'sign', id: 'quay-sign', x: 27, y: 13, text: 'Boat-hand: reed skiffs.' },
    {
      kind: 'sign',
      id: 'steps-sign',
      x: 1,
      y: 14,
      text: 'The old quay steps. Seven more under water since spring.',
    },
    { kind: 'sign', id: 'office-sign', x: 27, y: 9, text: 'Harbour office. Captain Rask.' },
  ],
  habitats: [{ habitatId: 'harbour-water', rect: [5, 17, 33, 10] }],
  spawn: { x: 20, y: 2, facing: 'down' },
};

export const AREA = defineArea(TOWN);
