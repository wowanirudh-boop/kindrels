/**
 * Saltreach (track R1; reworked by track TOWNLIFE-tidewater): the salt town at the edge of the
 * dune belt. It is a walled square of thick adobe on open packed sand, not a street:
 *
 * - the square in the middle, around the brine well; the mending house and the pan reeve's
 *   house stand inside the walls;
 * - three gates: the west gate (the lane from Eveningtide Flats), the north gate to the hall court
 *   (bug and poison), and the south-east gate to the dunes road;
 * - outside the walls to the south lie the salt pans, a grid of evaporation beds between raised
 *   walks, fed by a brine channel with a little sluice, with raked salt stacked to dry along
 *   their edge. The seaward pans are the ones the spring tide takes;
 * - the salt trader's yard is on the east, with its counter and stacked salt. The trader sells
 *   the Dune Treads.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'saltreach',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Saltreach',
  climate: 'arid',
  legend: {
    ...TIDEWATER_LEGEND,
    // The town walls, the adobe houses, the brine well and the stacked salt.
    X: { tile: 'monastery-wall', flags: ['SOLID'], color: 0xc8a878 },
    V: { tile: 'adobe-house', flags: ['SOLID'], color: 0xd8b888 },
    O: { tile: 'fountain', flags: ['SOLID'], color: 0x8ab0c0 },
    j: { tile: 'stone-block', flags: ['SOLID'], color: 0xf4f2ea },
  },
  ground: [
    '########################################',
    '#bbbbbbbbbbbbbLLLLLLLLLLLbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbLLLLLLLLLLLbbbbbbbbbbbbbb#',
    '#bbbbbbbbbbbbbLLLLDLLLLLLbbbbbbbbbbbbbb#',
    '#bbbbbbbXXXXXXXXXX__XXXXXXXXXXbVVVVVVVb#',
    '#bbbbbbbXXXXXXXXXX__XXXXXXXXXXbVVVVVVVb#',
    '#bbbbbbbXXVVVbbbbbbbbbbbbVVVXXbVVVVVVVb#',
    '#bbbbbbbXXVVVbbbbbbbbbbbbVVVXXbVVVVVVVb#',
    '#bbbbbbbXXVDV____________bbbXXbVVVVVVVb#',
    '#bbbbbbbXXbbb____________bbbXXbVVVVVVVb#',
    '#bbbbbbbXXbbb____________bbbXXbkkkbkkkb#',
    '#bbb______bbb_____OO_____bbbXXbbbbbbbbb#',
    '#bbb______bbb_____OO_____bbbXXbbbbbbbbb#',
    '#bbb__bbXXVVV____________bbbXXbbbbbbbbb#',
    '______bbXXVVVbbbbbbbbbbbbbbbXXbbb_______',
    '______bbXXVVVbbbbbbbbbbbbbbbXXbbb_______',
    '______bbXXXXXXXXXXXXXXXXXX__XXbbb_______',
    '______bbXXXXXXXXXXXXXXXXXX__XXbbb_______',
    '#bbjjjbbbbjjjbbbbjjjbbbbbb_____________#',
    '#bbjjjbbbbjjjbbbbjjjbbbbbbbbbbbbbbbbbbb#',
    '#______________________~~~bbbbbbbbbbbbb#',
    '#_zzzzzb_zzzzzb_zzzzzb_~~~bbbbjjjbbbbbb#',
    '#_zzzzzb_zzzzzb_zzzzzb_WWWbbbbjjjbbjjjb#',
    '#_zzzzzb_zzzzzb_zzzzzb_~~~bbbbbbbbbjjjb#',
    '#______________________~~~bbbbbbbbbbbbb#',
    '#_zzzzzb_zzzzzb_zzzzzb_~~~bbbbbbbbbbbbb#',
    '#_zzzzzb_zzzzzb_zzzzzb_~~~bbbbbbbbbbbbb#',
    '#_zzzzzb_zzzzzb_zzzzzb_~~~bbbbbbbbbbbbb#',
    '#______________________~~~bbbbbbbbbbbbb#',
    '########################################',
  ],
  warps: [
    { id: 'hall-door', x: 18, y: 3, to: { areaId: 'saltreach-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'panhouse-door',
      x: 11,
      y: 8,
      to: { areaId: 'saltreach-panhouse', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'left', areaId: 'eveningtide-flats', offset: -2, range: [14, 18] },
    { edge: 'right', areaId: 'leeward-dunes', offset: -4, range: [14, 18] },
  ],
  objects: [
    { kind: 'npc', id: 'salt-trader', x: 34, y: 10, facing: 'down' },
    { kind: 'item', id: 'treads-rack', x: 33, y: 10, itemId: 'dune-treads', via: 'npc' },
    { kind: 'sign', id: 'town-sign', x: 3, y: 13, text: 'Saltreach. The square is through the west gate.' },
    { kind: 'sign', id: 'hall-sign', x: 13, y: 3, text: 'Saltreach Hall: bug and poison.' },
    { kind: 'sign', id: 'trader-sign', x: 30, y: 11, text: 'Salt trader: wide soles for the dunes.' },
    {
      kind: 'sign',
      id: 'well-sign',
      x: 17,
      y: 12,
      text: 'The brine well. Do not drink. Do not let your Kindrels drink.',
    },
    {
      kind: 'sign',
      id: 'pans-sign',
      x: 23,
      y: 19,
      text: 'The salt pans. Seaward pans on the west side. Walk on the walks.',
    },
    // Track ENTRY-tidewater: services, townsfolk and travellers.
    { kind: 'npc', id: 'pan-raker', x: 4, y: 24, facing: 'up' },
    { kind: 'npc', id: 'salt-carter', x: 30, y: 18, facing: 'down' },
    { kind: 'npc', id: 'hall-buzz', x: 25, y: 3, facing: 'left' },
    { kind: 'npc', id: 'dune-scout', x: 37, y: 14, facing: 'left' },
    { kind: 'npc', id: 'tea-seller', x: 15, y: 9, facing: 'down' },
    { kind: 'npc', id: 'pan-child', x: 10, y: 26, facing: 'up', wander: { radius: 2 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'brine-healer', x: 27, y: 20, facing: 'left' },
    { kind: 'npc', id: 'gull-watcher', x: 20, y: 19, facing: 'up', wander: { radius: 3 } },
    // TOWNLIFE-tidewater: the pan reeve, whose seaward salt goes missing at night.
    { kind: 'npc', id: 'pan-reeve', x: 12, y: 20, facing: 'down' },
    pickup(38, 1, 'remedy-tonic', { hidden: true }),
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});

/** The mending house inside the walls, the store outside the west gate (track WD-CORE). */
export const AREA = withServices(TOWN, {
  care: { x: 20, y: 6 },
  store: { x: 2, y: 5 },
});
