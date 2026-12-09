/**
 * Highbough Hall (track R5): the electric hall in the canopy. Interior and door only. Coil pillars in the corners; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'highbough-hall',
  regionId: 'canopy',
  kind: 'hall',
  name: 'Highbough Hall',
  legend: CANOPY_LEGEND,
  ground: [
    '||||||||||||||||',
    '|OOOOO^^^^OOOOO|',
    '|OOOOO^^^^OOOOO|',
    '|O3OOOOOOOOOO3O|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOO3OOOO3OOOO|',
    '|OOOOOOOOOOOOOO|',
    '|O3OOOOOOOOOO3O|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'highbough', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Highbough Hall: electric.' },
    { kind: 'npc', id: 'highbough-trial-steward', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
