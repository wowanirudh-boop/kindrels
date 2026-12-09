/**
 * Starwell (track R3; world-regions draft §9): the observatory city high in the range. The dome
 * stands at the north; Starwell Hall (astra and light) is on the east side and the door to the
 * Observatory Arena, the region's championship venue, on the west.
 *
 * Layout (track TOWNLIFE-starwell): three terraces up the slope, held by ice-stone retaining
 * walls. One straight avenue, the Star Walk, climbs from the range road through both walls to
 * the dome; side ramps join the terraces too. The bottom terrace holds the stone houses and the
 * services, the middle one the arena gate and the hall facing each other across the walk, and
 * the top one the dome, the lookout and the observatory's chart room.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { STARWELL_LEGEND } from './legend';

const TOWN = defineArea({
  id: 'starwell',
  regionId: 'starwell',
  kind: 'town',
  name: 'Starwell',
  climate: 'cold',
  legend: STARWELL_LEGEND,
  ground: [
    'IIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIII',
    'InnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnXXXXXXXXXXXXnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnXXXXXXXXXXXXnnnnhhhhhhnnnnnnnI',
    'InnnnnnnnnnnnnnnnnXXXXXXXXXXXXnnnnhhhhhhnnnnnnnI',
    'InnnnnnnnnnnnnnnnnXXXXXXXXXXXXnnnnhhDhhhnnnnnnnI',
    'InnnnnnnnnnnnnnnnnXXXXXXXXXXXXnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnXXXXXXXXXXXXnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'IIInIIIIIIIIIIIIIIIIIIVVVVIIIIIIIIIIIIIIIIIInIII',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnWWWWWWWWnnnnnnnnKVVVVKnnnnnnnnWWWWWWWWnnnnI',
    'InnnnWWWWWWWWnnnnnnnnnVVVVnnnnnnnnnWWWWWWWWnnnnI',
    'InnnnWWWWWWWWnnnnnnnnnVVVVnnnnnnnnnWWWWWWWWnnnnI',
    'InnnnWWWWWWWWnnnnnnnnnVVVVnnnnnnnnnWWWWWWWWnnnnI',
    'InnnnWWWDWWWWnnnnnnnnKVVVVKnnnnnnnnWWWDWWWWnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'IIIIIIIIIIIIIIIIInIIIIVVVVIIIInIIIIIIIIIIIIIIIII',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InhhhhhnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnhhhhhhnI',
    'InhhhhhnnnnnnnnnnnnnnKVVVVKnnnnnnnnnnnnnhhhhhhnI',
    'InhhhhhnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnhhhhhhnI',
    'InnnnnnnnnnnnnnnnhhhhnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnhhhhnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnhhhhnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'InnnnnnnnnnnnnnnnnnnnnVVVVnnnnnnnnnnnnnnnnnnnnnI',
    'IIIIIIIIIIIIIIIIIIIInnVVVVnnIIIIIIIIIIIIIIIIIIII',
  ],
  overhead: [
    '                                                ',
    '                                                ',
    '                  RRRRRRRRRRRR                  ',
    '                  RRRRRRRRRRRR    RRRRRR        ',
    '                  RRRRRRRRRRRR    RRRRRR        ',
    '                  RRRRRRRRRRRR                  ',
    '                  RRRRRRRRRRRR                  ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '     RRRRRRRR                      RRRRRRRR     ',
    '     RRRRRRRR                      RRRRRRRR     ',
    '     RRRRRRRR                      RRRRRRRR     ',
    '     RRRRRRRR                      RRRRRRRR     ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '                                                ',
    '  RRRRR                                 RRRRRR  ',
    '  RRRRR                                 RRRRRR  ',
    '                                                ',
    '                 RRRR                           ',
    '                 RRRR                           ',
    '                                                ',
    '                                                ',
    '                                                ',
  ],
  warps: [
    { id: 'hall-door', x: 38, y: 17, to: { areaId: 'starwell-hall', warpId: 'entrance' }, exit: 'down' },
    { id: 'arena-door', x: 8, y: 17, to: { areaId: 'observatory-arena', warpId: 'entrance' }, exit: 'down' },
    // The observatory's chart room on the top terrace (track TOWNLIFE-starwell).
    {
      id: 'chart-room-door',
      x: 36,
      y: 5,
      to: { areaId: 'starwell-chart-room', warpId: 'entrance' },
      exit: 'down',
    },
  ],
  seams: [{ edge: 'down', areaId: 'observatory-range', offset: 0, range: [20, 28] }],
  objects: [
    { kind: 'npc', id: 'astronomer', x: 24, y: 9, facing: 'down' },
    { kind: 'sign', id: 'town-sign', x: 21, y: 27, text: 'Starwell: the observatory city.' },
    { kind: 'sign', id: 'dome-sign', x: 23, y: 8, text: 'The observatory dome. Visitors by arrangement.' },
    { kind: 'sign', id: 'hall-sign', x: 34, y: 18, text: 'Starwell Hall: astra and light.' },
    {
      kind: 'sign',
      id: 'arena-sign',
      x: 6,
      y: 18,
      text: 'Observatory Arena: the championship of the Starwell Desert.',
    },
    // Townsfolk (track TOWNS). The healer and clerk work indoors (see `withServices` below).
    { kind: 'npc', id: 'dome-apprentice', x: 21, y: 8, facing: 'down' },
    { kind: 'sign', id: 'lookout-sign', x: 2, y: 6, text: 'Lookout: the clearest sky in the desert.' },
    { kind: 'npc', id: 'night-sky-scholar', x: 6, y: 5, facing: 'down' },
    { kind: 'npc', id: 'chart-courier', x: 30, y: 18, facing: 'up', wander: { radius: 3 } },
    // More townsfolk (track ENTRY-starwell).
    { kind: 'npc', id: 'lens-polisher', x: 40, y: 8, facing: 'down' },
    { kind: 'npc', id: 'snow-sweeper', x: 12, y: 19, facing: 'down', wander: { radius: 2 } },
    { kind: 'npc', id: 'arena-fan', x: 8, y: 9, facing: 'down', wander: { radius: 1 } },
    // NPC-REGION: living NPCs (gifts, the quest, pickups).
    { kind: 'npc', id: 'star-counter', x: 24, y: 17, facing: 'down' },
    pickup(1, 1, 'star-orb', { hidden: true }),
  ],
  spawn: { x: 23, y: 26, facing: 'up' },
});

/** The mending house and the store (track WD-starwell, owner direction v0.62). */
export const AREA = withServices(TOWN, { care: { x: 9, y: 22 }, store: { x: 30, y: 22 } });
