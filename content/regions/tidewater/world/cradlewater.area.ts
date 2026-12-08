/**
 * Cradlewater (track ENTRY-tidewater): the gate village between the hub's east arch and
 * Stiltmoor. A friendly first stop with no hall and no wild grass: the mending house (healer),
 * a general store, a few stilt homes, and the nursery shallows where the delta's hatchlings are
 * raised. Wren Alder meets new arrivals at the gate. The main boardwalk runs straight east into
 * Stiltmoor.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'cradlewater',
  regionId: 'tidewater',
  kind: 'town',
  name: 'Cradlewater',
  climate: 'coast',
  legend: TIDEWATER_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T~~~~~~~~~~~~~~~~~~~~~~~~~~~~T',
    'T..HHHHH...HHHHHH....HHHHH...T',
    'T..HHHHH...HHHHHH....HHHHH...T',
    'T..HHHHH...HHHHHH....HHHHH...T',
    'T..HHHHH...kkk=kk....HHHHH...T',
    'T............................T',
    'T............................T',
    'T............................T',
    'T=============================',
    'g=============================',
    'T=============================',
    'T.==============.............T',
    'T.=~~~~~~~~~~~~=..HHHHH......T',
    'T.=~~~~~~~~~~~~=..HHHHH.HHHH.T',
    'T.=~~~~~~~~~~~~=..HHHHH.HHHH.T',
    'T.=~~~~~~~~~~~~=..HHHHH.HHHH.T',
    'T.=~~~~~~~~~~~~=........HHHH.T',
    'T.==============.............T',
    'T............................T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  overhead: [
    '                              ',
    '                              ',
    '                              ',
    '   rrrrr   rrrrrr    rrrrr    ',
    '   rrrrr   rrrrrr    rrrrr    ',
    '   rrrrr             rrrrr    ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
    '                  rrrrr       ',
    '                  rrrrr rrrr  ',
    '                  rrrrr rrrr  ',
    '                        rrrr  ',
    '                              ',
    '                              ',
    '                              ',
    '                              ',
  ],
  warps: [{ id: 'hub-gate', x: 0, y: 11, to: { areaId: 'campus', warpId: 'tidewater-arch' }, exit: 'right' }],
  gates: [{ id: 'to-hub', x: 0, y: 11, to: { areaId: 'campus', warpId: 'tidewater-arch' }, leadsTo: 'hub' }],
  seams: [{ edge: 'right', areaId: 'stiltmoor', offset: 4, range: [10, 13] }],
  objects: [
    // The greeter: Wren Alder keeps the nursery and meets new arrivals at the gate.
    { kind: 'npc', id: 'wren-alder', x: 2, y: 9, facing: 'down' },
    // Services.
    { kind: 'npc', id: 'cradlewater-healer', x: 5, y: 7, facing: 'down' },
    { kind: 'sign', id: 'mending-sign', x: 8, y: 7, text: 'Mending house: rest for tired Kindrels. Free.' },
    { kind: 'npc', id: 'cradlewater-shop-clerk', x: 14, y: 6, facing: 'down' },
    { kind: 'sign', id: 'shop-sign', x: 10, y: 7, text: 'Cradlewater store: orbs, salves and charms.' },
    // Signs.
    { kind: 'sign', id: 'town-sign', x: 3, y: 13, text: 'Cradlewater. Stiltmoor is straight on, east.' },
    { kind: 'sign', id: 'nursery-sign', x: 1, y: 14, text: 'The nursery shallows. Hatchlings sleep here.' },
    {
      kind: 'sign',
      id: 'east-sign',
      x: 27,
      y: 9,
      text: 'East: Stiltmoor and its hall. Then Glasswater Flats.',
    },
    // Townsfolk.
    { kind: 'npc', id: 'nursery-hand', x: 9, y: 13, facing: 'down' },
    { kind: 'npc', id: 'ferry-porter', x: 24, y: 9, facing: 'down' },
    { kind: 'npc', id: 'net-mender', x: 19, y: 8, facing: 'left' },
    { kind: 'npc', id: 'tide-watcher', x: 26, y: 13, facing: 'up' },
    { kind: 'npc', id: 'basket-weaver', x: 17, y: 16, facing: 'left' },
    { kind: 'npc', id: 'skipping-child', x: 12, y: 20, facing: 'up' },
    { kind: 'npc', id: 'old-pilot', x: 25, y: 19, facing: 'up' },
  ],
  spawn: { x: 1, y: 11, facing: 'right' },
});
