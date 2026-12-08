/**
 * Cradlewater (track ENTRY-tidewater): the gate village between the hub's east arch and
 * Stiltmoor. A friendly first stop with no hall and no wild grass: the mending house (the healer
 * inside, under the red roof), the store (blue roof), a few stilt homes, and the nursery shallows where the delta's hatchlings are
 * raised. Wren Alder meets new arrivals at the gate. The main boardwalk runs straight east into
 * Stiltmoor.
 */
import { defineArea, withServices } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { TIDEWATER_LEGEND } from './legend';

const TOWN = defineArea({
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
    'T..HHHHH...HHHHH.....HHHHH...T',
    'T..HHHHH...HHHHH.....HHHHH...T',
    'T..HHHHH...HHHHH.....HHHHH...T',
    'T..HHHHH...HHHHH.....HHHHH...T',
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
    '   rrrrr   rrrrr     rrrrr    ',
    '   rrrrr   rrrrr     rrrrr    ',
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
    // Services: the mending house (red roof) and the store (blue roof) are stamped on below.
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
    { kind: 'npc', id: 'net-mender', x: 19, y: 8, facing: 'left', wander: { radius: 2 } },
    { kind: 'npc', id: 'tide-watcher', x: 26, y: 13, facing: 'up' },
    { kind: 'npc', id: 'basket-weaver', x: 17, y: 16, facing: 'left' },
    { kind: 'npc', id: 'skipping-child', x: 12, y: 20, facing: 'up', wander: { radius: 2 } },
    { kind: 'npc', id: 'old-pilot', x: 25, y: 19, facing: 'up', wander: { radius: 1 } },
    // NPC-REGION: living NPCs and pickups (track NPC-REGION).
    { kind: 'npc', id: 'orb-giver', x: 8, y: 9, facing: 'down' },
    { kind: 'npc', id: 'catch-tutor', x: 12, y: 8, facing: 'down' },
    { kind: 'npc', id: 'salve-aunt', x: 16, y: 9, facing: 'down' },
    { kind: 'npc', id: 'old-captain', x: 3, y: 19, facing: 'up' },
    pickup(28, 15, 'field-orb', { qty: 2, hidden: true }),
  ],
  spawn: { x: 1, y: 11, facing: 'right' },
});

/** The mending house and the store (track WD-CORE, `content/_lib/services.ts`). */
export const AREA = withServices(TOWN, { care: { x: 3, y: 3 }, store: { x: 11, y: 3 } });
