/**
 * Sunspire (track R5; layout track TOWNLIFE-canopy): the championship venue above the caldera.
 * Its idea: a stadium town of sun terraces. The arena court fills the north half; below it, low
 * ruin walls step the plaza down in three terraces, their gaps lined up on the court gate, round
 * the builders' sun-dial, a tall pillar ringed by braziers. Steam vents keep the stone warm. The
 * vent stair from the lava tubes comes up in the south-west corner, by the mending house; the
 * challengers' lodge stands on the east terrace.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { HOME_DOOR } from './rooms';
import { townLegend, withRoofs } from './townkit';

const GROUND = [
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
  '#VppjppppppppppppppppppppppppppppppppppjppV#',
  '#VppppppppppppppppppppppppppppppppppppppppV#',
  '#V##############ppppppppppp###############V#',
  '#VppppppppppppppppppVVVVVpppppppppppppppppV#',
  '#VppppppppppppppppVZVVVVVZVpppppppHHHHHHppV#',
  '#VpjppppppppppppppVVVVJVVVVpppppppHHHHHHppV#',
  '#VppppppppppppppppVZVVVVVZVpppppppHHDHHHppV#',
  '#VppppDpppppppppppppVVVVVpppppppppppppppppV#',
  '#V###########pppppppppppppppppp###########V#',
  '#VpppVVVVpppppppppppppppppppppppHHHHHHppppV#',
  '#VpppVVVVppppppjpppppppppppppjppHHHHHHppppV#',
  '#VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV#',
  '############################################',
];

const TOWN = defineArea({
  id: 'sunspire',
  regionId: 'canopy',
  kind: 'venue',
  name: 'Sunspire',
  climate: 'hot',
  // Sun-stone houses with ochre roofs; the sun-dial pillar, braziers and steam vents.
  legend: townLegend(
    { house: 'brick-building', houseColor: 0xd8b070, roofColor: 0xc87a2a },
    {
      J: { tile: 'sun-pillar', flags: ['SOLID'], color: 0xe6c070 },
      Z: { tile: 'brazier', flags: ['SOLID'], color: 0xd2701a },
      j: { tile: 'steam-vent', flags: ['SOLID'], color: 0x7a6a66 },
    },
  ),
  ground: GROUND,
  overhead: withRoofs(GROUND),
  warps: [
    { id: 'vent-stair', x: 6, y: 24, to: { areaId: 'lava-tubes', warpId: 'sunspire-vent' }, exit: 'up' },
    { id: HOME_DOOR, x: 36, y: 23, to: { areaId: 'sunspire-lodge', warpId: 'entrance' }, exit: 'down' },
  ],
  objects: [
    // NPC-REGION: living NPCs, pickups.
    pickup(41, 27, 'deep-salve', { hidden: true }),
    { kind: 'npc', id: 'venue-gatekeeper', x: 22, y: 15, facing: 'down' },
    { kind: 'sign', id: 'venue-sign', x: 20, y: 15, text: 'Sunspire Arena: the championship.' },
    { kind: 'sign', id: 'town-sign', x: 8, y: 22, text: 'Sunspire.' },
    {
      kind: 'sign',
      id: 'dial-sign',
      x: 22,
      y: 24,
      text: 'The sun-dial. The builders read the seasons from its shadow.',
    },
    { kind: 'sign', id: 'lodge-sign', x: 38, y: 24, text: 'Challengers’ lodge.' },
    // Services and townsfolk (track ENTRY-canopy).
    { kind: 'npc', id: 'sunspire-fan', x: 14, y: 17, facing: 'up' },
    { kind: 'npc', id: 'sunspire-runner', x: 28, y: 17, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'sunspire-stoker', x: 15, y: 26, facing: 'down' },
    { kind: 'npc', id: 'sunspire-singer', x: 26, y: 18, facing: 'down', wander: { radius: 1 } },
    { kind: 'npc', id: 'sunspire-elder', x: 20, y: 26, facing: 'up' },
    { kind: 'npc', id: 'sunspire-kid', x: 30, y: 26, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'sunspire-ventkeeper', x: 4, y: 18, facing: 'up' },
  ],
  spawn: { x: 6, y: 22, facing: 'down' },
});

/** The mending house by the vent stair (the way in), the store on the middle terrace. */
export const AREA = withServices(TOWN, { care: { x: 9, y: 20 }, store: { x: 27, y: 20 } });
