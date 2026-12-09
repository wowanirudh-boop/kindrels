/**
 * Beaconholm Hall (track R4): the metal hall's interior and door only. A grated floor between
 * iron pillars; trainers and master are another track's.
 */
import { defineArea } from '../../../_lib';
import { FJORD_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'beaconholm-hall',
  regionId: 'fjord',
  kind: 'hall',
  name: 'Beaconholm Hall',
  legend: FJORD_LEGEND,
  ground: [
    '||||||||||||||||',
    '|oooooUUUUooooo|',
    '|oooooUUUUooooo|',
    '|GGGGGGGGGGGGGG|',
    '|GGXGGGGGGGGXGG|',
    '|GGGGGGGGGGGGGG|',
    '|GGGGGGGGGGGGGG|',
    '|GGGGGGGGGGGGGG|',
    '|GGXGGGGGGGGXGG|',
    '|GGGGGGGGGGGGGG|',
    '|GGGGGGGGGGGGGG|',
    '|GGXGGGGGGGGXGG|',
    '|oooooooooooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'beaconholm', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Beaconholm Hall: metal.' },
    // The hall's trial teacher (track LEADERS-fjord, `hall-trials.ts`).
    { kind: 'npc', id: 'beaconholm-hall-teacher', x: 10, y: 11, facing: 'left' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
