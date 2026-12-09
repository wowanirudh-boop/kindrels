/**
 * Quarry Hall (track R7): the poison hall (T24), interior and door only. Its trainers and hall master are track T24's; the dais at the north end is where the master will stand. The door opens on quarrytown.
 * Layout (track TOWNLIFE-iron-capital): sunken vats of water and ore heaps either side of a split mat floor.
 */
import { defineArea } from '../../../_lib';
import { ironHallLegend } from './legend';

export const AREA = defineArea({
  id: 'quarry-hall',
  regionId: 'iron-capital',
  kind: 'hall',
  name: 'Quarry Hall',
  legend: ironHallLegend('poison'),
  ground: [
    '||||||||||||||||||',
    '|OOoooovvvvvoooOO|',
    '|ooooowvvvvwooooo|',
    '|oowwoooooooowwoo|',
    '|oowwoooooooowwoo|',
    '|oooooooooooooooo|',
    '|ooooooowwooooooo|',
    '|ommmmmmooommmmmo|',
    '|oooooooooooooooo|',
    '|wwooooooooooooww|',
    '|wwoooooxxooooooo|',
    '|oooooooooooooooo|',
    '|oooooooooooooooo|',
    '|||||||||D||||||||',
  ],
  warps: [{ id: 'entrance', x: 9, y: 13, exit: 'up', to: { areaId: 'quarrytown', warpId: 'hall-door' } }],
  objects: [
    { kind: 'sign', id: 'hall-sign', x: 7, y: 11, text: 'Quarry Hall.' },
    // The hall trial's steward (LEADERS-iron-capital, `hall-trials.ts`).
    { kind: 'npc', id: 'trial-steward', x: 12, y: 12, facing: 'left' },
  ],
  spawn: { x: 9, y: 12, facing: 'up' },
});
