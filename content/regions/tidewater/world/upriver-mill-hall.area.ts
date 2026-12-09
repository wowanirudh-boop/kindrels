/**
 * Upriver Mill Hall (track R1): the doubles hall's interior and door only. The doubles hall: twin pillars and a mirrored floor.
 * Its trainers and hall master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'upriver-mill-hall',
  regionId: 'tidewater',
  kind: 'hall',
  name: 'Upriver Mill Hall',
  legend: TIDEWATER_LEGEND,
  ground: [
    '||||||||||||||||',
    '|ooooovvvvooooo|',
    '|o999ovvvvo999o|',
    '|o999ooZZoo999o|',
    '|o999ooZZoo999o|',
    '|ooooooZZoooooo|',
    '|ooooooZZoooooo|',
    '|ooooooZZoooooo|',
    '|oZZZooZZooZZZo|',
    '|oZZZooZZooZZZo|',
    '|oZZZooZZooZZZo|',
    '|ooooooZZoooooo|',
    '|ooooooZZoooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'upriver-mill', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial guide (track LEADERS-tidewater, `./hall-trials.ts`).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Upriver Mill Hall: doubles.' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
