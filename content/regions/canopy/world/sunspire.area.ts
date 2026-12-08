/**
 * Sunspire (track R5): the championship venue, a sun-bleached terraced plaza above the caldera. The
 * arena court fills its north half; the vent stair from the lava tubes comes up in the south-west.
 * No script yet: the venue hook is named in scripts.ts.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'sunspire',
  regionId: 'canopy',
  kind: 'venue',
  name: 'Sunspire',
  climate: 'hot',
  legend: CANOPY_LEGEND,
  ground: [
    '############################################',
    '#VVVVVVVVVVVV#VVVVVVVVVVVVVVVVVVVVVVVVVVVVV#',
    '#VVVVVVVVVKKKKKKKKKKKKKKKKKKKKKKKKVVVVVVVVV#',
    '#VVVVVVVVVKKKKKKKKKKKKKKKKKKKKKKKKVVVVVVVVV#',
    '#V#VVVVVVVKKppppppppppppppppppppKKVVVVVVVVV#',
    '#VVVVVVVVVKKppppppppppppppppppppKKVVVVVVVVV#',
    '#VVVVVVVVVKKpppKKppppppppppKKpppKKVVVVVVVVV#',
    '#VVVVVVVVVKKpppKKppppuuppppKKpppKKVVVVVVVVV#',
    '#VVVVVVVVVKKpppppppppuupppppppppKKVVVVVVVVV#',
    '#VVVVVVVVVKKppppppppppppppppppppKKV#VVVVVVV#',
    '#VVVVVVVVVKKppppppppppppppppppppKKVVVVVVVVV#',
    '#VVVVVVVVVKKppppppppppppppppppppKKVVVVVVVVV#',
    '#VVVVVVVVVKKppppppppppppppppppppKKVVVVVVVVV#',
    '#VVVVVVVVVKKppppppppppppppppppppKKVVVVVVVVV#',
    '#VVVVVVVVVKKKKKKKKKKppppKKKKKKKKKKVVVVVVVVV#',
    '#VVVVVVVVVKKKKKKKKKKppppKKKKKKKKKKVVVVVV#VV#',
    '#VppppppppppppppppppppppppppppppppppppppppV#',
    '#VppppppppppppppppppppppppppppppppppppppppV#',
    '#VppHHHHHppppppppppppppppppppppppppHHHHHppV#',
    '#VppHHHHHppppppppppppppppppppppppppHHHHHppV#',
    '##ppHHHHHppppppppppppppppppppppppppHHHHHppV#',
    '#VppppppppppppppppppppppppppppppppppppppppV#',
    '#VppppppppppppppppppppppppppppppppppppppppV#',
    '#VppppppppppppppppppppppppppppppppppppppppV#',
    '#VppppDpppppppppppppppppppppppppppppppppppV#',
    '##pppppppppppppppppppppppppppppppppppppppp##',
    '#VppppppppppppppppppppppppppppppppppppppppV#',
    '#VppppppppppppppppppppppppppppppppppppppppV#',
    '#VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV#',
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
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '                                            ',
    '    rrrrr                          rrrrr    ',
    '    rrrrr                          rrrrr    ',
    '    rrrrr                          rrrrr    ',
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
  ],
  warps: [
    { id: 'vent-stair', x: 6, y: 24, to: { areaId: 'lava-tubes', warpId: 'sunspire-vent' }, exit: 'up' },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    pickup(41, 27, 'deep-salve', { hidden: true }),
    { kind: 'npc', id: 'venue-gatekeeper', x: 22, y: 15, facing: 'down' },
    { kind: 'sign', id: 'venue-sign', x: 20, y: 15, text: 'Sunspire Arena: the championship.' },
    { kind: 'sign', id: 'town-sign', x: 8, y: 22, text: 'Sunspire.' },
    // Services and townsfolk (track ENTRY-canopy).
    { kind: 'npc', id: 'sunspire-fan', x: 14, y: 17, facing: 'up' },
    { kind: 'npc', id: 'sunspire-runner', x: 28, y: 17, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'sunspire-stoker', x: 15, y: 25, facing: 'up' },
    { kind: 'npc', id: 'sunspire-singer', x: 26, y: 22, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'sunspire-elder', x: 20, y: 24, facing: 'up' },
    { kind: 'npc', id: 'sunspire-kid', x: 30, y: 26, facing: 'up', wander: { radius: 2 } },
  ],
  spawn: { x: 6, y: 22, facing: 'down' },
});

/** The mending house (red roof, west) and the store (blue roof, east) either side of the plaza (track WD-CANOPY). */
export const AREA = withServices(TOWN, {
  care: { x: 4, y: 17, sign: { x: 5, y: 21 } },
  store: { x: 35, y: 17 },
});
