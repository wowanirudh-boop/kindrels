/**
 * Upriver Mill (track R1): the plains town where the floodplain meets the foothills. The millwright
 * hands over the Grapple Line, which the headwater cliffs need. The doubles hall stands on the north-east
 * bank; the road north climbs into Headwater Pass.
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
  legend: TIDEWATER_LEGEND,
  ground: [
    'YYYYYYYYYYYYYYYYYY____YYYYYYYYYYYYYYYYYY',
    'YGGGGGGGGGGGGGGGGG____GGGGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGG____GGGGGGLLLLLLLLLGGY',
    'YGGGGGGGGGHHHHHGGG____GGGGGGLLLLLLLLLGGY',
    'YGGGHHHHHGHHHHHGGG____GGGGGGLLLLLLLLLGGY',
    'YGGGHHHHHGHHHHHGGG____GGGGGGLLLLDLLLLGGY',
    'YGGGHHHHHGGGGGGGGG____GGGGGGGGGG__GGGGGY',
    'YGGGGGGGGGGGGGGGGG____GGGGGGGGGG__GGGGGY',
    'YGGGGGGGGGGGGGGGGG____GGGGGGGGGG__GGGGGY',
    'YGGGGGGGGGGGGGGGGG____GGGGGGGGGG__GGGGGY',
    'YGGGGGGGGGGGGGGGPP____PPPPGGGGGG__GGGGGY',
    'YGGGGGGGkkkkGGGGPP____PPPPGGGGGG__GGGGGY',
    '________kkkk__________PPPP______________',
    '______________________PPPP______________',
    'Y__________________PPPPPPP______________',
    'YGGGGGGGGGGGGGGGPPPPPPPPPPGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGUUUGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGUUUGGGGGGGGGGGGGGY',
    'YGGGHHHHHGGGGGGGGGGGGG~~GGGGGGHHHHHGGGGY',
    'YGGGHHHHHGGGGGGGGGGGGG~~GGGGGGHHHHHGGGGY',
    'YGGGHHHHHGGGHHHHHHGGGG~~GGGGGGHHHHHGGGGY',
    'YGGGkkGkkGGGHHHHHHGGGG~~GGGGGGHHHHHGGGGY',
    'YGGGGGGGGGGGHHHHHHGGGG~~GGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGHHHHHHGGGG~~GGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGG~~GGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGG~~GGGGGGGGGGGGGGGY',
    'YGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGY',
    'YYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYY',
  ],
  overhead: [
    '                                        ',
    '                                        ',
    '                            rrrrrrrrr   ',
    '          rrrrr             rrrrrrrrr   ',
    '    rrrrr rrrrr             rrrrrrrrr   ',
    '    rrrrr rrrrr                         ',
    '    rrrrr                               ',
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
    '    rrrrr                     rrrrr     ',
    '    rrrrr                     rrrrr     ',
    '    rrrrr   rrrrrr            rrrrr     ',
    '            rrrrrr            rrrrr     ',
    '            rrrrrr                      ',
    '            rrrrrr                      ',
    '                                        ',
    '                                        ',
    '                                        ',
    '                                        ',
  ],
  warps: [
    { id: 'hall-door', x: 32, y: 5, to: { areaId: 'upriver-mill-hall', warpId: 'entrance' }, exit: 'down' },
  ],
  seams: [
    { edge: 'left', areaId: 'ricegrass-floodplain', offset: 2, range: [12, 14] },
    { edge: 'up', areaId: 'headwater-pass', offset: -2, range: [18, 22] },
  ],
  objects: [
    { kind: 'npc', id: 'millwright', x: 9, y: 10, facing: 'down' },
    { kind: 'item', id: 'grapple-rack', x: 10, y: 11, itemId: 'grapple-line', via: 'npc' },
    { kind: 'sign', id: 'town-sign', x: 2, y: 11, text: 'Upriver Mill.' },
    { kind: 'sign', id: 'hall-sign', x: 30, y: 7, text: 'Upriver Mill Hall: doubles.' },
    {
      kind: 'sign',
      id: 'mill-sign',
      x: 14,
      y: 11,
      text: 'Millwright: ropes and hooks for the headwater cliffs.',
    },
    // Track ENTRY-tidewater: services, townsfolk and travellers.
    { kind: 'npc', id: 'miller-apprentice', x: 14, y: 9, facing: 'down' },
    { kind: 'npc', id: 'twin-fan', x: 25, y: 10, facing: 'down' },
    { kind: 'npc', id: 'pass-climber', x: 36, y: 12, facing: 'left' },
    { kind: 'npc', id: 'race-watcher', x: 21, y: 18, facing: 'right' },
    { kind: 'npc', id: 'rice-farmer', x: 15, y: 25, facing: 'up', wander: { radius: 1 } },
    { kind: 'npc', id: 'herder', x: 28, y: 25, facing: 'up', wander: { radius: 2 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'old-miller', x: 5, y: 8, facing: 'down' },
    { kind: 'npc', id: 'flour-child', x: 12, y: 14, facing: 'down', wander: { radius: 2 } },
    pickup(38, 26, 'rekindle-spark', { hidden: true }),
  ],
  spawn: { x: 2, y: 12, facing: 'right' },
});

/** The mending house and the store (track WD-CORE, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 30, y: 18 }, store: { x: 4, y: 18 } });
