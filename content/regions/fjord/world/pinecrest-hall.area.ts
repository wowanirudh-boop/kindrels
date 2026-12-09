/**
 * Pinecrest Hall (track R4): the ghost hall's interior and door only. A dim floor lit by
 * candles; trainers and master are another track's.
 */
import { defineArea } from '../../../_lib';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'pinecrest-hall',
  regionId: 'fjord',
  kind: 'hall',
  name: 'Pinecrest Hall',
  legend: FJORD_LEGEND,
  ground: [
    '||||||||||||||||',
    '|yyyyyUUUUyyyyy|',
    '|yzyyyUUUUyyyzy|',
    '|yyyyyyyyyyyyyy|',
    '|yyyyyyyyyyyyyy|',
    '|yyyyyyyyyyyyyy|',
    '|yzyyyyyyyyyyzy|',
    '|yyyyyyyyyyyyyy|',
    '|yyyyyyyyyyyyyy|',
    '|yyyzyyyyyyzyyy|',
    '|yyyyyyyyyyyyyy|',
    '|yzyyyyyyyyyyzy|',
    '|yyyyyyyyyyyyyy|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'pinecrest', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Pinecrest Hall: ghost.' },
    // The hall's trial teacher (track LEADERS-fjord, `hall-trials.ts`).
    { kind: 'npc', id: 'pinecrest-hall-teacher', x: 10, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
