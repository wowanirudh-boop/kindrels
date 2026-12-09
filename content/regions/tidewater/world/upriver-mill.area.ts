/**
 * Upriver Mill (track R1; reworked by track TOWNLIFE-tidewater): the plains village where the
 * floodplain meets the foothills, split in two by the mill race. It is not built along a street:
 *
 * - the race runs from the north-east corner to the south-west corner. The wheel turns on it beside the
 *   mill house, where Miller Vane works the stones;
 * - on the west bank are the village green with its well, the millwright's counter (the Grapple
 *   Line), the farmsteads, the hedged crop plots and the store; the road from the floodplain comes in on
 *   the west, and the pass road leaves north up the west bank;
 * - the footbridge crosses to the east bank: the mending house, the herders' fold to the north,
 *   the orchard, and at the south end the doubles hall. The ford's stepping stones cross further
 *   south.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'upriver-mill',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Upriver Mill',
  climate: 'plains',
  legend: {
    ...TIDEWATER_LEGEND,
    // The well, the crop rows, the fold's fences, the orchard and the ford's stepping stones.
    O: { tile: 'fountain', flags: ['SOLID'], color: 0x8ab0c0 },
    q: { tile: 'crop-rows', flags: ['SOLID'], color: 0x9aa84a },
    F: { tile: 'fence', flags: ['SOLID'], color: 0x8a6a48 },
    t: { tile: 'orchard-tree', flags: ['SOLID'], color: 0x5a8a3a },
    I: { tile: 'stone-path', color: 0xa8a090 },
  },
  ground: [
    'YYYYYYYYYYYYYYYYYY____YYYYY~~~YYYYYYYYYY',
    'YGGGGGGGGGGGGGGGGG___GGGGGG~~~FFFFFFFFGY',
    'YGHHHHHHGYYYYYYYGG___GGGGGG~~~FGGGGGGFGY',
    'YGHHHHHHGYqqqqqYGG___GGGGG~~~G_GGGGGGFGY',
    'YGHHHHHHGYqqqqqYGG___GGGGG~~~GFGGGGGGFGY',
    'YGGGGGGGGYqqqqqYGG___GGGG~~~GGFFFFFFFFGY',
    'YGGGGGGGGYqqqqqYGG___GGGG~~~GGGGGGGGGGGY',
    'YGGGGGGGGYYYYYYYGG___GGG~~~GGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGG___GGG~~~GGGGGGGGGGGGY',
    'YGGGGGGGGGkkkkGGGG___GGG~~~GGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGG___HHH~~~GGGGGGGGGGGGGY',
    'YGGGGGGGG_________GGHHHU~~GGGGGGGGGGGGGY',
    '__________GGGGGGG_GGHDHU~~__________GGGY',
    '__________GGOOGGG_GGGGG~~~_GGGG_GGGGGGGY',
    'YGGGGGGGG_GGOOGGG_GGGG~~~G_GGGG_GGGGGGGY',
    'YYYYYGGGG_GGGGGGG_GGG=====_GGGG_GttGGGGY',
    'YGHHHHHGG_GGGGGGG_GGG~~~GGGGGGG_GttGGGGY',
    'YGHHHHHGG_________GGG~~~GGGGGGG_GGGGttGY',
    'YGHHHHHGGGGGGGGGGGGG~~~GGGGGGGG_GGGGttGY',
    'YGHHHHHGGGGGGGGGGGGG~~~GGGGGGGG_GttGGGGY',
    'YGGGGGGGGGGGGGGGGGG~~~GGGGGGGGG_GttGGGGY',
    'YGYYYYYY_YYYYYGGGGG~~~GGGGGGGGG__GGGGGGY',
    'YGYqqqqqqqqqqYGGGGIIIGGGGGGGLLLLLLLLLGGY',
    'YGYqqqqqqqqqqYGGGG~~~GGGGGGGLLLLLLLLLGGY',
    'YGYqqqqqqqqqqYGGG~~~GGGGGGGGLLLLLLLLLGGY',
    'YGYYYYYYYYYYYYGGG~~~GGGGGGGGLLLLDLLLLGGY',
    'YGGGGGGGGGGGGGGG~~~GGGGGGGGG_________GGY',
    'YYYYYYYYYYYYYYYY~~~YYYYYYYYYYYYYYYYYYYYY',
  ],
  warps: [
    { id: 'hall-door', x: 32, y: 25, to: { areaId: 'upriver-mill-hall', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'millhouse-door',
      x: 21,
      y: 12,
      to: { areaId: 'upriver-mill-millhouse', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'left', areaId: 'ricegrass-floodplain', offset: 2, range: [12, 14] },
    { edge: 'up', areaId: 'headwater-pass', offset: -2, range: [18, 22] },
  ],
  objects: [
    { kind: 'npc', id: 'millwright', x: 11, y: 8, facing: 'down' },
    { kind: 'item', id: 'grapple-rack', x: 12, y: 9, itemId: 'grapple-line', via: 'npc' },
    {
      kind: 'sign',
      id: 'town-sign',
      x: 3,
      y: 11,
      text: 'Upriver Mill. The hall is over the footbridge, east bank.',
    },
    { kind: 'sign', id: 'hall-sign', x: 37, y: 26, text: 'Upriver Mill Hall: doubles.' },
    {
      kind: 'sign',
      id: 'mill-sign',
      x: 14,
      y: 9,
      text: 'Millwright: ropes and hooks for the headwater cliffs.',
    },
    { kind: 'sign', id: 'race-jam', x: 24, y: 16, text: 'The mill race runs past, fast and brown.' },
    // Track ENTRY-tidewater: services, townsfolk and travellers.
    { kind: 'npc', id: 'miller-apprentice', x: 19, y: 13, facing: 'down' },
    { kind: 'npc', id: 'twin-fan', x: 30, y: 20, facing: 'down' },
    { kind: 'npc', id: 'pass-climber', x: 21, y: 2, facing: 'left' },
    { kind: 'npc', id: 'race-watcher', x: 25, y: 14, facing: 'left' },
    { kind: 'npc', id: 'rice-farmer', x: 12, y: 26, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'herder', x: 33, y: 3, facing: 'up', wander: { radius: 2 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'old-miller', x: 8, y: 6, facing: 'down' },
    { kind: 'npc', id: 'flour-child', x: 14, y: 16, facing: 'down', wander: { radius: 2 } },
    // TOWNLIFE-tidewater: the wheelwright, whose wheel has stopped.
    { kind: 'npc', id: 'wheelwright', x: 19, y: 11, facing: 'right' },
    pickup(38, 26, 'rekindle-spark', { hidden: true }),
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});

/** The store on the west bank and the mending house on the east bank (track WD-CORE). */
export const AREA = withServices(TOWN, { care: { x: 33, y: 7 }, store: { x: 2, y: 6 } });
