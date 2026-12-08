/**
 * Portwatch Hall (track R7): the doubles hall (T24), interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on portwatch.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'portwatch-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Portwatch Hall',
  legend: ironHallLegend('doubles'),
  ground: [
    '||||||||||||||||||',
    '|oooooovvvvoooooo|',
    '|oooooovvvvoooooo|',
    '|oooloooooooolooo|',
    '|oooooooooooooooo|',
    '|mmmmmmmmmmmmmmmm|',
    '|oooooooooooooooo|',
    '|oooloooooooolooo|',
    '|oooooooooooooooo|',
    '|mmmmmmmmmmmmmmmm|',
    '|oooooooooooooooo|',
    '|oooloooooooolooo|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'portwatch', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Portwatch Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
