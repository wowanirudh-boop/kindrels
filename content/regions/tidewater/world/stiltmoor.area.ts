/**
 * Stiltmoor (track T21; reworked by track TOWNLIFE-tidewater): the stilt town at the delta mouth,
 * built as islands of planks over open water and joined by narrow piers. It is not a street.
 *
 * - The landing from Cradlewater (west) opens onto the Tide Square. The old tide gauge stands in
 *   the middle of the square; its red line is where the spring tides reach.
 * - Gatekeeper Ilse keeps the little sluice gate south of the landing.
 * - The boatwright's yard lies south of the square: counter, sheds and slipway.
 * - The crooked pier runs east to the net loft (mending house, tide office), turns south to the
 *   fish market, then turns east again out to Glasswater Flats.
 * - Across open water, reached only by skiff, stand the hall (the island south-west, past the
 *   boatyard sheds) and the catacomb stair among the old ruins (north-east islet). Gull Rock, a
 *   reed islet north-west, belongs to the birds.
 * - The Wrack is a mud bar south-east of the market.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'stiltmoor',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Stiltmoor',
  climate: 'coast',
  legend: {
    ...TIDEWATER_LEGEND,
    // The old tide gauge, the boatyard crane, the slipway planks and reed tufts on the islands.
    O: { tile: 'pillar', flags: ['SOLID'], color: 0xb8ae98 },
    j: { tile: 'crane', flags: ['SOLID'], color: 0x7a5a3a },
    C: { tile: 'dock', color: 0x9a7048 },
    N: { tile: 'reedbed', color: 0x5a8a44 },
  },
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T~.NNN.....~~~~~~~~~~~~~=====~~~~y=######=yT',
    'T~.NNN..NN.~~~~~~~~~~~~~~=HHH~~~~y=######=yT',
    'T~......NN.~~~~~~~~~~~~~~=HHH~~~~==######==T',
    'T~....##...~~~~~~~~~~~~~~=HHH~~~~==##u###==T',
    'T~~~~~~~~~~~~~~~~~~~~~~HHH======~==========T',
    'T~~~~~~~~~~~~~~~~~~~~~~HHH======~==========T',
    'T~~~~~~~~~~~~~~~~~~~~~~HDH======~~~~~~~~~~~T',
    'T========~~~~~~~~~~~~~~=========~~~~~~~~~~~T',
    'T==================~~~~=========~~~~~~~~~~~T',
    'T===============================~~~~~~~~~~~T',
    'T===============================~~~~~~~~~~~T',
    'T============OO=================~~~~~~~~~~~T',
    'T============OO====~=~~~~~~~~~==~~~~~~~~~~~T',
    '===================~=~~~~~~~~~==~~~~========',
    '===================~=~~~~~~~~~==~~~~========',
    '===================~=~~~~~~~~~==~~~~========',
    'T~WWW~==========~~=====~~~~~~~==~~~~===~~~~T',
    'T~~H===kkkkkkkCj~~~HHHH~~~~~~~==~~~~===~~~~T',
    'T~~HHHHHHHHHHHCC~~~HHHH~==============.....T',
    'T~~HHHHHHHHHHHCC~~~HHHH~=kk=kk========.....T',
    'T~~HHHHHHHHHHHCC~~~~~~~~==============.....T',
    'T~~HHHHHHHHHHHCC~~~~~~~~==============.....T',
    'T~~~~~~~~~~~~~~~~~~~~~~~HHHHH==HHHH===.....T',
    'T==LLLLLLLLLL===~~~~~~~~HHHHH=~HHHH~~~.....T',
    'T==LLLLLLLLLL===~~~~~~~~HHHHH~~HHHH~~~..NN.T',
    'T==LLLLDLLLLL===~~~~~~~~~~~~~~~~~~~~~~..NN.T',
    'TNN===========NN~~~~~~~~~~~~~~~~~~~~~~.....T',
    'TNN===========NN~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  warps: [
    { id: 'hall-door', x: 7, y: 26, to: { areaId: 'stiltmoor-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'catacomb-stair',
      x: 37,
      y: 4,
      to: { areaId: 'drowned-catacombs', warpId: 'stiltmoor-stair' },
      exit: 'down',
    },
    {
      id: 'tide-office-door',
      x: 24,
      y: 7,
      to: { areaId: 'stiltmoor-tide-office', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'right', areaId: 'glasswater-flats', offset: 6, range: [14, 17] },
    // The gate village (Cradlewater) lies west; the hub's east arch opens there.
    { edge: 'left', areaId: 'cradlewater', offset: -4, range: [14, 17] },
  ],
  objects: [
    { kind: 'item', id: 'skiff-rack', x: 10, y: 18, itemId: 'reed-skiff', via: 'npc' },
    { kind: 'npc', id: 'boatwright', x: 8, y: 18, facing: 'up' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 1,
      y: 13,
      text: 'Stiltmoor. The hall is on the island across the water, south-west. Skiffs at the boatyard, south of the square.',
    },
    { kind: 'sign', id: 'workshop-sign', x: 5, y: 18, text: 'Boatwright: reed skiffs.' },
    { kind: 'sign', id: 'hall-sign', x: 10, y: 27, text: 'Stiltmoor Hall: water and grass.' },
    {
      kind: 'sign',
      id: 'gauge-sign',
      x: 15,
      y: 13,
      text: 'The old tide gauge. The red line is the spring tide. This year it went over the line twice.',
    },
    { kind: 'sign', id: 'market-sign', x: 24, y: 19, text: 'Fish market. East pier to Glasswater Flats.' },
    { kind: 'sign', id: 'stair-sign', x: 36, y: 5, text: 'The old catacomb stair. No light below.' },
    // Track ENTRY-tidewater: the people of the piers.
    { kind: 'npc', id: 'stilt-carpenter', x: 22, y: 17, facing: 'up' },
    { kind: 'npc', id: 'dock-crier', x: 12, y: 15, facing: 'down' },
    { kind: 'npc', id: 'hall-watcher', x: 6, y: 16, facing: 'down' },
    { kind: 'npc', id: 'fish-seller', x: 27, y: 20, facing: 'down' },
    { kind: 'npc', id: 'lamp-lighter', x: 25, y: 9, facing: 'down' },
    { kind: 'npc', id: 'house-mover', x: 33, y: 21, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'flats-guide', x: 40, y: 19, facing: 'up' },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'gatekeeper', x: 3, y: 16, facing: 'down' },
    { kind: 'npc', id: 'dock-cook', x: 16, y: 14, facing: 'left' },
    { kind: 'npc', id: 'gull-child', x: 14, y: 10, facing: 'down', wander: { radius: 2 } },
    // TOWNLIFE-tidewater: the gauge keeper's errand (a catch quest) and a boy on the Wrack.
    { kind: 'npc', id: 'gauge-keeper', x: 12, y: 12, facing: 'right' },
    { kind: 'npc', id: 'wrack-boy', x: 41, y: 21, facing: 'left' },
    { kind: 'sign', id: 'gnawed-stilt', x: 42, y: 27, text: 'An old stilt, gnawed thin near the mud.' },
    pickup(42, 6, 'keen-orb', { hidden: true }),
  ],
  spawn: { x: 2, y: 15, facing: 'right' },
});

/** The mending house on the net loft and the store by the landing (track WD-CORE). */
export const AREA = withServices(TOWN, {
  care: { x: 26, y: 6 },
  store: { x: 2, y: 8, sign: { x: 6, y: 12 } },
});
