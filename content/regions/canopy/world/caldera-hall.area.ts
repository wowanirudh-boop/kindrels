/**
 * Caldera Hall (track R5): the terrain control hall. Interior and door only. The floor is a chequer of two tile kinds that a hall master will change in battle.
 */
import { defineArea } from '../../../_lib';
import { CANOPY_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'caldera-hall',
  regionId: 'canopy',
  kind: 'hall',
  name: 'Caldera Hall',
  legend: CANOPY_LEGEND,
  ground: [
    '||||||||||||||||',
    '|66666^^^^66666|',
    '|66666^^^^66666|',
    '|66767676767676|',
    '|67676767676766|',
    '|66767676767676|',
    '|67676767676766|',
    '|66767676767676|',
    '|67676767676766|',
    '|66767676767676|',
    '|67676767676766|',
    '|66767676767676|',
    '|66666666666666|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'caldera-rim', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Caldera Hall: terrain control.' },
    { kind: 'npc', id: 'caldera-trial-steward', x: 11, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
