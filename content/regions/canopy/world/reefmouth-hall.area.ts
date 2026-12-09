/**
 * Reefmouth Hall (track R5): the stealth and status hall. Interior and door only. Hanging curtains split the floor into screened lanes.
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'reefmouth-hall',
  regionId: 'canopy',
  kind: 'hall',
  name: 'Reefmouth Hall',
  legend: CANOPY_LEGEND,
  ground: [
    '||||||||||||||||',
    '|OOOOO^^^^OOOOO|',
    '|OOOOO^^^^OOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOO4OOOOOO4OOO|',
    '|OOO4O4444O4OOO|',
    '|OOO4OOOOOO4OOO|',
    '|OOO4OOOOOO4OOO|',
    '|OOO4O4444O4OOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'reefmouth', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Reefmouth Hall: stealth and status.' },
    { kind: 'npc', id: 'reefmouth-trial-steward', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
