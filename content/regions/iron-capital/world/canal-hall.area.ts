/**
 * Canal Hall (track R7): the electric hall (T24), interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on canal-ward.
 * Layout (track TOWNLIFE-iron-capital): switchboard counters at the corners and a grid of coil pillars, one live mat lane across.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'canal-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Canal Hall',
  legend: ironHallLegend('electric'),
  ground: [
    '||||||||||||||||||',
    '|kooooovvvvvooook|',
    '|kooooovvvvvooook|',
    '|oolooloooolooloo|',
    '|oooooooooooooooo|',
    '|oolooloooolooloo|',
    '|oooooooooooooooo|',
    '|mmmmmmmmmmmmmmmm|',
    '|oooooooooooooooo|',
    '|oolooloooolooloo|',
    '|oooooooooooooooo|',
    '|kkooooommooooooo|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'canal-ward', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Canal Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
