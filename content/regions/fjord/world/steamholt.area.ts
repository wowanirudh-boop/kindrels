/**
 * Steamholt (track R4): the hot-spring spa town on the vents. Bath pools fill the south side.
 * The fire hall stands on the plaza. Dune Treads, for the black-sand flats to the east, are
 * handed out by the spa.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'steamholt',
  regionId: 'fjord',
  kind: 'town',
  name: 'Steamholt',
  climate: 'hot',
  legend: FJORD_LEGEND,
  ground: [
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
    'RvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvR',
    'RvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvR',
    'RvvvvvvvvvvvvvvLLLLLLLLLLvvvvvvvvvvvvvvR',
    'RvvHHHHHvHHHHvvLLLLLLLLLLvvvHHHHHvHHHHvR',
    'RvvHHHHHvHHHHvvLLLLLLLLLLvvvHHHHHvHHHHvR',
    'RvvHHHHHvHHHHvvLLLLLLLLLLvvvHHHHHvHHHHvR',
    'RvvHHHHHvHHHHvvLLLLLLLLLLvvvHHHHHvHHHHvR',
    'RvvvvvvvvvvvvvvLLLLLDLLLLvvvvvvvvvvvvvvR',
    'RvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvR',
    'RvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvR',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv',
    'RvRvvvvvvvvvvvvvvvvvvvRvvvvvvvvvvvRvvvvR',
    'RvvvvvssssssvvvvvRvvvvvvvvvsssssssvvvvvR',
    'RvvvssssssssssRvvvvvRvvvvssssssssssvvvvR',
    'RvvvsssssssssssRvvvvvvvvssssssssssssvvvR',
    'RvvssssssssssssvvvvRvvvvssssssssssssvvvR',
    'RvvssssssssssssvvvvvvvvvssssssssssssvvvR',
    'RvvssssssssssssRvvvvvvvvvssssssssssvvvvR',
    'RvvvssssssssssvvvvRvvvvvvvvssssssvvvvvvR',
    'RvvvvvvssssssvvvvvvvvvvvvvvvvvvvvvvvvvvR',
    'RvvvvvvRvRvvvvvvvvvvRvvvRvvvvvvvvvvvRRvR',
    'RRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRR',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                                        ',
    '               rrrrrrrrrr               ',
    '   rrrrr rrrr  rrrrrrrrrr   rrrrr rrrr  ',
    '   rrrrr rrrr  rrrrrrrrrr   rrrrr rrrr  ',
    '   rrrrr rrrr  rrrrrrrrrr   rrrrr rrrr  ',
    '         rrrr  rrrrrrrrrr         rrrr  ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 20, y: 8, to: { areaId: 'steamholt-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'vent-fields', offset: 1, range: [11, 15] },
    { edge: 'right', areaId: 'basalt-flats', offset: 1, range: [11, 15] },
  ],
  objects: [
    { kind: 'item', id: 'treads-pickup', x: 18, y: 16, itemId: 'dune-treads' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 10, text: 'Steamholt. Please wash before bathing.' },
    { kind: 'sign', id: 'hall-sign', x: 18, y: 9, text: 'Steamholt Hall: fire.' },
    { kind: 'sign', id: 'spa-sign', x: 19, y: 18, text: 'Spa: sand treads for the black dunes.' },
    // Townsfolk (track ENTRY-fjord). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-fjord).
    { kind: 'npc', id: 'bather', x: 10, y: 15, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'spa-cook', x: 33, y: 9, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'vent-tender', x: 36, y: 10, facing: 'left' },
    { kind: 'npc', id: 'resting-miner', x: 16, y: 20, facing: 'up' },
    { kind: 'npc', id: 'towel-runner', x: 22, y: 16, facing: 'left' },
    { kind: 'npc', id: 'dune-walker', x: 37, y: 9, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'old-torun', x: 28, y: 13, facing: 'down' },
    pickup(38, 24, 'mending-salve', { qty: 2, hidden: true }),
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});

/** The mending house and the store (track WD-fjord, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 4 }, store: { x: 28, y: 4 } });
