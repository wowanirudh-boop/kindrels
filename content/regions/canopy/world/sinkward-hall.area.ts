/**
 * Sinkward Hall (track R5): the terra hall. Interior and door only. Boulders form low walls around the dais.
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'sinkward-hall',
  regionId: 'canopy',
  kind: 'hall',
  name: 'Sinkward Hall',
  legend: CANOPY_LEGEND,
  ground: [
    '||||||||||||||||',
    '|OOOOO^^^^OOOOO|',
    '|OOOOO^^^^OOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OO55OOOOOO55OO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOO55OOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OO5OOOOOOOO5OO|',
    '|OOOOO5OO5OOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'sinkward', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Sinkward Hall: terra.' },
    { kind: 'npc', id: 'sinkward-trial-steward', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
