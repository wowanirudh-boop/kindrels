/**
 * Quarrytown (world-regions draft §9; track TOWNLIFE-iron-capital): a crescent of dusty ground
 * under the quarry face. The north of the map is the face itself, cut in three benches joined by
 * haul ramps, with the crane on the top bench and the mine door, down to the deep mines, cut
 * into the middle bench behind timber posts. The town curls round the foot of the face: the water
 * tank and the poison hall on the west horn, where the only road comes in; the foreman's shed
 * (the Survey Pick on its rack), the mending house and the store along the inner curve; long,
 * low adobe rows on the outer curve; the miners' canteen on the east horn; and a dry wash
 * running down from the face through the town to the spoil heaps.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { IRON_CAPITAL_LEGEND } from './legend';

/** Quarrytown's own ground: adobe rows with flat roofs, the cut benches, the tank and the wash. */
const LEGEND = {
  ...IRON_CAPITAL_LEGEND,
  A: { tile: 'adobe-house', flags: ['SOLID'], color: 0xc89a6a },
  F: { tile: 'roof', color: 0xb98a5c },
  N: { tile: 'roof', color: 0x9a5a3a },
  M: { tile: 'roof', color: 0x8c8c94 },
  H: { tile: 'house', flags: ['SOLID'], color: 0x9a7a58 },
  E: { tile: 'plateau-dust', color: 0xbaa078 },
  c: { tile: 'packed-sand', color: 0xe2cfa0 },
  Q: { tile: 'stone-block', flags: ['SOLID'], color: 0x8a8f94 },
  I: { tile: 'pillar', flags: ['SOLID'], color: 0x6a5038 },
} as const;

const TOWN = defineArea({
  id: 'quarrytown',
  regionId: 'iron-capital',
  kind: 'town',
  name: 'Quarrytown',
  climate: 'arid',
  legend: LEGEND,
  ground: [
    '############################################',
    '############################################',
    '############EEEOOEEEEOEEOOEEEECE############',
    '############EEEEEEEEEEEEEEEEEEEE############',
    '#############u##############################',
    '#############u##################IDI#########',
    '#######ECEOOEEEEEEOOEEEEEEEEEEEEEEEEEE######',
    '#######EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE######',
    '####################################u#######',
    '####EEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE###',
    '#######u####################################',
    '#yQQQQyu############################AAAAAAy#',
    '#yQwwQyy############################AAAAAAy#',
    '__QQQQyyBBBBB##################yyyccAADAAAy#',
    '___yyyyyBBBBBBByyyyyyyyyyyyyyyyyyyccyyyyyyy#',
    '________BBBBBBByyyyyyyyyyyyyyyyyyyc________#',
    '________BBBDBBByyyyyyyHHHHyyyyyyyyc________#',
    '___yyyy________yyyyyyyHHHHyyyyyyyyc_yyyyyyy#',
    '#AAAAAy________yyyyyyyHDHHyyyyyy____yAAAAAy#',
    '#AAAAAyyyyyyyy_yyyyyyyyyyyyyyyyy____yAAAAAO#',
    '####yyyyAAAAAA___________________yccyyyy####',
    '####OOyyAAAAAA___________________yccyyyy####',
    '########yyyyyyyyyyyyyyyyyyyyyyyyyyccOOyy####',
    '########yyyyyyyyAAAAAAAAyAAAAAAAyycc########',
    '########OyyyyyyyAAAAAAAAyAAAAAAAyycc########',
    '#############yyyyyyyyyyyyyyyyyyyyycc########',
    '#############yyyyyyyyyyyyyyyyyy###cc########',
    '#############OOyyyyyyyyyyyyyyOO###cc########',
    '##################################cc########',
    '############################################',
  ],
  overhead: [
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                    NNNNNN  ',
    '                                    NNNNNN  ',
    '        rrrrr                               ',
    '        rrrrrrr                             ',
    '        rrrrrrr                             ',
    '                      MMMM                  ',
    '                      MMMM                  ',
    ' FFFFF                               FFFFF  ',
    '                                            ',
    '        FFFFFF                              ',
    '                                            ',
    '                                            ',
    '                FFFFFFFF FFFFFFF            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
  ],
  warps: [
    { id: 'hall-door', x: 11, y: 16, exit: 'down', to: { areaId: 'quarry-hall', warpId: 'entrance' } },
    { id: 'mine-door', x: 33, y: 5, exit: 'down', to: { areaId: 'deep-mines', warpId: 'quarry-stair' } },
    {
      id: 'shed-door',
      x: 23,
      y: 18,
      exit: 'down',
      to: { areaId: 'quarrytown-foremans-shed', warpId: 'entrance' },
    },
    {
      id: 'canteen-door',
      x: 38,
      y: 13,
      exit: 'down',
      to: { areaId: 'quarrytown-canteen', warpId: 'entrance' },
    },
  ],
  seams: [{ edge: 'left', areaId: 'quarry-track', offset: 0, range: [13, 18] }],
  objects: [
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'quarry-medic', x: 15, y: 19, facing: 'right' },
    pickup(9, 23, 'keen-orb', { hidden: true, qty: 2 }),
    { kind: 'sign', id: 'town-sign', x: 3, y: 14, text: 'Quarrytown.' },
    { kind: 'sign', id: 'hall-sign', x: 13, y: 17, text: 'Quarry Hall: poison.' },
    { kind: 'sign', id: 'mine-sign', x: 31, y: 6, text: 'Deep mines: bring a lantern.' },
    { kind: 'item', id: 'pick-rack', x: 26, y: 18, itemId: 'survey-pick' },
    { kind: 'npc', id: 'quarry-foreman', x: 25, y: 19, facing: 'right' },
    { kind: 'sign', id: 'cut-sign', x: 6, y: 12, text: 'The cut: stone for the Citadel walls.' },
    {
      kind: 'sign',
      id: 'tank-sign',
      x: 1,
      y: 11,
      text: 'Water tank. One can a household a day. The Ministry’s crews drink first.',
    },
    { kind: 'npc', id: 'quarry-driller', x: 15, y: 7, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'quarry-kid', x: 20, y: 26, facing: 'right', wander: { radius: 2 } },
    { kind: 'npc', id: 'quarry-miner', x: 35, y: 7, facing: 'left' },
    { kind: 'npc', id: 'quarry-surveyor', x: 21, y: 15, facing: 'down' },
    { kind: 'npc', id: 'quarry-cook', x: 40, y: 14, facing: 'left', wander: { radius: 2 } },
  ],
  spawn: { x: 21, y: 20, facing: 'down' },
});

/** The mending house (red roof) and the store (blue roof) on the inner curve, facing the road. */
export const AREA = withServices(TOWN, { care: { x: 16, y: 15 }, store: { x: 27, y: 15 } });
