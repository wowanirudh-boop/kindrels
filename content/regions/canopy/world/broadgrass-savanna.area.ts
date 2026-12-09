/**
 * Broadgrass Savanna (track R5): the plains route beyond the forest edge. Three tall-grass patches in
 * dry grass, a few lone trees. Levels [60, 130].
 */
import { defineArea } from '../../../_lib';
import { pickup } from '../../../_lib/pickups';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'broadgrass-savanna',
  regionId: 'canopy',
  kind: 'route',
  name: 'Broadgrass Savanna',
  climate: 'plains',
  legend: CANOPY_LEGEND,
  ground: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;T;;;;;;;;T;;;;;;;;;;;T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;"""""""""""""";;;;;;;;;;;;;;;;T;;;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;;"""""""""""";;;;;T',
    'T;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;;"""""""""""";;;;;T',
    'T;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;T"""""""""""";;;;;T',
    'T;;;;;"""""""""""""";;;;;;T;;;;;;;;;;;;;;;"""""""""""";T;;;T',
    'T;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;;"""""""""""";;;;;T',
    'T;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;;"""""""""""";;;;;T',
    'T;;;;;;;;;T;___;;;;T;;;;;;;;;;;;;;T;;;;T;;"""""""""""";;;;;T',
    'T;;T;;;;;;;;___;;;;;;;;;;;;;;;;;;;;;;;;;;;"""""""""""";;;;__',
    '____________________________________________________________',
    '____________________________________________________________',
    '____________________________________________________________',
    '____________________________________________________________',
    'TT;;;;;;;;;;;;;;;;;;;;;;;;;;;;___;;;;;;;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;T;;;;;;;T;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;T;;;;;;;;;T;;;""""""""""""""T;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;T',
    'TT;;;;;;;;;;;;;;;;;;;;;;"""""""""""""";;;;;;T;;;;;;;;;;;T;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;T;;;;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;"""""""""""""";;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T;;;;;;;;;;;;;;;;;;;;;;;;;T',
    'T;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;T;;;;;;;;;;;;T',
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
  ],
  seams: [
    { edge: 'left', areaId: 'fernroot-trail', offset: -1, range: [13, 17] },
    { edge: 'right', areaId: 'lianaway', offset: 2, range: [12, 16] },
  ],
  objects: [
    // TOWNLIFE-canopy: the stalled herd's drover.
    // The drovers' camp medic (owner decision v0.73): a roadside healer, not a wake-up point.
    { kind: 'npc', id: 'savanna-camp-medic', x: 22, y: 12, facing: 'down' },
    { kind: 'sign', id: 'camp-sign', x: 23, y: 12, text: 'Drovers’ camp. Water, shade and a medic.' },
    { kind: 'npc', id: 'savanna-drover', x: 20, y: 12, facing: 'right' },
    {
      kind: 'sign',
      id: 'herd-sign',
      x: 21,
      y: 11,
      text: 'Drove road east. The herd waits here until it will cross the river.',
    },
    // NPC-REGION: living NPCs, pickups.
    pickup(2, 25, 'mending-salve'),
    pickup(58, 1, 'meadow-orb', { qty: 2, hidden: true }),
    { kind: 'sign', id: 'route-sign', x: 3, y: 12, text: 'Broadgrass Savanna. Keep to the trail at dusk.' },
    // A traveller with tips (track ENTRY-canopy).
    { kind: 'npc', id: 'savanna-traveller', x: 30, y: 12, facing: 'down' },
  ],
  habitats: [
    { habitatId: 'savanna-grass', rect: [6, 4, 14, 7] },
    { habitatId: 'savanna-grass', rect: [24, 18, 14, 7] },
    { habitatId: 'savanna-grass', rect: [42, 5, 12, 8] },
  ],
  spawn: { x: 2, y: 14, facing: 'right' },
});
