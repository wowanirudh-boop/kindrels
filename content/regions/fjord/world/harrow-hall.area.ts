/**
 * Harrowhaven Hall (track R4): the water and ice weather hall's interior and door only. Pools
 * and an ice floor stand for the changing weather; its trainers and hall master are another
 * track's. The dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'harrow-hall',
  regionId: 'fjord',
  kind: 'hall',
  name: 'Harrowhaven Hall',
  legend: FJORD_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooooUUUUooooo|',
    '|oPPPoUUUUoPPPo|',
    '|oPPPooooooPPPo|',
    '|oPPPooooooPPPo|',
    '|oooooooooooooo|',
    '|ZZZZZZZZZZZZZZ|',
    '|ZZZZZZZZZZZZZZ|',
    '|oooooooooooooo|',
    '|ZZZZZZZZZZZZZZ|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'harrowhaven', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Harrowhaven Hall: water and ice weather.' },
    // The hall's trial teacher (track LEADERS-fjord, `hall-trials.ts`).
    { kind: 'npc', id: 'harrow-hall-teacher', x: 10, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
