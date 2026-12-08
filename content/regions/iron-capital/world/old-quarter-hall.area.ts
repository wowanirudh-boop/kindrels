/**
 * Old Quarter Hall (track R7): the dark tactical hall, interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on old-quarter.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'old-quarter-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Old Quarter Hall',
  legend: ironHallLegend('dark'),
  ground: [
    '||||||||||||||||||',
    '|oooooovvvvoooooo|',
    '|oooooovvvvoooooo|',
    '|oolooooooooooloo|',
    '|ooooommmmmmooooo|',
    '|oooooooooooooooo|',
    '|oolooooloooooloo|',
    '|oooooooooooooooo|',
    '|oooooooooooooooo|',
    '|oooooloooolooooo|',
    '|oolooooooooooloo|',
    '|oooooooooooooooo|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'old-quarter', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Old Quarter Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
