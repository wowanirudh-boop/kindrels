/**
 * Saltreach Hall (track R1): the bug and poison hall's interior and door only. The bug and poison hall: bog pits and web floor.
 * Its trainers and hall master are a later track's; the dais at the north end is where the master will stand.
 */
import { defineArea } from '../../../_lib';
import { TIDEWATER_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'saltreach-hall',
  regionId: 'tidewater',
  kind: 'hall',
  name: 'Saltreach Hall',
  legend: TIDEWATER_LEGEND,
  ground: [
    '||||||||||||||||',
    '|ooooovvvvooooo|',
    '|o333ovvvvo333o|',
    '|o333oo44oo333o|',
    '|o333oo44oo333o|',
    '|oooooo44oooooo|',
    '|oooooo44oooooo|',
    '|oooooo44oooooo|',
    '|o444oo44oo444o|',
    '|o444oo44oo444o|',
    '|o444oo44oo444o|',
    '|oooooo44oooooo|',
    '|oooooo44oooooo|',
    '||||||||D|||||||',
  ],
  warps: [{ id: 'entrance', x: 8, y: 13, to: { areaId: 'saltreach', warpId: 'hall-door' }, exit: 'up' }],
  objects: [
    // The hall's trial guide (track LEADERS-tidewater, `./hall-trials.ts`).
    { kind: 'npc', id: 'trial-guide', x: 11, y: 11, facing: 'left' },
    { kind: 'sign', id: 'hall-sign', x: 5, y: 11, text: 'Saltreach Hall: bug and poison.' },
  ],
  spawn: { x: 8, y: 12, facing: 'up' },
});
