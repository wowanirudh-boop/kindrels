/**
 * Delta Crown (track R1; reworked by track TOWNLIFE-tidewater): the delta-mouth city and the
 * championship venue. It is laid out as a crown: one grand avenue rather than a cross-street.
 *
 * - Crown Avenue runs from the dune gate (south) straight to the arena (north). The arena's
 *   stand fills the head of the city and you can see it from the gate.
 * - Halfway up, the avenue opens into the Crown Circle around the founders' fountain.
 * - The West Quay is where the boardwalk from Lantern Market lands. A canal runs from the quay
 *   to the avenue under two bridges.
 * - In the north-east harbour is the deep channel the Ministry surveyor keeps measuring; his
 *   survey office is the brick house west of the circle.
 * - Brick districts and the hedged gardens of mangrove cuttings fill the rest.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'delta-crown',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Delta Crown',
  climate: 'coast',
  legend: {
    ...TIDEWATER_LEGEND,
    // The avenue and circle, the quay, the brick houses, the fountain, survey stakes,
    // garden trees and the avenue's lamps.
    V: { tile: 'road', color: 0xb0a898 },
    C: { tile: 'quay', color: 0x9a948a },
    X: { tile: 'brick-building', flags: ['SOLID'], color: 0xa05a48 },
    O: { tile: 'fountain', flags: ['SOLID'], color: 0x7ac0d8 },
    F: { tile: 'fence', flags: ['SOLID'], color: 0xd8d0c0 },
    t: { tile: 'mangrove', flags: ['SOLID'], color: 0x2f5d34 },
    l: { tile: 'hall-lamp', flags: ['SOLID'], color: 0xf0c060 },
  },
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T~~~~~PPPPPPPPPPPPPPPPPPEEEEEEEEEEEEEEEEEPPPPPPT',
    'T~~~~~PPPPXXXXXPXXXXXXPPEEEEEEEEEEEEEEEEEPPPPPPT',
    'T~~~~~CCCPXXXXXPXXXXXXPPEEEEEEEEEEEEEEEEEPPPPPPT',
    'T~~~~~CCCPXXXXXPXXXXXXPPEEEEEEEEEEEEEEEEEPPPPPPT',
    'T~====CCCPXXXXXPXXXXXXPPEEEEEEEEEEEEEEEEEPPPPPPT',
    'T~~~~~CCCPPPPPPPPPPPPPPPEEEEEEEEDEEEEEEEEPPPPPPT',
    'T~~~~~CCCPPPPPPPPPPPPPPPPPPPPPVVVVVVPPPPPPPPPPPT',
    'T~~~~~CCCPPPPPPPPPPPPPPPPPPVVVVVVVVVVVVPPPPPPPPT',
    'T~~~~~CCCPXXXXXXPXXXXXXPPPVVVVVVVVVVVVVVP~~~~~~T',
    'T~~~~~CCCPXXXXXXPXXXXXXPPPVVVVVVOOVVVVVVP~~~F~~T',
    'T~~~~~CCCPXXXXXXPXXXXXXPPPVVVVVVOOVVVVVVP~~~~~~T',
    'T~~~~~CCCPXXXXXXPXXDXXXPPPVVVVVVVVVVVVVVP~~~~~~T',
    'T~~~~~CCCPPPPPPPPPPPPPPPPPVVVVVVVVVVVVVVP~~~F~~T',
    '======CCCPYYYYYYPYYYYYPPPPPVVVVVVVVVVVVPP~~~~~~T',
    '======CCCPYGGGGGGGGGGGPPPPPPPPVVVVVVPPPP====~~~T',
    'T~~~~~CCCPYGtGGtGGtGGGPPPPPPPPVVVVVVPPPPP~~~F~~T',
    'T~~~~~CCCPYGGGGGGGGGGGPPPPPPPlVVVVVVlPPPP~~~~~~T',
    'T~~~~~CCCPPPPPPPPPPPPPPPPPPPPPVVVVVVPPPPP~~~~~~T',
    'T~~~~~CCC~~~~~~==~~~~~~~~~~~~~======PPPPP~~~F~~T',
    'T~~~~~CCC~~~~~~==~~~~~~~~~~~~~======PPPPP~~~~~~T',
    'T~~~~~CCCPPPPPPPPPPPPPPPPPPPPPVVVVVVPPPPP~~~~~~T',
    'T~====CCCPPPPPPPPPPPPPPPPPPPPlVVVVVVlPPPP~~~F~~T',
    'T~~~~~CCCPXXXXXXPPXXXXXXPPPPPPVVVVVVPPPPP~~~~~~T',
    'T~~~~~CCCPXXXXXXPPXXXXXXPPPPPPVVVVVVPPPPPPPPPPPT',
    'T~~~~~CCCPXXXXXXPPXXXXXXPPPPPPVVVVVVPXXXXXPPPPPT',
    'T~~~~~CCCPXXXXXXPPXXXXXXPPPPPPVVVVVVPXXXXXPPPPPT',
    'T~~~~~CCCPPPPPPPPPPPPPPPPPPPPlVVVVVVlXXXXXPPPPPT',
    'T~~~~~CCCPPPPPPPPPPPPPPPPPPPPPVVVVVVPXXXXXPPPPPT',
    'T~~~~~PPPPPPPPPPPPPPPPPPPPPPPPVVVVVVPPPPPPPPPPPT',
    'T~~~~~PPPPPPPPPPPPPPPPPPPPPPPPVVVVVVPPPPPPPPPPPT',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTVVVVVVTTTTTTTTTTTT',
  ],
  warps: [
    { id: 'arena-door', x: 32, y: 6, to: { areaId: 'delta-crown-arena', warpId: 'entrance' }, exit: 'down' },
    {
      id: 'survey-office-door',
      x: 19,
      y: 12,
      to: { areaId: 'delta-crown-survey-office', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [
    { edge: 'down', areaId: 'leeward-dunes', offset: 10, range: [30, 36] },
    { edge: 'left', areaId: 'lantern-market', offset: -2, range: [14, 16] },
  ],
  objects: [
    {
      kind: 'sign',
      id: 'town-sign',
      x: 9,
      y: 13,
      text: 'Delta Crown. The arena is at the head of Crown Avenue.',
    },
    { kind: 'sign', id: 'arena-sign', x: 29, y: 7, text: 'The championship arena.' },
    {
      kind: 'sign',
      id: 'office-sign',
      x: 20,
      y: 13,
      text: 'Ministry of Works. Survey office. Callers by appointment.',
    },
    {
      kind: 'sign',
      id: 'fountain-sign',
      x: 31,
      y: 13,
      text: 'The founders’ fountain. They built the city on silt.',
    },
    // Track ENTRY-tidewater: services, townsfolk and travellers.
    { kind: 'npc', id: 'arena-porter', x: 34, y: 7, facing: 'down' },
    { kind: 'npc', id: 'ship-spotter', x: 42, y: 15, facing: 'right' },
    { kind: 'npc', id: 'crown-gardener', x: 14, y: 16, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'ticket-seller', x: 25, y: 7, facing: 'right' },
    { kind: 'npc', id: 'retired-trainer', x: 44, y: 25, facing: 'left' },
    { kind: 'npc', id: 'channel-fisher', x: 12, y: 21, facing: 'up' },
    { kind: 'npc', id: 'canal-boatman', x: 30, y: 18, facing: 'down' },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'arena-steward', x: 33, y: 29, facing: 'up' },
    { kind: 'npc', id: 'arena-fan', x: 35, y: 13, facing: 'down', wander: { radius: 3 } },
    pickup(46, 1, 'deep-salve', { hidden: true }),
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});

/** The mending house by the arena, the store on the south side of the canal (track WD-CORE). */
export const AREA = withServices(TOWN, { care: { x: 41, y: 3 }, store: { x: 24, y: 23 } });
