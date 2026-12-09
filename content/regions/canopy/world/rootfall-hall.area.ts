/**
 * Rootfall Hall (track R5): the bug and grass hall's interior and door only; its trainers and hall master are another track's. Hive pillars and moss mats; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'rootfall-hall',
  regionId: 'canopy',
  kind: 'hall',
  name: 'Rootfall Hall',
  legend: CANOPY_LEGEND,
  ground: [
    '||||||||||||||||',
    '|OOOOO^^^^OOOOO|',
    '|OOOOO^^^^OOOOO|',
    '|OO11OOOOOO11OO|',
    '|OO11OOOOOO11OO|',
    '|OOOOOmmmmOOOOO|',
    '|OOOOOmmmmOOOOO|',
    '|OO11OmmmmO11OO|',
    '|OO11OmmmmO11OO|',
    '|OOOOOmmmmOOOOO|',
    '|OOOOOmmmmOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '|OOOOOOOOOOOOOO|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'rootfall', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Rootfall Hall: bug and grass.' },
    { kind: 'npc', id: 'rootfall-trial-steward', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
