/**
 * Pinecrest (track R4): the pine-forest town on the edge of the moor, where the island hops
 * begin. The climbers' hut keeps the Grapple Line. The ghost hall stands north of the main
 * street. A trail north climbs a cliff wall onto the glacier field; the east dock reaches the
 * pine islands.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { FJORD_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'pinecrest',
  regionId: 'fjord',
  kind: 'town',
  name: 'Pinecrest',
  climate: 'forest',
  legend: FJORD_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTT_____TTTTTTTTTTTTTTTTT',
    'TnnnnnnnTnnnnnnTnn_____nnTnnnnnTTnTnnnnT',
    'TnTnnnnnnnnTTTTTTT_____nnTTTnTnnTnnnnnTT',
    'TnnnnTnnnnnnnnnnnn_____nLLLLLLLLLLnnTTTT',
    'TnnHHHHHnTHHHHHnnn_____nLLLLLLLLLLTTnTnT',
    'TnTHHHHHTnHHHHHnnn_____nLLLLLLLLLLTnnTnT',
    'TnnHHHHHTnHHHHHnTn_____nLLLLLLLLLLnnTnTT',
    'TnnHHHHHnnHHHHHnnn_____nLLLLLLLLLLnnTTTT',
    'TTnnnnnnnnnnnnTnnn_____nLLLLLDLLLLnTnnnT',
    'TnnnTnnnnnnTnnnTnn_____TnnTnn_nnnnnnnnnT',
    'TnnnnnnnnnTnnTnnnn_____Tnnnnn_nnnnnnTnnT',
    '___nnnnnnnnTTnTnTT_____TnTTnn_nTTnTnn___',
    '________________________________________',
    '________________________________________',
    '___TnnnTnnnnnnnnnTTTnnnnnnnTnnnnnTnTn___',
    'TnnnnTnnnnnTnnnnTnnTnnnnnTnnnnnTnnTTnnnT',
    'TnTHHHHHTnnnnnnnTnnnnnnnTTHHHHHnTHHHHHnT',
    'TTnHHHHHnnHHHHHHHHHHnnTnTnHHHHHnnHHHHHnT',
    'TnnHHHHHTTHHHHHHHHHHTnnTTnHHHHHnnHHHHHTT',
    'TnnHHHHHnnHHHHHHHHHHnnTTnnHHHHHnnHHHHHnT',
    'TnnnnnnnnnHHHHHHHHHHnTnnnTnnTnnnnnTnnTTT',
    'TnnnTTnnnnnnnTnnnTTnnnnTnTnTTnTTTnnnnnTT',
    'TnnnnnnTnnTTnnnnnnnnnnTnnnnnnnnnnTnnnnnT',
    'TnnnnnnnnnnTTTnnnnnnTnnnnTTnTnTTnTnnnnnT',
    'TnnnnnnnnnnnTnnTnnnTnnnnnnTnnTnTnnnnnnnT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                                        ',
    '                        rrrrrrrrrr      ',
    '   rrrrr  rrrrr         rrrrrrrrrr      ',
    '   rrrrr  rrrrr         rrrrrrrrrr      ',
    '   rrrrr  rrrrr         rrrrrrrrrr      ',
    '                        rrrrrrrrrr      ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '   rrrrr                  rrrrr  rrrrr  ',
    '   rrrrr  rrrrrrrrrr      rrrrr  rrrrr  ',
    '   rrrrr  rrrrrrrrrr      rrrrr  rrrrr  ',
    '   rrrrr  rrrrrrrrrr      rrrrr  rrrrr  ',
    '          rrrrrrrrrr                    ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 29, y: 8, to: { areaId: 'pinecrest-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'up', areaId: 'glacier-field', offset: 0, range: [18, 23] },
    { edge: 'right', areaId: 'pine-isles', offset: 2, range: [11, 15] },
    { edge: 'left', areaId: 'heather-moor', offset: 1, range: [11, 15] },
  ],
  objects: [
    { kind: 'item', id: 'grapple-line-pickup', x: 21, y: 15, itemId: 'grapple-line' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 11, text: 'Pinecrest. Climbers welcome.' },
    { kind: 'sign', id: 'hut-sign', x: 20, y: 16, text: 'Climbers hut: grapple lines for the cliffs.' },
    { kind: 'sign', id: 'hall-sign', x: 27, y: 10, text: 'Pinecrest Hall: ghost.' },
    { kind: 'sign', id: 'trail-sign', x: 17, y: 10, text: 'North: the glacier field. Bring a line.' },
    // Townsfolk (track ENTRY-fjord). The mending house (red roof) and the store (blue roof)
    // are stamped on below (track WD-fjord).
    { kind: 'npc', id: 'climber', x: 22, y: 16, facing: 'left' },
    { kind: 'npc', id: 'woodcutter', x: 2, y: 15, facing: 'right', wander: { radius: 1 } },
    { kind: 'npc', id: 'lantern-kid', x: 31, y: 9, facing: 'left' },
    { kind: 'npc', id: 'tea-seller', x: 15, y: 15, facing: 'up' },
    { kind: 'npc', id: 'resin-tapper', x: 34, y: 10, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'glacier-guide', x: 16, y: 10, facing: 'right' },
    { kind: 'npc', id: 'old-climber', x: 28, y: 22, facing: 'up', wander: { radius: 2 } },
    // NPC-REGION: living NPCs and pickups.
    { kind: 'npc', id: 'wise-sigga', x: 24, y: 13, facing: 'down' },
    pickup(36, 4, 'field-orb', { qty: 2 }),
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});

/** The mending house and the store (track WD-fjord, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 4 }, store: { x: 10, y: 4 } });
